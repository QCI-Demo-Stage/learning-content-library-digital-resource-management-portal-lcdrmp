import http from 'node:http';
import https from 'node:https';
import { URL } from 'node:url';

export interface HttpJsonResponse {
  status: number;
  body: Record<string, unknown>;
}

/**
 * POST application/x-www-form-urlencoded and parse JSON.
 * Uses Node http/https so test doubles (nock) can intercept reliably.
 */
export function postForm(
  urlString: string,
  form: URLSearchParams,
  headers: Record<string, string> = {},
): Promise<HttpJsonResponse> {
  const url = new URL(urlString);
  const transport = url.protocol === 'https:' ? https : http;
  const payload = form.toString();

  return new Promise((resolve, reject) => {
    const req = transport.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        path: `${url.pathname}${url.search}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          ...headers,
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let body: Record<string, unknown> = {};
          if (raw) {
            try {
              body = JSON.parse(raw) as Record<string, unknown>;
            } catch {
              body = { raw };
            }
          }
          resolve({ status: res.statusCode ?? 0, body });
        });
      },
    );

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}
