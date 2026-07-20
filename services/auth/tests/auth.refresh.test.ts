import request from 'supertest';
import nock from 'nock';
import { loadConfig } from '../src/config';
import { createApp } from '../src/app';
import {
  KEYCLOAK_BASE,
  buildKeycloakRefreshJwt,
  buildUnsignedishJwt,
  testEnv,
} from './helpers';

describe('Auth routes — refresh token', () => {
  const config = loadConfig(testEnv());
  const { app } = createApp(config);

  it('POST /refresh returns a new access token for a valid opaque refresh token', async () => {
    const accessToken = await buildUnsignedishJwt(
      {
        sub: 'user-99',
        email: 'refresh@lcdrmp.local',
        email_verified: true,
        lcdrmp_roles: ['viewer'],
        scope: 'openid profile email',
      },
      { issuer: `${KEYCLOAK_BASE}/realms/lcdrmp`, audience: 'lcdrmp-api' },
    );

    nock(KEYCLOAK_BASE)
      .post('/realms/lcdrmp/protocol/openid-connect/token')
      .reply(200, {
        access_token: accessToken,
        refresh_token: 'rotated-opaque-refresh-token-value-xxxxxxxx',
        expires_in: 900,
        refresh_expires_in: 1800,
        token_type: 'Bearer',
        scope: 'openid profile email',
      });

    const res = await request(app)
      .post('/refresh')
      .send({ refresh_token: 'opaque-refresh-token-value-for-tests-only' });

    expect(res.status).toBe(200);
    expect(res.body.access_token).toBeDefined();
    expect(res.body.expires_in).toBe(900);
    expect(res.body.refresh_token).toBe('rotated-opaque-refresh-token-value-xxxxxxxx');
    expect(res.body.token_type).toBe('Bearer');
  });

  it('POST /refresh validates JWT-shaped refresh tokens via JWKS then calls Keycloak', async () => {
    const { token: refreshJwt, jwks } = await buildKeycloakRefreshJwt();

    nock(KEYCLOAK_BASE)
      .get('/realms/lcdrmp/protocol/openid-connect/certs')
      .reply(200, jwks);

    const accessToken = await buildUnsignedishJwt(
      {
        sub: 'user-1',
        lcdrmp_roles: ['admin'],
        scope: 'openid profile email',
      },
      { issuer: `${KEYCLOAK_BASE}/realms/lcdrmp`, audience: 'lcdrmp-api' },
    );

    nock(KEYCLOAK_BASE)
      .post('/realms/lcdrmp/protocol/openid-connect/token')
      .reply(200, {
        access_token: accessToken,
        refresh_token: refreshJwt,
        expires_in: 600,
        token_type: 'Bearer',
        scope: 'openid profile email',
      });

    const res = await request(app)
      .post('/refresh')
      .send({ refresh_token: refreshJwt });

    expect(res.status).toBe(200);
    expect(res.body.access_token).toBeDefined();
    expect(res.body.expires_in).toBe(900); // service-issued TTL from config
    expect(res.body.lcdrmp_roles).toContain('admin');
  });

  it('POST /refresh rejects missing refresh_token', async () => {
    const res = await request(app).post('/refresh').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('invalid_request');
  });

  it('POST /refresh rejects short/invalid refresh tokens', async () => {
    const res = await request(app)
      .post('/refresh')
      .send({ refresh_token: 'too-short' });

    expect(res.status).toBe(400);
  });

  it('POST /refresh returns 401 when Keycloak rejects the grant', async () => {
    nock(KEYCLOAK_BASE)
      .post('/realms/lcdrmp/protocol/openid-connect/token')
      .reply(400, {
        error: 'invalid_grant',
        error_description: 'Token is not active',
      });

    const res = await request(app)
      .post('/refresh')
      .send({ refresh_token: 'opaque-refresh-token-value-for-tests-only' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('invalid_grant');
  });
});
