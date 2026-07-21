import { z } from 'zod';
import { AppError } from '../utils/errors';
import { isValidRoleName, isSystemRoleName } from './security-model';
import type { RbacRepository } from '../repositories/rbac.repository';
import type { ActorContext, Role } from '../types/rbac.types';
import type { AuditService } from './audit.service';

export const createRoleSchema = z.object({
  name: z.string().min(2).max(64),
  displayName: z.string().min(1).max(128).optional(),
  description: z.string().max(2000).nullable().optional(),
  interactive: z.boolean().optional(),
  tenantId: z.string().uuid().nullable().optional(),
});

export const updateRoleSchema = z.object({
  displayName: z.string().min(1).max(128).optional(),
  description: z.string().max(2000).nullable().optional(),
  interactive: z.boolean().optional(),
}).refine(
  (body) =>
    body.displayName !== undefined ||
    body.description !== undefined ||
    body.interactive !== undefined,
  { message: 'At least one field must be provided' },
);

export class RoleService {
  constructor(
    private readonly repo: RbacRepository,
    private readonly audit: AuditService,
  ) {}

  async list(tenantId?: string | null): Promise<Role[]> {
    return this.repo.listRoles(tenantId);
  }

  async get(id: string): Promise<Role> {
    const role = await this.repo.getRoleById(id);
    if (!role) {
      throw new AppError(404, 'role_not_found', `Role '${id}' not found`);
    }
    return role;
  }

  async create(
    raw: z.infer<typeof createRoleSchema>,
    actor: ActorContext,
  ): Promise<Role> {
    if (!isValidRoleName(raw.name)) {
      throw new AppError(
        400,
        'invalid_role_name',
        'Role name must start with a letter and contain only letters, digits, _ or -',
      );
    }
    if (isSystemRoleName(raw.name)) {
      throw new AppError(
        409,
        'role_name_conflict',
        `System role name '${raw.name}' is reserved`,
      );
    }

    const role = await this.repo.createRole(
      {
        name: raw.name,
        displayName: raw.displayName ?? raw.name,
        description: raw.description ?? null,
        interactive: raw.interactive ?? true,
        tenantId: raw.tenantId ?? null,
        isSystem: false,
      },
      actor,
    );

    await this.audit.emit({
      action: 'role.create',
      resourceType: 'role',
      resourceId: role.id,
      tenantId: role.tenantId,
      result: 'success',
      details: { name: role.name },
      actor,
    });

    return role;
  }

  async update(
    id: string,
    raw: z.infer<typeof updateRoleSchema>,
    actor: ActorContext,
  ): Promise<Role> {
    const role = await this.repo.updateRole(id, raw, actor);
    await this.audit.emit({
      action: 'role.update',
      resourceType: 'role',
      resourceId: role.id,
      tenantId: role.tenantId,
      result: 'success',
      details: { changes: raw },
      actor,
    });
    return role;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const existing = await this.get(id);
    await this.repo.deleteRole(id);
    await this.audit.emit({
      action: 'role.delete',
      resourceType: 'role',
      resourceId: id,
      tenantId: existing.tenantId,
      result: 'success',
      details: { name: existing.name },
      actor,
    });
  }
}
