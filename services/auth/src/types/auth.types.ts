export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  id_token?: string;
  expires_in: number;
  refresh_expires_in?: number;
  token_type: string;
  scope?: string;
}

export interface ServiceJwtClaims {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  preferred_username?: string;
  lcdrmp_roles: string[];
  scope: string;
  sid?: string;
}

export interface AuthSession {
  state: string;
  nonce: string;
  codeVerifier: string;
  createdAt: number;
}

export interface AuthenticatedUser {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  preferred_username?: string;
  lcdrmp_roles: string[];
  scope: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      requestId?: string;
    }
  }
}

export {};
