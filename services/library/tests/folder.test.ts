import request from 'supertest';
import type { Express } from 'express';
import {
  ADMIN_HEADERS,
  EDITOR_HEADERS,
  VIEWER_HEADERS,
  buildTestApp,
} from './helpers';

async function createLibrary(app: Express, name = 'Root') {
  const res = await request(app)
    .post('/libraries')
    .set(ADMIN_HEADERS)
    .send({ name })
    .expect(201);
  return res.body.library.id as string;
}

describe('Folder CRUD API', () => {
  it('creates folders under a library and validates parent_folder_id', async () => {
    const { app } = await buildTestApp();
    const libraryId = await createLibrary(app);

    const root = await request(app)
      .post(`/libraries/${libraryId}/folders`)
      .set(EDITOR_HEADERS)
      .send({ name: 'Onboarding' })
      .expect(201);

    expect(root.body.folder).toMatchObject({
      libraryId,
      name: 'Onboarding',
      parentFolderId: null,
      path: '/Onboarding',
      inheritAcl: true,
    });

    const child = await request(app)
      .post('/folders')
      .set(EDITOR_HEADERS)
      .send({
        libraryId,
        name: 'Week 1',
        parent_folder_id: root.body.folder.id,
      })
      .expect(201);

    expect(child.body.folder.parentFolderId).toBe(root.body.folder.id);
    expect(child.body.folder.path).toBe('/Onboarding/Week 1');
  });

  it('rejects invalid parent_folder_id foreign key (400)', async () => {
    const { app } = await buildTestApp();
    const libraryId = await createLibrary(app);

    const res = await request(app)
      .post('/folders')
      .set(EDITOR_HEADERS)
      .send({
        libraryId,
        name: 'Orphan',
        parent_folder_id: '00000000-0000-4000-8000-000000000001',
      })
      .expect(400);

    expect(res.body.error).toBe('invalid_parent_folder');
  });

  it('rejects parent_folder_id from another library (400)', async () => {
    const { app } = await buildTestApp();
    const libA = await createLibrary(app, 'Lib A');
    const libB = await createLibrary(app, 'Lib B');

    const folderA = await request(app)
      .post(`/libraries/${libA}/folders`)
      .set(EDITOR_HEADERS)
      .send({ name: 'A-Root' })
      .expect(201);

    const res = await request(app)
      .post('/folders')
      .set(EDITOR_HEADERS)
      .send({
        libraryId: libB,
        name: 'Cross',
        parentFolderId: folderA.body.folder.id,
      })
      .expect(400);

    expect(res.body.error).toBe('invalid_parent_folder');
  });

  it('supports depth query for hierarchical retrieval', async () => {
    const { app } = await buildTestApp();
    const libraryId = await createLibrary(app);

    const l1 = await request(app)
      .post(`/libraries/${libraryId}/folders`)
      .set(EDITOR_HEADERS)
      .send({ name: 'L1' })
      .expect(201);
    const l2 = await request(app)
      .post('/folders')
      .set(EDITOR_HEADERS)
      .send({
        libraryId,
        name: 'L2',
        parentFolderId: l1.body.folder.id,
      })
      .expect(201);
    await request(app)
      .post('/folders')
      .set(EDITOR_HEADERS)
      .send({
        libraryId,
        name: 'L3',
        parentFolderId: l2.body.folder.id,
      })
      .expect(201);

    const depth0 = await request(app)
      .get(`/folders/${l1.body.folder.id}?depth=0`)
      .set(VIEWER_HEADERS)
      .expect(200);
    expect(depth0.body.folder.children).toEqual([]);

    const depth1 = await request(app)
      .get(`/folders/${l1.body.folder.id}?depth=1`)
      .set(VIEWER_HEADERS)
      .expect(200);
    expect(depth1.body.folder.children).toHaveLength(1);
    expect(depth1.body.folder.children[0].name).toBe('L2');
    expect(depth1.body.folder.children[0].children).toEqual([]);

    const depth2 = await request(app)
      .get(`/folders/${l1.body.folder.id}?depth=2`)
      .set(VIEWER_HEADERS)
      .expect(200);
    expect(depth2.body.folder.children[0].children).toHaveLength(1);
    expect(depth2.body.folder.children[0].children[0].name).toBe('L3');

    const tree = await request(app)
      .get(`/libraries/${libraryId}/tree?depth=50`)
      .set(VIEWER_HEADERS)
      .expect(200);
    expect(tree.body.folders).toHaveLength(1);
    expect(tree.body.folders[0].children[0].children[0].name).toBe('L3');
  });

  it('updates and deletes folders with proper status codes', async () => {
    const { app } = await buildTestApp();
    const libraryId = await createLibrary(app);
    const created = await request(app)
      .post(`/libraries/${libraryId}/folders`)
      .set(EDITOR_HEADERS)
      .send({ name: 'Draft' })
      .expect(201);
    const id = created.body.folder.id as string;

    const updated = await request(app)
      .put(`/folders/${id}`)
      .set(EDITOR_HEADERS)
      .send({ name: 'Published', inheritAcl: false })
      .expect(200);
    expect(updated.body.folder.name).toBe('Published');
    expect(updated.body.folder.inheritAcl).toBe(false);
    expect(updated.body.folder.path).toBe('/Published');

    await request(app).delete(`/folders/${id}`).set(EDITOR_HEADERS).expect(204);
    await request(app).get(`/folders/${id}`).set(VIEWER_HEADERS).expect(404);
  });

  it('enforces RBAC: Viewer cannot create folders (403)', async () => {
    const { app } = await buildTestApp();
    const libraryId = await createLibrary(app);
    const res = await request(app)
      .post(`/libraries/${libraryId}/folders`)
      .set(VIEWER_HEADERS)
      .send({ name: 'Nope' })
      .expect(403);
    expect(res.body.permission).toBe('lib:folders:write');
  });

  it('returns 400 for invalid depth', async () => {
    const { app } = await buildTestApp();
    const libraryId = await createLibrary(app);
    const created = await request(app)
      .post(`/libraries/${libraryId}/folders`)
      .set(EDITOR_HEADERS)
      .send({ name: 'Root' })
      .expect(201);

    await request(app)
      .get(`/folders/${created.body.folder.id}?depth=-1`)
      .set(VIEWER_HEADERS)
      .expect(400);
  });
});
