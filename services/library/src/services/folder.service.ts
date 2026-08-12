import { z } from 'zod';
import type { LibraryRepository } from '../repositories/library.repository';
import type {
  ActorContext,
  CreateFolderInput,
  Folder,
  FolderNode,
  UpdateFolderInput,
} from '../types/library.types';
import { AppError } from '../utils/errors';
import type { Logger } from '../utils/logger';

export const createFolderSchema = z.object({
  libraryId: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(128),
  parentFolderId: z.string().uuid().nullable().optional(),
  // snake_case alias accepted for API clients following DB column naming
  parent_folder_id: z.string().uuid().nullable().optional(),
  inheritAcl: z.boolean().optional(),
});

export const updateFolderSchema = z
  .object({
    name: z.string().trim().min(1).max(128).optional(),
    parentFolderId: z.string().uuid().nullable().optional(),
    parent_folder_id: z.string().uuid().nullable().optional(),
    inheritAcl: z.boolean().optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: 'At least one field must be provided',
  });

export function normalizeFolderInput<T extends {
  parentFolderId?: string | null;
  parent_folder_id?: string | null;
}>(body: T): Omit<T, 'parent_folder_id'> & { parentFolderId?: string | null } {
  const parentFolderId =
    body.parentFolderId !== undefined ? body.parentFolderId : body.parent_folder_id;
  const { parent_folder_id: _ignored, ...rest } = body;
  return {
    ...rest,
    ...(parentFolderId !== undefined ? { parentFolderId } : {}),
  };
}

export function parseDepth(raw: unknown, defaultDepth = 1): number {
  if (raw === undefined || raw === null || raw === '') {
    return defaultDepth;
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    throw new AppError(400, 'invalid_depth', 'Query parameter depth must be a non-negative integer');
  }
  return Math.min(Math.floor(value), 50);
}

function buildTree(
  folders: Folder[],
  rootId: string | null,
  depth: number,
  currentDepth = 0,
): FolderNode[] {
  if (currentDepth >= depth) {
    return [];
  }
  return folders
    .filter((f) => (f.parentFolderId ?? null) === rootId)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((folder) => ({
      ...folder,
      children: buildTree(folders, folder.id, depth, currentDepth + 1),
    }));
}

export class FolderService {
  constructor(
    private readonly repository: LibraryRepository,
    private readonly logger: Logger,
  ) {}

  async create(input: CreateFolderInput, actor: ActorContext): Promise<Folder> {
    const folder = await this.repository.createFolder(input, actor.actorId);
    this.logger.info('Folder created', {
      action: 'folder.create',
      result: 'success',
      folderId: folder.id,
      libraryId: folder.libraryId,
      actorId: actor.actorId,
      requestId: actor.requestId,
      aiIdentity: actor.aiIdentity,
    });
    return folder;
  }

  async get(id: string): Promise<Folder> {
    const folder = await this.repository.getFolder(id);
    if (!folder) {
      throw new AppError(404, 'folder_not_found', 'Folder not found');
    }
    return folder;
  }

  /**
   * Hierarchical retrieval for a single folder.
   * `depth=0` returns the folder only (no children);
   * `depth=1` returns immediate children; higher values nest further.
   */
  async getTree(id: string, depth: number): Promise<FolderNode> {
    const folder = await this.get(id);
    const all = await this.repository.listFoldersByLibrary(folder.libraryId);
    return {
      ...folder,
      children: buildTree(all, folder.id, depth),
    };
  }

  /**
   * Hierarchical retrieval for an entire library (roots + nested folders).
   */
  async getLibraryTree(libraryId: string, depth: number): Promise<FolderNode[]> {
    const library = await this.repository.getLibrary(libraryId);
    if (!library) {
      throw new AppError(404, 'library_not_found', 'Library not found');
    }
    const all = await this.repository.listFoldersByLibrary(libraryId);
    return buildTree(all, null, depth);
  }

  async update(
    id: string,
    input: UpdateFolderInput,
    actor: ActorContext,
  ): Promise<Folder> {
    const folder = await this.repository.updateFolder(id, input, actor.actorId);
    if (!folder) {
      throw new AppError(404, 'folder_not_found', 'Folder not found');
    }
    this.logger.info('Folder updated', {
      action: 'folder.update',
      result: 'success',
      folderId: folder.id,
      actorId: actor.actorId,
      requestId: actor.requestId,
      aiIdentity: actor.aiIdentity,
    });
    return folder;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const deleted = await this.repository.deleteFolder(id);
    if (!deleted) {
      throw new AppError(404, 'folder_not_found', 'Folder not found');
    }
    this.logger.info('Folder deleted', {
      action: 'folder.delete',
      result: 'success',
      folderId: id,
      actorId: actor.actorId,
      requestId: actor.requestId,
      aiIdentity: actor.aiIdentity,
    });
  }
}
