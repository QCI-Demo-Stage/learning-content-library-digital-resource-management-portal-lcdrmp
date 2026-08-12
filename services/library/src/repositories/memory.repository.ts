import type { LibraryRepository } from './library.repository';
import type {
  CreateFolderInput,
  CreateLibraryInput,
  Folder,
  Library,
  PaginatedResult,
  PaginationQuery,
  UpdateFolderInput,
  UpdateLibraryInput,
} from '../types/library.types';
import { AppError } from '../utils/errors';
import { newUuid, nowIso } from '../utils/ids';

/**
 * In-memory store for local development and unit/integration tests.
 */
export class MemoryLibraryRepository implements LibraryRepository {
  private libraries = new Map<string, Library>();
  private folders = new Map<string, Folder>();

  async createLibrary(input: CreateLibraryInput, actorId: string | null): Promise<Library> {
    const name = input.name.trim();
    for (const existing of this.libraries.values()) {
      if (
        existing.name.toLowerCase() === name.toLowerCase() &&
        (existing.tenantId ?? null) === (input.tenantId ?? null)
      ) {
        throw new AppError(409, 'library_name_conflict', 'A library with this name already exists');
      }
    }

    const now = nowIso();
    const library: Library = {
      id: newUuid(),
      name,
      description: input.description?.trim() || null,
      tenantId: input.tenantId ?? null,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      createdBy: actorId,
      updatedBy: actorId,
    };
    this.libraries.set(library.id, library);
    return { ...library };
  }

  async getLibrary(id: string): Promise<Library | null> {
    const library = this.libraries.get(id);
    return library ? { ...library } : null;
  }

