import request from 'supertest';
import nock from 'nock';
import { loadConfig } from '../src/config';
import { createApp } from '../src/app';
import {
  AUTH_URL,
  KEYCLOAK_BASE,
  TOKEN_URL,
  buildUnsignedishJwt,
  testEnv,
} from './helpers';

describe('Auth routes — login and token issuance', () => {
  const config = loadConfig(testEnv());
  const { app, sessionStore } = createApp(config);

  afterEach(() => {
    sessionStore.clear();
  });

  it('GET /login redirects to Keycloak with PKCE and state', async () => {
    const res = await request(app).get('/login');

    expect(res.status).toBe(302);
    expect(res.headers.location).toBeDefined();

    const location = new URL(res.headers.location as string);
    expect(location.origin + location.pathname).toBe(AUTH_URL);
    expect(location.searchParams.get('response_type')).toBe('code');
    expect(location.searchParams.get('client_id')).toBe('lcdrmp-auth-service');
    expect(location.searchParams.get('code_challenge_method')).toBe('S256');
    expect(location.searchParams.get('code_challenge')).toBeTruthy();
    expect(location.searchParams.get('state')).toBeTruthy();
    expect(location.searchParams.get('nonce')).toBeTruthy();
    expect(location.searchParams.get('redirect_uri')).toBe('http://localhost:3001/token');
  });

  it('GET /token exchanges code and returns a signed JWT', async () => {
    // Seed a login session by hitting /login
    const login = await request(app).get('/login');
    const location = new URL(login.headers.location as string);
    const state = location.searchParams.get('state')!;
    const nonce = location.searchParams.get('nonce')!;

    const idToken = await buildUnsignedishJwt(
      {
        sub: 'user-42',
        email: 'user@lcdrmp.local',
        email_verified: true,
        preferred_username: 'user42',
        lcdrmp_roles: ['editor', 'viewer'],
        nonce,
      },
      { issuer: `${KEYCLOAK_BASE}/realms/lcdrmp`, expiresIn: '15m' },
    );

    const accessToken = await buildUnsignedishJwt(
      {
        sub: 'user-42',
        scope: 'openid profile email',
        lcdrmp_roles: ['editor', 'viewer'],
      },
      { issuer: `${KEYCLOAK_BASE}/realms/lcdrmp`, audience: 'lcdrmp-api', expiresIn: '15m' },
    );

    nock(KEYCLOAK_BASE)
      .post(`/realms/lcdrmp/protocol/openid-connect/token`)
      .reply(200, {
        access_token: accessToken,
        refresh_token: 'opaque-refresh-token-value-for-tests-only',
        id_token: idToken,
        expires_in: 900,
        refresh_expires_in: 1800,
        token_type: 'Bearer',
        scope: 'openid profile email',
      });

    const res = await request(app)
      .get('/token')
      .query({ code: 'auth-code-123', state });

    expect(res.status).toBe(200);
    expect(res.body.access_token).toBeDefined();
    expect(res.body.token_type).toBe('Bearer');
    expect(res.body.expires_in).toBe(900);
    expect(res.body.refresh_token).toBe('opaque-refresh-token-value-for-tests-only');
    expect(res.body.lcdrmp_roles).toEqual(expect.arrayContaining(['editor', 'viewer']));

    // Token should be a JWT with 3 segments
    expect(res.body.access_token.split('.')).toHaveLength(3);

    // State is single-use
    const reuse = await request(app)
      .get('/token')
      .query({ code: 'auth-code-123', state });
    expect(reuse.status).toBe(400);
    expect(reuse.body.error).toBe('invalid_state');
  });

  it('GET /token rejects missing code/state', async () => {
    const res = await request(app).get('/token');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('invalid_request');
  });

  it('GET /token surfaces IdP errors', async () => {
    const res = await request(app)
      .get('/token')
      .query({ error: 'access_denied', error_description: 'User cancelled' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('access_denied');
  });

  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  // Ensure TOKEN_URL constant stays aligned with nock host
  it('uses expected Keycloak token URL', () => {
    expect(TOKEN_URL).toContain('/protocol/openid-connect/token');
  });
});
