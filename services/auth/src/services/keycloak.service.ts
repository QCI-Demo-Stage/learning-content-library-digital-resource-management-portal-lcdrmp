import type { AppConfig } from '../config';
import type { TokenResponse } from '../types/auth.types';
import type { Logger } from '../utils/logger';
import { postForm } from '../utils/http';

export interface AuthorizationUrlParams {
  state: string;
  nonce: string;
  codeChallenge: string;
}

export interface CodeExchangeParams {
  code: string;
  codeVerifier: string;
}

export class KeycloakService {
  constructor(
    private readonly config: AppConfig,
    private readonly logger: Logger,
  ) {}

  buildAuthorizationUrl(params: AuthorizationUrlParams): string {
    const url = new URL(this.config.keycloakAuthorizationUrl);
    url.searchParams.set('client_id', this.config.KEYCLOAK_CLIENT_ID);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', this.config.OIDC_SCOPES);
    url.searchParams.set('redirect_uri', this.config.redirectUri);
    url.searchParams.set('state', params.state);
    url.searchParams.set('nonce', params.nonce);
    url.searchParams.set('code_challenge', params.codeChallenge);
    url.searchParams.set('code_challenge_method', 'S256');
    if (this.config.OIDC_AUDIENCE) {
      url.searchParams.set('audience', this.config.OIDC_AUDIENCE);
    }
    return url.toString();
  }

  async exchangeAuthorizationCode(params: CodeExchangeParams): Promise<TokenResponse> {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: this.config.KEYCLOAK_CLIENT_ID,
      client_secret: this.config.KEYCLOAK_CLIENT_SECRET,
      code: params.code,
      redirect_uri: this.config.redirectUri,
      code_verifier: params.codeVerifier,
    });

    return this.requestToken(body);
  }

  async refreshTokens(refreshToken: string): Promise<TokenResponse> {
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: this.config.KEYCLOAK_CLIENT_ID,
      client_secret: this.config.KEYCLOAK_CLIENT_SECRET,
      refresh_token: refreshToken,
    });

    return this.requestToken(body);
  }

  private async requestToken(body: URLSearchParams): Promise<TokenResponse> {
    this.logger.info('Calling Keycloak token endpoint', {
      grant_type: body.get('grant_type'),
      action: 'keycloak.token',
    });

    const { status, body: payload } = await postForm(this.config.keycloakTokenUrl, body);

    if (status < 200 || status >= 300) {
      const error = typeof payload.error === 'string' ? payload.error : 'token_request_failed';
      const description =
        typeof payload.error_description === 'string'
          ? payload.error_description
          : 'Keycloak token request failed';
      this.logger.warn('Keycloak token request rejected', {
        status,
        error,
        action: 'keycloak.token',
        result: 'denied',
      });
      const err = new Error(description);
      (err as Error & { status?: number; code?: string }).status = status;
      (err as Error & { status?: number; code?: string }).code = error;
      throw err;
    }

    if (typeof payload.access_token !== 'string' || typeof payload.expires_in !== 'number') {
      throw new Error('Malformed token response from Keycloak');
    }

    return {
      access_token: payload.access_token,
      refresh_token: typeof payload.refresh_token === 'string' ? payload.refresh_token : undefined,
      id_token: typeof payload.id_token === 'string' ? payload.id_token : undefined,
      expires_in: payload.expires_in,
      refresh_expires_in:
        typeof payload.refresh_expires_in === 'number' ? payload.refresh_expires_in : undefined,
      token_type: typeof payload.token_type === 'string' ? payload.token_type : 'Bearer',
      scope: typeof payload.scope === 'string' ? payload.scope : undefined,
    };
  }
}
