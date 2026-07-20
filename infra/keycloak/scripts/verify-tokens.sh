#!/usr/bin/env bash
# Verify the confidential Auth client can obtain tokens from Keycloak using curl.
# Uses the Resource Owner Password Credentials grant ONLY for local smoke testing.
# ROPC is prohibited in production (see OIDC integration requirements).
#
# Usage:
#   ./infra/keycloak/scripts/verify-tokens.sh

set -euo pipefail

KEYCLOAK_URL="${KEYCLOAK_URL:-http://localhost:8080}"
REALM="${KEYCLOAK_REALM:-lcdrmp}"
CLIENT_ID="${KEYCLOAK_CLIENT_ID:-lcdrmp-auth-service}"
CLIENT_SECRET="${KEYCLOAK_CLIENT_SECRET:-lcdrmp-auth-dev-client-secret-change-me}"
USERNAME="${KEYCLOAK_TEST_USER:-dev.user}"
PASSWORD="${KEYCLOAK_TEST_PASSWORD:-DevUser_ChangeMe1!}"

TOKEN_URL="${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token"

echo "[verify] Requesting access token from ${TOKEN_URL} ..."
RESPONSE="$(curl -sS -X POST "${TOKEN_URL}" \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d "grant_type=password" \
  -d "client_id=${CLIENT_ID}" \
  -d "client_secret=${CLIENT_SECRET}" \
  -d "username=${USERNAME}" \
  -d "password=${PASSWORD}" \
  -d "scope=openid profile email")"

echo "${RESPONSE}" | grep -q '"access_token"' || {
  echo "[verify] FAILED — no access_token in response:" >&2
  echo "${RESPONSE}" >&2
  exit 1
}

ACCESS_TOKEN="$(echo "${RESPONSE}" | sed -n 's/.*"access_token":"\([^"]*\)".*/\1/p')"
REFRESH_TOKEN="$(echo "${RESPONSE}" | sed -n 's/.*"refresh_token":"\([^"]*\)".*/\1/p')"
EXPIRES_IN="$(echo "${RESPONSE}" | sed -n 's/.*"expires_in":\([0-9]*\).*/\1/p')"

echo "[verify] access_token obtained (expires_in=${EXPIRES_IN}s)"
echo "[verify] token_prefix=${ACCESS_TOKEN:0:16}..."

if [[ -n "${REFRESH_TOKEN}" ]]; then
  echo "[verify] Refreshing token ..."
  REFRESH_RESPONSE="$(curl -sS -X POST "${TOKEN_URL}" \
    -H 'Content-Type: application/x-www-form-urlencoded' \
    -d "grant_type=refresh_token" \
    -d "client_id=${CLIENT_ID}" \
    -d "client_secret=${CLIENT_SECRET}" \
    -d "refresh_token=${REFRESH_TOKEN}")"

  echo "${REFRESH_RESPONSE}" | grep -q '"access_token"' || {
    echo "[verify] FAILED — refresh did not return access_token:" >&2
    echo "${REFRESH_RESPONSE}" >&2
    exit 1
  }
  echo "[verify] refresh_token flow OK"
fi

echo "[verify] SUCCESS — confidential client can obtain and refresh tokens."
