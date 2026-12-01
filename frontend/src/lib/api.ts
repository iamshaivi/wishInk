import type { CategoryTab, MediaCard, TabGroup, UserAccount, WorkspaceData } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
export const SESSION_STORAGE_KEY = "wishink_session_token";

export function getStoredToken(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(SESSION_STORAGE_KEY) || "";
}

export function setStoredToken(token: string) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(SESSION_STORAGE_KEY, token);
  else window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const wishApi = {
  signup: (name: string, email: string, password: string) =>
    apiFetch<{ token: string; user: UserAccount }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: UserAccount }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  me: () => apiFetch<{ authenticated: boolean; user: UserAccount | null }>("/api/auth/me"),

  logout: () => apiFetch<{ loggedOut: boolean }>("/api/auth/logout", { method: "POST" }),

  getWorkspace: () => apiFetch<WorkspaceData>("/api/workspace"),

  saveWorkspace: (payload: {
    activeTabId?: string;
    tabGroups?: TabGroup[];
    tabs?: CategoryTab[];
    cards?: MediaCard[];
  }) =>
    apiFetch<WorkspaceData>("/api/workspace", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  createCard: (payload: {
    title: string;
    alternateTitles: string[];
    category: string;
    status: string;
    progressCurrent: number;
    progressTotal: number;
    unitLabel: string;
    rating: number;
    year: number;
    posterUrl: string;
    synopsis: string;
    notes: string;
    favorite: boolean;
    upNext: boolean;
  }) =>
    apiFetch<MediaCard>("/api/cards", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateCard: (id: string, patch: Partial<MediaCard>) =>
    apiFetch<MediaCard>(`/api/cards/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    }),

  deleteCard: (id: string) =>
    apiFetch<{ deleted: boolean }>(`/api/cards/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