  async listLibraries(
    pagination: PaginationQuery,
    filters?: { tenantId?: string; status?: string },
  ): Promise<PaginatedResult<Library>> {
    let items = Array.from(this.libraries.values());
    if (filters?.tenantId) {
      items = items.filter((l) => l.tenantId === filters.tenantId);
    }
    if (filters?.status) {
      items = items.filter((l) => l.status === filters.status);
    }
    items.sort((a, b) => a.name.localeCompare(b.name));

    const totalItems = items.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pagination.pageSize));
    const page = Math.min(pagination.page, totalPages);
    const start = (page - 1) * pagination.pageSize;
    const slice = items.slice(start, start + pagination.pageSize).map((l) => ({ ...l }));

    return {
      items: slice,
      pagination: {
        page,
        pageSize: pagination.pageSize,
        totalItems,
        totalPages,
      },
    };
  }

  async updateLibrary(
    id: string,
    input: UpdateLibraryInput,
    actorId: string | null,
  ): Promise<Library | null> {
    const existing = this.libraries.get(id);
    if (!existing) {
      return null;
    }

    if (input.name !== undefined) {
      const name = input.name.trim();
      for (const other of this.libraries.values()) {
        if (
          other.id !== id &&
          other.name.toLowerCase() === name.toLowerCase() &&
          (other.tenantId ?? null) === (existing.tenantId ?? null)
        ) {
          throw new AppError(
            409,
            'library_name_conflict',
            'A library with this name already exists',
          );
        }
      }
      existing.name = name;
    }
    if (input.description !== undefined) {
      existing.description = input.description?.trim() || null;
    }
    if (input.status !== undefined) {
      existing.status = input.status;
    }
    existing.updatedAt = nowIso();
    existing.updatedBy = actorId;
    this.libraries.set(id, existing);
    return { ...existing };
  }

  async deleteLibrary(id: string): Promise<boolean> {
    const existing = this.libraries.get(id);
    if (!existing) {
      return false;
    }
    for (const [folderId, folder] of this.folders) {
      if (folder.libraryId === id) {
        this.folders.delete(folderId);
      }
    }
    this.libraries.delete(id);
    return true;
  }

  async createFolder(input: CreateFolderInput, actorId: string | null): Promise<Folder> {
    const library = this.libraries.get(input.libraryId);
    if (!library) {
      throw new AppError(404, 'library_not_found', 'Library not found');
    }

    let parentPath = '';
    if (input.parentFolderId) {
      const parent = this.folders.get(input.parentFolderId);
      if (!parent) {
        throw new AppError(
          400,
          'invalid_parent_folder',
          'parent_folder_id does not reference an existing folder',
        );
      }
      if (parent.libraryId !== input.libraryId) {
        throw new AppError(
          400,
          'invalid_parent_folder',
          'parent_folder_id must belong to the same library',
        );
      }
      parentPath = parent.path;
    }

    const name = input.name.trim();
    for (const existing of this.folders.values()) {
      if (
        existing.libraryId === input.libraryId &&
        (existing.parentFolderId ?? null) === (input.parentFolderId ?? null) &&
        existing.name.toLowerCase() === name.toLowerCase()
      ) {
        throw new AppError(
          409,
          'folder_name_conflict',
          'A folder with this name already exists under the same parent',
        );
      }
    }

    const now = nowIso();
    const folder: Folder = {
      id: newUuid(),
      libraryId: input.libraryId,
      parentFolderId: input.parentFolderId ?? null,
      name,
      path: `${parentPath}/${name}`,
      inheritAcl: input.inheritAcl ?? true,
      createdAt: now,
      updatedAt: now,
      createdBy: actorId,
      updatedBy: actorId,
    };
    this.folders.set(folder.id, folder);
    return { ...folder };
  }

  async getFolder(id: string): Promise<Folder | null> {
    const folder = this.folders.get(id);
    return folder ? { ...folder } : null;
  }

  async listFoldersByLibrary(libraryId: string): Promise<Folder[]> {
    return Array.from(this.folders.values())
      .filter((f) => f.libraryId === libraryId)
      .map((f) => ({ ...f }));
  }

  async listChildFolders(parentFolderId: string): Promise<Folder[]> {
    return Array.from(this.folders.values())
      .filter((f) => f.parentFolderId === parentFolderId)
      .map((f) => ({ ...f }));
  }

  async updateFolder(
    id: string,
    input: UpdateFolderInput,
    actorId: string | null,
  ): Promise<Folder | null> {
    const existing = this.folders.get(id);
    if (!existing) {
      return null;
    }

    let parentFolderId = existing.parentFolderId;
    let parentPath = '';

    if (input.parentFolderId !== undefined) {
      if (input.parentFolderId === id) {
        throw new AppError(400, 'invalid_parent_folder', 'A folder cannot be its own parent');
      }
      if (input.parentFolderId) {
        const parent = this.folders.get(input.parentFolderId);
        if (!parent) {
          throw new AppError(
            400,
            'invalid_parent_folder',
            'parent_folder_id does not reference an existing folder',
          );
        }
        if (parent.libraryId !== existing.libraryId) {
          throw new AppError(
            400,
            'invalid_parent_folder',
            'parent_folder_id must belong to the same library',
          );
        }
        // Prevent cycles: parent path must not already be under this folder
        if (parent.path === existing.path || parent.path.startsWith(`${existing.path}/`)) {
          throw new AppError(
            400,
            'invalid_parent_folder',
            'Cannot move a folder under one of its descendants',
          );
        }
        parentPath = parent.path;
        parentFolderId = parent.id;
      } else {
        parentFolderId = null;
        parentPath = '';
      }
    } else if (existing.parentFolderId) {
      const parent = this.folders.get(existing.parentFolderId);
      parentPath = parent?.path ?? '';
    }

    const name = input.name !== undefined ? input.name.trim() : existing.name;
    for (const other of this.folders.values()) {
      if (
        other.id !== id &&
        other.libraryId === existing.libraryId &&
        (other.parentFolderId ?? null) === (parentFolderId ?? null) &&
        other.name.toLowerCase() === name.toLowerCase()
      ) {
        throw new AppError(
          409,
          'folder_name_conflict',
          'A folder with this name already exists under the same parent',
        );
      }
    }

    const oldPath = existing.path;
    const newPath = `${parentPath}/${name}`;

    existing.name = name;
    existing.parentFolderId = parentFolderId;
    existing.path = newPath;
    if (input.inheritAcl !== undefined) {
      existing.inheritAcl = input.inheritAcl;
    }
    existing.updatedAt = nowIso();
    existing.updatedBy = actorId;
    this.folders.set(id, existing);

    if (oldPath !== newPath) {
      const prefix = `${oldPath}/`;
      for (const child of this.folders.values()) {
        if (child.path.startsWith(prefix)) {
          child.path = `${newPath}/${child.path.slice(prefix.length)}`;
          child.updatedAt = nowIso();
          this.folders.set(child.id, child);
        }
      }
    }

    return { ...existing };
  }

  async deleteFolder(id: string): Promise<boolean> {
    const existing = this.folders.get(id);
    if (!existing) {
      return false;
    }
    const prefix = `${existing.path}/`;
    for (const [folderId, folder] of [...this.folders.entries()]) {
      if (folderId === id || folder.path.startsWith(prefix)) {
        this.folders.delete(folderId);
      }
    }
    return true;
  }

  async countChildFolders(parentFolderId: string): Promise<number> {
    let count = 0;
    for (const folder of this.folders.values()) {
      if (folder.parentFolderId === parentFolderId) {
        count += 1;
      }
    }
    return count;
  }
}
