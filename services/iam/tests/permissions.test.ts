import request from 'supertest';
import { ACTOR_HEADERS, buildTestApp } from './helpers';

describe('Permission Assignment API', () => {
  it('creates a permission record (POST /permissions)', async () => {
    const { app } = await buildTestApp();
    const res = await request(app)
      .post('/permissions')
      .set(ACTOR_HEADERS)
      .send({
        key: 'lib:exports:run',
        description: 'Export library manifests',
      })
      .expect(201);

    expect(res.body.permission.key).toBe('lib:exports:run');
    expect(res.body.permission.oauthScope).toBe('lcdrmp.lib.exports.run');
    expect(res.body.permission.domain).toBe('lib');
  });

  it('rejects invalid permission keys (400)', async () => {
    const { app } = await buildTestApp();
    const res = await request(app)
      .post('/permissions')
      .set(ACTOR_HEADERS)
      .send({ key: 'NotAPermission' })
      .expect(400);
    expect(res.body.error).toBe('invalid_permission_key');
  });

  it('rejects duplicate permission keys (409)', async () => {
    const { app } = await buildTestApp();
    await request(app)
      .post('/permissions')
      .set(ACTOR_HEADERS)
      .send({ key: 'doc:labels:write' })
      .expect(201);

    const res = await request(app)
      .post('/permissions')
      .set(ACTOR_HEADERS)
      .send({ key: 'doc:labels:write' })
      .expect(409);
    expect(res.body.error).toBe('permission_conflict');
  });

  it('assigns a role to a user via POST /assign and emits audit', async () => {
    const { app, auditService, repository } = await buildTestApp();
    const roles = await repository.listRoles();
    const viewer = roles.find((r) => r.name === 'Viewer');
    expect(viewer).toBeDefined();

    const userId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
    const res = await request(app)
      .post('/assign')
      .set(ACTOR_HEADERS)
      .send({
        userId,
        roleId: viewer!.id,
        reasonCode: 'onboarding',
      })
      .expect(201);

    expect(res.body.assignment.userId).toBe(userId);
    expect(res.body.assignment.roleId).toBe(viewer!.id);

    const events = await auditService.list(20);
    expect(events.some((e) => e.action === 'user.role.assign' && e.result === 'success')).toBe(
      true,
    );
  });

  it('requires reasonCode on /assign (400)', async () => {
    const { app, repository } = await buildTestApp();
    const roles = await repository.listRoles();
    const editor = roles.find((r) => r.name === 'Editor');

    const res = await request(app)
      .post('/assign')
      .set(ACTOR_HEADERS)
      .send({
        userId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        roleId: editor!.id,
      })
      .expect(400);

    expect(res.body.error).toBe('reason_code_required');
  });

  it('assigns a permission to a role', async () => {
    const { app, repository } = await buildTestApp();
    const createdRole = await request(app)
      .post('/roles')
      .set(ACTOR_HEADERS)
      .send({ name: 'Reviewer' })
      .expect(201);

    const permissions = await repository.listPermissions();
    const checkPerm = permissions.find((p) => p.key === 'iam:permissions:check');

    const grant = await request(app)
      .post(`/roles/${createdRole.body.role.id}/permissions`)
      .set(ACTOR_HEADERS)
      .send({ permissionId: checkPerm!.id })
      .expect(201);

    expect(grant.body.grant.roleId).toBe(createdRole.body.role.id);
    expect(grant.body.grant.permissionId).toBe(checkPerm!.id);
  });

  it('checks permissions for assigned users (deny by default)', async () => {
    const { app, repository } = await buildTestApp();
    const roles = await repository.listRoles();
    const viewer = roles.find((r) => r.name === 'Viewer')!;
    const userId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

    await request(app)
      .post('/assign')
      .set(ACTOR_HEADERS)
      .send({ userId, roleId: viewer.id, reasonCode: 'test' })
      .expect(201);

    const res = await request(app)
      .post('/permissions/check')
      .set(ACTOR_HEADERS)
      .send({
        subject: { sub: userId },
        checks: [
          { permission: 'doc:content:read' },
          { permission: 'doc:content:purge' },
          { permission: 'iam:permissions:check' },
        ],
      })
      .expect(200);

    expect(res.body.results).toEqual([
      { permission: 'doc:content:read', resourceId: null, allowed: true },
      { permission: 'doc:content:purge', resourceId: null, allowed: false },
      { permission: 'iam:permissions:check', resourceId: null, allowed: true },
    ]);
  });

  it('lists permissions catalog including system seeds', async () => {
    const { app } = await buildTestApp();
    const res = await request(app).get('/permissions').expect(200);
    expect(res.body.permissions.length).toBeGreaterThanOrEqual(35);
  });
});
