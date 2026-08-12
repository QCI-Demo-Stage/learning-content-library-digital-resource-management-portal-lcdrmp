import { z } from 'zod';
import type { LibraryRepository } from '../repositories/library.repository';
import type {
  ActorContext,
  CreateLibraryInput,
  Library,
  PaginatedResult,
  PaginationQuery,
  UpdateLibraryInput,
} from '../types/library.types';
import { AppError } from '../utils/errors';
import type { Logger } from '../utils/logger';

export const createLibrarySchema = z.object({
  name: z.string().trim().min(1).max(128),
  description: z.string().trim().max(2000).nullable().optional(),
  tenantId: z.string().uuid().nullable().optional(),
});

export const updateLibrarySchema = z
  .object({
    name: z.string().trim().min(1).max(128).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    status: z.enum(['active', 'archived']).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: 'At least one field must be provided',
  });

export function parsePagination(query: Record<string, unknown>): PaginationQuery {
  const pageRaw = Number(query.page ?? 1);
  const pageSizeRaw = Number(query.pageSize ?? query.limit ?? 20);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1;
  const pageSize = Number.isFinite(pageSizeRaw) && pageSizeRaw > 0
    ? Math.min(Math.floor(pageSizeRaw), 100)
    : 20;
  return { page, pageSize };
}

export class LibraryService {
  constructor(
    private readonly repository: LibraryRepository,
    private readonly logger: Logger,
  ) {}

  async create(input: CreateLibraryInput, actor: ActorContext): Promise<Library> {
    const library = await this.repository.createLibrary(input, actor.actorId);
    this.logger.info('Library created', {
      action: 'library.create',
      result: 'success',
      libraryId: library.id,
      actorId: actor.actorId,
      requestId: actor.requestId,
      aiIdentity: actor.aiIdentity,
    });
    return library;
  }

  async get(id: string): Promise<Library> {
    const library = await this.repository.getLibrary(id);
    if (!library) {
      throw new AppError(404, 'library_not_found', 'Library not found');
    }
    return library;
  }

  async list(
    pagination: PaginationQuery,
    filters?: { tenantId?: string; status?: string },
  ): Promise<PaginatedResult<Library>> {
    return this.repository.listLibraries(pagination, filters);
  }

  async update(
    id: string,
    input: UpdateLibraryInput,
    actor: ActorContext,
  ): Promise<Library> {
    const library = await this.repository.updateLibrary(id, input, actor.actorId);
    if (!library) {
      throw new AppError(404, 'library_not_found', 'Library not found');
    }
    this.logger.info('Library updated', {
      action: 'library.update',
      result: 'success',
      libraryId: library.id,
      actorId: actor.actorId,
      requestId: actor.requestId,
      aiIdentity: actor.aiIdentity,
    });
    return library;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const deleted = await this.repository.deleteLibrary(id);
    if (!deleted) {
      throw new AppError(404, 'library_not_found', 'Library not found');
    }
    this.logger.info('Library deleted', {
      action: 'library.delete',
      result: 'success',
      libraryId: id,
      actorId: actor.actorId,
      requestId: actor.requestId,
      aiIdentity: actor.aiIdentity,
    });
  }
}
