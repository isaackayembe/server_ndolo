import type {
  LoginRequest,
  LoginResponse,
  User,
  Carte,
  CarteStats,
  Grade,
  Activity,
  PaginatedResponse,
  CarteFilters,
  ActivityFilters,
  APIError,
} from "@/types/api";

const rawBackendOrigin = process.env.NEXT_PUBLIC_BACKEND_ORIGIN;
const API_BASE = rawBackendOrigin
  ? `${rawBackendOrigin.replace(/\/+$/, "")}/api`
  : "/backend-api";

class ApiError extends Error {
  status: number;
  errors: APIError;

  constructor(status: number, errors: APIError) {
    super("API Error");
    this.status = status;
    this.errors = errors;
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

function setToken(token: string): void {
  localStorage.setItem("auth_token", token);
}

function clearToken(): void {
  localStorage.removeItem("auth_token");
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};

  if (token) {
    headers["Authorization"] = `Token ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  let res: Response;

  try {
    res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...(options.headers as Record<string, string>),
      },
    });
  } catch {
    throw new ApiError(0, {
      detail:
        "Impossible de contacter le serveur backend. Verifiez que le backend est en ligne et redemarrez le frontend.",
    });
  }

  if (res.status === 401 || res.status === 403) {
    clearToken();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new ApiError(res.status, { detail: "Unauthorized" });
  }

  if (!res.ok) {
    let errors: APIError = {};
    try {
      errors = await res.json();
    } catch {
      errors = { detail: res.statusText };
    }
    throw new ApiError(res.status, errors);
  }

  if (res.status === 204) return {} as T;

  return res.json();
}

// Auth
export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await request<LoginResponse>("/auth/login/", {
    method: "POST",
    body: JSON.stringify(data),
  });
  setToken(response.token);
  return response;
}

export async function logout(): Promise<void> {
  try {
    await request<void>("/auth/logout/", { method: "POST" });
  } finally {
    clearToken();
  }
}

export async function getMe(): Promise<User> {
  return request<User>("/auth/me/");
}

// Cartes
export async function getCarteStats(): Promise<CarteStats> {
  return request<CarteStats>("/cartes/stats/");
}

export async function getGrades(): Promise<Grade[]> {
  const data = await request<Grade[] | PaginatedResponse<Grade>>("/cartes/grades/");
  if (Array.isArray(data)) return data;
  return (data as PaginatedResponse<Grade>).results ?? [];
}

export async function getCartes(
  filters?: CarteFilters
): Promise<PaginatedResponse<Carte>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const query = params.toString();
  return request<PaginatedResponse<Carte>>(
    `/cartes/${query ? `?${query}` : ""}`
  );
}

export async function getCarte(id: number | string): Promise<Carte> {
  return request<Carte>(`/cartes/${id}/`);
}

export async function createCarte(data: FormData): Promise<Carte> {
  return request<Carte>("/cartes/", {
    method: "POST",
    body: data,
  });
}

export async function updateCarte(
  id: number | string,
  data: FormData
): Promise<Carte> {
  return request<Carte>(`/cartes/${id}/`, {
    method: "PATCH",
    body: data,
  });
}

// Carte template – blank card background image from the backend.
// Pass `grade` to get the grade-specific template (?grade=Col).
// Handles both: direct image response (blob URL) or JSON response with a URL field.
export async function getCarteTemplateUrl(grade?: string): Promise<string | null> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (token) headers["Authorization"] = `Token ${token}`;

  try {
    const params = grade ? `?grade=${encodeURIComponent(grade)}` : "";
    const res = await fetch(`${API_BASE}/cartes/template/${params}`, { headers });
    if (!res.ok) return null;

    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.startsWith("image/")) {
      // Backend serves the image directly — wrap in a local blob URL
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    }

    // Backend returns JSON with a URL field
    const data = (await res.json()) as Record<string, string>;
    return data.url ?? data.template_url ?? data.image_url ?? null;
  } catch {
    return null;
  }
}

// Admin
export async function getActivities(
  filters?: ActivityFilters
): Promise<PaginatedResponse<Activity>> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        params.append(key, String(value));
      }
    });
  }
  const query = params.toString();
  return request<PaginatedResponse<Activity>>(
    `/admin/activities/${query ? `?${query}` : ""}`
  );
}

export { ApiError, getToken, clearToken };
