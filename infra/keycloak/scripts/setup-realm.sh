#!/usr/bin/env bash
# Create (or update) the LCDRMP realm and confidential client via Keycloak Admin CLI.
# Prefer realm import on first boot (docker compose --import-realm). Use this script
# to re-apply client settings against a running Keycloak instance.
#
# Prerequisites:
#   - Keycloak container running (docker compose up -d)
#   - kcadm.sh available inside the keycloak container
#
# Usage:
#   ./infra/keycloak/scripts/setup-realm.sh

set -euo pipefail

KEYCLOAK_URL="${KEYCLOAK_URL:-http://localhost:8080}"
KEYCLOAK_ADMIN="${KEYCLOAK_ADMIN:-admin}"
KEYCLOAK_ADMIN_PASSWORD="${KEYCLOAK_ADMIN_PASSWORD:-admin_dev_change_me}"
REALM="${KEYCLOAK_REALM:-lcdrmp}"
CLIENT_ID="${KEYCLOAK_CLIENT_ID:-lcdrmp-auth-service}"
CLIENT_SECRET="${KEYCLOAK_CLIENT_SECRET:-lcdrmp-auth-dev-client-secret-change-me}"
REDIRECT_URI="${AUTH_REDIRECT_URI:-http://localhost:3001/token}"
CONTAINER="${KEYCLOAK_CONTAINER:-lcdrmp-keycloak}"

echo "[setup] Waiting for Keycloak at ${KEYCLOAK_URL} ..."
for i in $(seq 1 60); do
  if curl -sf "${KEYCLOAK_URL}/realms/master" >/dev/null 2>&1; then
    break
  fi
  if [[ "$i" -eq 60 ]]; then
    echo "[setup] ERROR: Keycloak did not become ready in time." >&2
    exit 1
  fi
  sleep 2
done

kcadm() {
  docker exec -i "${CONTAINER}" /opt/keycloak/bin/kcadm.sh "$@"
}

echo "[setup] Authenticating admin CLI ..."
kcadm config credentials \
  --server http://localhost:8080 \
  --realm master \
  --user "${KEYCLOAK_ADMIN}" \
  --password "${KEYCLOAK_ADMIN_PASSWORD}"

if kcadm get "realms/${REALM}" >/dev/null 2>&1; then
  echo "[setup] Realm '${REALM}' already exists."
else
  echo "[setup] Creating realm '${REALM}' ..."
  kcadm create realms \
    -s realm="${REALM}" \
    -s enabled=true \
    -s displayName=LCDRMP \
    -s registrationAllowed=false \
    -s bruteForceProtected=true \
    -s accessTokenLifespan=900 \
    -s revokeRefreshToken=true \
    -s refreshTokenMaxReuse=0
fi

EXISTING_CLIENT_UUID="$(kcadm get clients -r "${REALM}" -q clientId="${CLIENT_ID}" --fields id --format csv --noquotes 2>/dev/null | tail -n1 || true)"

if [[ -n "${EXISTING_CLIENT_UUID}" && "${EXISTING_CLIENT_UUID}" != "id" ]]; then
  echo "[setup] Client '${CLIENT_ID}' exists (${EXISTING_CLIENT_UUID}); updating ..."
  CLIENT_UUID="${EXISTING_CLIENT_UUID}"
  kcadm update "clients/${CLIENT_UUID}" -r "${REALM}" \
    -s "secret=${CLIENT_SECRET}" \
    -s 'publicClient=false' \
    -s 'standardFlowEnabled=true' \
    -s 'implicitFlowEnabled=false' \
    -s 'directAccessGrantsEnabled=true' \
    -s 'serviceAccountsEnabled=true' \
    -s "redirectUris=[\"${REDIRECT_URI}\",\"http://localhost:3001/auth/callback\"]" \
    -s 'webOrigins=["http://localhost:3001"]'
else
  echo "[setup] Creating confidential client '${CLIENT_ID}' ..."
  kcadm create clients -r "${REALM}" \
    -s "clientId=${CLIENT_ID}" \
    -s name="LCDRMP Auth Service" \
    -s enabled=true \
    -s protocol=openid-connect \
    -s 'publicClient=false' \
    -s "secret=${CLIENT_SECRET}" \
    -s 'standardFlowEnabled=true' \
    -s 'implicitFlowEnabled=false' \
    -s 'directAccessGrantsEnabled=true' \
    -s 'serviceAccountsEnabled=true' \
    -s "redirectUris=[\"${REDIRECT_URI}\",\"http://localhost:3001/auth/callback\"]" \
    -s 'webOrigins=["http://localhost:3001"]'
fi

# Ensure realm roles exist
for role in viewer editor admin; do
  if ! kcadm get "roles/${role}" -r "${REALM}" >/dev/null 2>&1; then
    echo "[setup] Creating realm role '${role}' ..."
    kcadm create roles -r "${REALM}" -s "name=${role}"
  fi
done

# Ensure local test user exists (dev only)
if ! kcadm get users -r "${REALM}" -q username=dev.user --fields id --format csv --noquotes 2>/dev/null | grep -qv '^id$'; then
  echo "[setup] Creating development user 'dev.user' ..."
  kcadm create users -r "${REALM}" \
    -s username=dev.user \
    -s enabled=true \
    -s email=dev.user@lcdrmp.local \
    -s emailVerified=true \
    -s firstName=Dev \
    -s lastName=User
  USER_ID="$(kcadm get users -r "${REALM}" -q username=dev.user --fields id --format csv --noquotes | tail -n1)"
  kcadm set-password -r "${REALM}" --userid "${USER_ID}" --new-password 'DevUser_ChangeMe1!'
  kcadm add-roles -r "${REALM}" --uid "${USER_ID}" --rolename viewer --rolename editor
fi

echo "[setup] Done. Realm='${REALM}' Client='${CLIENT_ID}'"
echo "[setup] Discovery: ${KEYCLOAK_URL}/realms/${REALM}/.well-known/openid-configuration"
