import request from 'supertest';
import { SignJWT, importPKCS8 } from 'jose';
import fs from 'node:fs';
import { loadConfig } from '../src/config';
import { createApp } from '../src/app';
import { testEnv } from './helpers';

describe('JWT authentication middleware', () => {
  const env = testEnv();
  const config = loadConfig(env);
  const { app, jwtService } = createApp(config);

  async function issueValidToken(): Promise<string> {
    const { token } = await jwtService.signAccessToken({
      sub: 'middleware-user',
      email: 'mw@lcdrmp.local',
      email_verified: true,
      preferred_username: 'mw',
      lcdrmp_roles: ['viewer'],
      scope: 'openid profile email',
    });
    return token;
  }

  it('allows access with a valid Bearer JWT', async () => {
    const token = await issueValidToken();
    const res = await request(app)
      .get('/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.sub).toBe('middleware-user');
    expect(res.body.user.lcdrmp_roles).toContain('viewer');
  });

  it('rejects requests without Authorization header', async () => {
    const res = await request(app).get('/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('unauthorized');
  });

  it('rejects malformed Authorization header', async () => {
    const res = await request(app)
      .get('/me')
      .set('Authorization', 'Token abc');

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('unauthorized');
  });

  it('rejects tampered / invalid JWT signatures', async () => {
    const token = await issueValidToken();
    const parts = token.split('.');
    parts[2] = `${parts[2].slice(0, -4)}dead`;
    const tampered = parts.join('.');

    const res = await request(app)
      .get('/me')
      .set('Authorization', `Bearer ${tampered}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('invalid_token');
  });

  it('rejects expired JWTs', async () => {
    const privatePem = fs.readFileSync(env.JWT_PRIVATE_KEY_PATH as string, 'utf8');
    const key = await importPKCS8(privatePem, 'RS256');

    const expired = await new SignJWT({
      lcdrmp_roles: ['viewer'],
      scope: 'openid',
    })
      .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
      .setSubject('expired-user')
      .setIssuer(config.JWT_ISSUER)
      .setAudience(config.JWT_AUDIENCE)
      .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(key);

    const res = await request(app)
      .get('/me')
      .set('Authorization', `Bearer ${expired}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('invalid_token');
  });

  it('rejects JWTs with wrong audience', async () => {
    const privatePem = fs.readFileSync(env.JWT_PRIVATE_KEY_PATH as string, 'utf8');
    const key = await importPKCS8(privatePem, 'RS256');

    const wrongAud = await new SignJWT({
      lcdrmp_roles: ['viewer'],
      scope: 'openid',
    })
      .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
      .setSubject('wrong-aud-user')
      .setIssuer(config.JWT_ISSUER)
      .setAudience('other-api')
      .setIssuedAt()
      .setExpirationTime('15m')
      .sign(key);

    const res = await request(app)
      .get('/me')
      .set('Authorization', `Bearer ${wrongAud}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('invalid_token');
  });
});
