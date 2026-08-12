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

export interface LibraryRepository {
  createLibrary(input: CreateLibraryInput, actorId: string | null): Promise<Library>;
  getLibrary(id: string): Promise<Library | null>;
  listLibraries(
    pagination: PaginationQuery,
    filters?: { tenantId?: string; status?: string },
  ): Promise<PaginatedResult<Library>>;
  updateLibrary(
    id: string,
    input: UpdateLibraryInput,
    actorId: string | null,
  ): Promise<Library | null>;
  deleteLibrary(id: string): Promise<boolean>;

  createFolder(input: CreateFolderInput, actorId: string | null): Promise<Folder>;
  getFolder(id: string): Promise<Folder | null>;
  listFoldersByLibrary(libraryId: string): Promise<Folder[]>;
  listChildFolders(parentFolderId: string): Promise<Folder[]>;
  updateFolder(
    id: string,
    input: UpdateFolderInput,
    actorId: string | null,
  ): Promise<Folder | null>;
  deleteFolder(id: string): Promise<boolean>;
  countChildFolders(parentFolderId: string): Promise<number>;
}
