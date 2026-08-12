import request from 'supertest';
import {
  ADMIN_HEADERS,
  EDITOR_HEADERS,
  VIEWER_HEADERS,
  buildTestApp,
} from './helpers';

describe('Library CRUD API', () => {
  it('creates a library (201) and returns library fields', async () => {
    const { app } = await buildTestApp();
    const res = await request(app)
      .post('/libraries')
      .set(ADMIN_HEADERS)
      .send({ name: 'Corporate Learning', description: 'Root library' })
      .expect(201);

    expect(res.body.library).toMatchObject({
      name: 'Corporate Learning',
      description: 'Root library',
      status: 'active',
    });
    expect(res.body.library.id).toBeDefined();
    expect(res.body.library.createdAt).toBeDefined();
    expect(res.body.library.updatedAt).toBeDefined();
  });

  it('lists libraries with pagination', async () => {
    const { app } = await buildTestApp();
    for (let i = 0; i < 5; i += 1) {
      await request(app)
        .post('/libraries')
        .set(ADMIN_HEADERS)
        .send({ name: `Lib ${i}` })
        .expect(201);
    }

    const page1 = await request(app)
      .get('/libraries?page=1&pageSize=2')
      .set(VIEWER_HEADERS)
      .expect(200);

    expect(page1.body.libraries).toHaveLength(2);
    expect(page1.body.pagination).toEqual({
      page: 1,
      pageSize: 2,
      totalItems: 5,
      totalPages: 3,
    });

    const page2 = await request(app)
      .get('/libraries?page=2&pageSize=2')
      .set(VIEWER_HEADERS)
      .expect(200);
    expect(page2.body.libraries).toHaveLength(2);
    expect(page2.body.pagination.page).toBe(2);
  });

  it('gets, updates, and deletes a library', async () => {
    const { app } = await buildTestApp();
    const created = await request(app)
      .post('/libraries')
      .set(ADMIN_HEADERS)
      .send({ name: 'Temp Lib' })
      .expect(201);
    const id = created.body.library.id as string;

    const got = await request(app)
      .get(`/libraries/${id}`)
      .set(VIEWER_HEADERS)
      .expect(200);
    expect(got.body.library.name).toBe('Temp Lib');

    const updated = await request(app)
      .put(`/libraries/${id}`)
      .set(ADMIN_HEADERS)
      .send({ description: 'Updated', status: 'archived' })
      .expect(200);
    expect(updated.body.library.description).toBe('Updated');
    expect(updated.body.library.status).toBe('archived');

    await request(app).delete(`/libraries/${id}`).set(ADMIN_HEADERS).expect(204);
    await request(app).get(`/libraries/${id}`).set(VIEWER_HEADERS).expect(404);
  });

  it('rejects duplicate library names (409)', async () => {
    const { app } = await buildTestApp();
    await request(app)
      .post('/libraries')
      .set(ADMIN_HEADERS)
      .send({ name: 'Shared' })
      .expect(201);

    const res = await request(app)
      .post('/libraries')
      .set(ADMIN_HEADERS)
      .send({ name: 'shared' })
      .expect(409);
    expect(res.body.error).toBe('library_name_conflict');
  });

  it('enforces RBAC: Viewer cannot create libraries (403)', async () => {
    const { app } = await buildTestApp();
    const res = await request(app)
      .post('/libraries')
      .set(VIEWER_HEADERS)
      .send({ name: 'Forbidden' })
      .expect(403);
    expect(res.body.permission).toBe('lib:libraries:write');
  });

  it('enforces RBAC: Editor cannot create libraries (403)', async () => {
    const { app } = await buildTestApp();
    await request(app)
      .post('/libraries')
      .set(EDITOR_HEADERS)
      .send({ name: 'Still Forbidden' })
      .expect(403);
  });

  it('works under /api/v1 alias', async () => {
    const { app } = await buildTestApp();
    const created = await request(app)
      .post('/api/v1/libraries')
      .set(ADMIN_HEADERS)
      .send({ name: 'Aliased' })
      .expect(201);
    await request(app)
      .get(`/api/v1/libraries/${created.body.library.id}`)
      .set(VIEWER_HEADERS)
      .expect(200);
  });
});
