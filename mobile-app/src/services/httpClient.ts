export interface ApiEnvelope<T> {
  code: string;
  message?: string | null;
  data: T;
}

export interface HttpClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  getToken?: () => string | null;
  setToken?: (token: string | null) => void;
  onAuthExpired?: () => void;
}

export interface HttpClient {
  get: <T>(path: string, params?: Record<string, string | number | boolean | undefined>) => Promise<T>;
  post: <T>(path: string, body?: unknown, params?: Record<string, string | number | boolean | undefined>) => Promise<T>;
  put: <T>(path: string, body?: unknown) => Promise<T>;
  patch: <T>(path: string, body?: unknown) => Promise<T>;
  delete: <T>(path: string) => Promise<T>;
  setToken: (token: string | null) => void;
  getToken: () => string | null;
}

const DEFAULT_TOKEN_KEY = "ragent_mobile_token";

function defaultGetToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(DEFAULT_TOKEN_KEY);
}

function defaultSetToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(DEFAULT_TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(DEFAULT_TOKEN_KEY);
  }
}

function buildUrl(
  baseUrl: string,
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  const normalizedBase = baseUrl.replace(/\/$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  let url = `${normalizedBase}${normalizedPath}`;
  if (params) {
    const search = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined) {
        search.set(k, String(v));
      }
    }
    const qs = search.toString();
    if (qs) {
      url += `?${qs}`;
    }
  }
  return url;
}

export function createHttpClient(options: HttpClientOptions = {}): HttpClient {
  const baseUrl =
    options.baseUrl ??
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ??
    "/api/ragent";
  const fetchImpl = options.fetchImpl ?? fetch;
  const getToken = options.getToken ?? defaultGetToken;
  const setToken = options.setToken ?? defaultSetToken;
  const onAuthExpired = options.onAuthExpired;

  function clearAuth() {
    setToken(null);
    onAuthExpired?.();
  }

  async function request<T>(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    body?: unknown,
    params?: Record<string, string | number | boolean | undefined>
  ): Promise<T> {
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) {
      // RagentV2 后端认证头直接传原始 token，不加 Bearer 前缀
      headers.Authorization = token;
    }
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    const response = await fetchImpl(buildUrl(baseUrl, path, params), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });

    if (response.status === 401) {
      clearAuth();
      throw new Error("登录态已过期，请重新登录");
    }

    const contentType = response.headers.get("content-type") ?? "";
    const payload = contentType.includes("application/json")
      ? ((await response.json()) as ApiEnvelope<T> | T)
      : ((await response.text()) as unknown as T);

    if (!response.ok) {
      const msg =
        payload && typeof payload === "object" && "message" in payload && payload.message
          ? String(payload.message)
          : `请求失败 (${response.status})`;
      throw new Error(msg);
    }

    if (payload && typeof payload === "object" && "code" in payload) {
      const env = payload as ApiEnvelope<T>;
      if (env.code !== "0") {
        const message = env.message || "请求失败";
        if (message.includes("未登录")) {
          clearAuth();
        }
        throw new Error(message);
      }
      return env.data;
    }

    return payload as T;
  }

  return {
    get: (path, params) => request("GET", path, undefined, params),
    post: (path, body, params) => request("POST", path, body, params),
    put: (path, body) => request("PUT", path, body),
    patch: (path, body) => request("PATCH", path, body),
    delete: (path) => request("DELETE", path),
    setToken,
    getToken
  };
}

export const defaultHttpClient = createHttpClient();
