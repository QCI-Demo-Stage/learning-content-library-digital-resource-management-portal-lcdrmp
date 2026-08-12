import request from 'supertest';
import { ADMIN_HEADERS, VIEWER_HEADERS, buildTestApp } from './helpers';

describe('RBAC middleware', () => {
  it('denies when no roles are provided', async () => {
    const { app } = await buildTestApp({ defaultDevRoles: [] });
    const res = await request(app)
      .get('/libraries')
      .set({ 'Content-Type': 'application/json' })
      .expect(403);
    expect(res.body.error).toBe('forbidden');
    expect(res.body.permission).toBe('lib:libraries:read');
  });

  it('allows Viewer to read but not write', async () => {
    const { app } = await buildTestApp();
    await request(app).get('/libraries').set(VIEWER_HEADERS).expect(200);
    await request(app)
      .post('/libraries')
      .set(VIEWER_HEADERS)
      .send({ name: 'X' })
      .expect(403);
  });

  it('allows Admin full library access', async () => {
    const { app } = await buildTestApp();
    const created = await request(app)
      .post('/libraries')
      .set(ADMIN_HEADERS)
      .send({ name: 'Admin Lib' })
      .expect(201);
    await request(app)
      .delete(`/libraries/${created.body.library.id}`)
      .set(ADMIN_HEADERS)
      .expect(204);
  });
});
