import { ApiClient, createAuthApi, createPgApi } from '@findable/api-client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

let accessTokenGetter: (() => string | null) | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function configureApiClient(options: {
  getAccessToken: () => string | null;
  onUnauthorized?: () => void;
}) {
  accessTokenGetter = options.getAccessToken;
  unauthorizedHandler = options.onUnauthorized ?? null;
}

export const apiClient = new ApiClient({
  baseUrl: API_BASE_URL,
  getAccessToken: () => accessTokenGetter?.() ?? null,
  onUnauthorized: () => unauthorizedHandler?.(),
});

export const authApi = createAuthApi(apiClient);
export const pgApi = createPgApi(apiClient);
