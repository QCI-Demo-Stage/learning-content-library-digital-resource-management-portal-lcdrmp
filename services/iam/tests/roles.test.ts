import request from 'supertest';
import { ACTOR_HEADERS, buildTestApp } from './helpers';

describe('Role CRUD API', () => {
  it('lists seeded system roles', async () => {
    const { app } = await buildTestApp();
    const res = await request(app).get('/roles').expect(200);
    expect(res.body.roles.length).toBeGreaterThanOrEqual(4);
    const names = res.body.roles.map((r: { name: string }) => r.name);
    expect(names).toEqual(expect.arrayContaining(['Viewer', 'Editor', 'Admin', 'Service']));
  });

  it('creates a role with unique name (201)', async () => {
    const { app } = await buildTestApp();
    const res = await request(app)
      .post('/roles')
      .set(ACTOR_HEADERS)
      .send({ name: 'Librarian', displayName: 'Librarian', description: 'Custom role' })
      .expect(201);

    expect(res.body.role.name).toBe('Librarian');
    expect(res.body.role.isSystem).toBe(false);
  });

  it('rejects duplicate role names (409)', async () => {
    const { app } = await buildTestApp();
    await request(app)
      .post('/roles')
      .set(ACTOR_HEADERS)
      .send({ name: 'Curator' })
      .expect(201);

    const res = await request(app)
      .post('/roles')
      .set(ACTOR_HEADERS)
      .send({ name: 'curator' })
      .expect(409);

    expect(res.body.error).toBe('role_name_conflict');
  });

  it('rejects reserved system role names (409)', async () => {
    const { app } = await buildTestApp();
    const res = await request(app)
      .post('/roles')
      .set(ACTOR_HEADERS)
      .send({ name: 'Admin' })
      .expect(409);
    expect(res.body.error).toBe('role_name_conflict');
  });

  it('rejects invalid role names (400)', async () => {
    const { app } = await buildTestApp();
    await request(app)
      .post('/roles')
      .set(ACTOR_HEADERS)
      .send({ name: '1bad' })
      .expect(400);
  });

  it('gets, updates, and deletes a custom role', async () => {
    const { app } = await buildTestApp();
    const created = await request(app)
      .post('/roles')
      .set(ACTOR_HEADERS)
      .send({ name: 'TempRole', displayName: 'Temp' })
      .expect(201);

    const id = created.body.role.id as string;

    const got = await request(app).get(`/roles/${id}`).expect(200);
    expect(got.body.role.name).toBe('TempRole');

    const updated = await request(app)
      .put(`/roles/${id}`)
      .set(ACTOR_HEADERS)
      .send({ displayName: 'Temporary Role', description: 'updated' })
      .expect(200);
    expect(updated.body.role.displayName).toBe('Temporary Role');

    await request(app).delete(`/roles/${id}`).set(ACTOR_HEADERS).expect(204);
    await request(app).get(`/roles/${id}`).expect(404);
  });

  it('forbids deleting system roles (403)', async () => {
    const { app } = await buildTestApp();
    const list = await request(app).get('/roles').expect(200);
    const admin = list.body.roles.find((r: { name: string }) => r.name === 'Admin');
    const res = await request(app).delete(`/roles/${admin.id}`).set(ACTOR_HEADERS).expect(403);
    expect(res.body.error).toBe('system_role_immutable');
  });

  it('returns 404 for unknown role', async () => {
    const { app } = await buildTestApp();
    await request(app).get('/roles/00000000-0000-4000-8000-000000000000').expect(404);
  });
});
