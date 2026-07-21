import type { Logger } from '../utils/logger';
import type { RbacRepository } from '../repositories/rbac.repository';
import type {
  ActorContext,
  ApprovalStatus,
  AuditEvent,
  AuditResult,
} from '../types/rbac.types';

export interface EmitAuditInput {
  action: string;
  resourceType: string;
  resourceId?: string | null;
  tenantId?: string | null;
  result: AuditResult;
  approvalStatus?: ApprovalStatus;
  details?: Record<string, unknown>;
  actor: ActorContext;
}

/**
 * Persists audit events and mirrors them to structured logs for observability.
 * Privileged RBAC mutations must emit an event before acknowledging success.
 */
export class AuditService {
  constructor(
    private readonly repo: RbacRepository,
    private readonly logger: Logger,
  ) {}

  async emit(input: EmitAuditInput): Promise<AuditEvent> {
    const event = await this.repo.appendAudit({
      actorId: input.actor.actorId,
      aiIdentity: input.actor.aiIdentity ?? 'lcdrmp-iam-service',
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      tenantId: input.tenantId ?? null,
      requestId: input.actor.requestId,
      approvalStatus: input.approvalStatus ?? 'not_required',
      result: input.result,
      details: input.details ?? {},
    });

    this.logger.info('Audit event emitted', {
      action: event.action,
      resourceType: event.resourceType,
      resourceId: event.resourceId,
      actorId: event.actorId,
      requestId: event.requestId,
      approvalStatus: event.approvalStatus,
      result: event.result,
      auditId: event.id,
    });

    return event;
  }

  async list(limit = 100): Promise<AuditEvent[]> {
    return this.repo.listAuditEvents(limit);
  }
}
