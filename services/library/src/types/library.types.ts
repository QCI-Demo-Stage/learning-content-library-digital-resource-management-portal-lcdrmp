export interface Library {
  id: string;
  name: string;
  description: string | null;
  tenantId: string | null;
  status: 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface Folder {
  id: string;
  libraryId: string;
  parentFolderId: string | null;
  name: string;
  path: string;
  inheritAcl: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface FolderNode extends Folder {
  children: FolderNode[];
}

export interface PaginationQuery {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface ActorContext {
  actorId: string | null;
  roles: string[];
  requestId: string | null;
  aiIdentity: string;
}

export interface CreateLibraryInput {
  name: string;
  description?: string | null;
  tenantId?: string | null;
}

export interface UpdateLibraryInput {
  name?: string;
  description?: string | null;
  status?: 'active' | 'archived';
}

export interface CreateFolderInput {
  libraryId: string;
  name: string;
  parentFolderId?: string | null;
  inheritAcl?: boolean;
}

export interface UpdateFolderInput {
  name?: string;
  parentFolderId?: string | null;
  inheritAcl?: boolean;
}
