"use client";

const API_BASE_URL = process.env.NEXT_PUBLIC_VENDMONITOR_API_URL ?? "http://localhost:5267/api";

export type UserRole = "manufacturer" | "reseller" | "client";

export interface NotificationLimitAlert {
  machineId: string;
  machineName: string;
  location: string;
  smsUsed: number;
  smsLimit: number;
  emailUsed: number;
  emailLimit: number;
  smsLimitReached: boolean;
  emailLimitReached: boolean;
  smsPercentage: number;
  emailPercentage: number;
  alertType: "warning" | "critical" | string;
  message: string;
}

type Query = Record<string, string | number | boolean | null | undefined>;

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const storageKeys = {
  token: "vendor_monitor_token",
  reportsToken: "vendor_monitor_reports_token",
  role: "vendor_monitor_role",
  email: "vendor_monitor_email",
  expiresAt: "vendor_monitor_token_expires_at",
};

function normalizeRole(role?: string | null): UserRole | null {
  const value = role?.toLowerCase();
  if (value === "manufacturer" || value === "administrator" || value === "admin") return "manufacturer";
  if (value === "reseller") return "reseller";
  if (value === "client") return "client";
  return null;
}

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(storageKeys.token);
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(`${API_BASE_URL}${path}`);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  });
  return url.toString();
}

async function request<T>(path: string, init: RequestInit = {}, query?: Query): Promise<T> {
  const token = getToken();
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(buildUrl(path, query), { cache: "no-store", ...init, headers });
  const text = await response.text();
  let payload: any = text;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message = payload?.message ?? payload?.title ?? payload?.error ?? `API request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

function unwrapArray<T = any>(payload: any): T[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.result)) return payload.result;
  if (Array.isArray(payload?.Result)) return payload.Result;
  if (Array.isArray(payload?.value)) return payload.value;
  if (Array.isArray(payload?.Value)) return payload.Value;
  if (Array.isArray(payload?.result?.items)) return payload.result.items;
  if (Array.isArray(payload?.Result?.items)) return payload.Result.items;
  if (Array.isArray(payload?.Result?.Items)) return payload.Result.Items;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.Items)) return payload.Items;
  return [];
}

export function clearSession() {
  localStorage.removeItem(storageKeys.token);
  localStorage.removeItem(storageKeys.reportsToken);
  localStorage.removeItem(storageKeys.role);
  localStorage.removeItem(storageKeys.email);
  localStorage.removeItem(storageKeys.expiresAt);
}

export async function login(emailAddress: string, password: string) {
  const payload = await request<any>(`/Account/${encodeURIComponent(emailAddress)}/token`, {
    method: "POST",
    body: JSON.stringify({ emailAddress, password }),
  });
  const result = payload?.result ?? payload;
  const role = normalizeRole(result?.role);

  if (!result?.token || !role) {
    throw new ApiError("Login succeeded but the API did not return a usable token or role.");
  }

  localStorage.setItem(storageKeys.token, result.token);
  if (result.reportsToken) localStorage.setItem(storageKeys.reportsToken, result.reportsToken);
  if (result.tokenExpiresAt) localStorage.setItem(storageKeys.expiresAt, result.tokenExpiresAt);
  localStorage.setItem(storageKeys.role, role);
  localStorage.setItem(storageKeys.email, emailAddress);

  return { role, token: result.token, expiresAt: result.tokenExpiresAt as string | undefined };
}

export function getStoredSession() {
  if (typeof window === "undefined") return { role: null, email: null, token: null };
  return {
    role: normalizeRole(localStorage.getItem(storageKeys.role)),
    email: localStorage.getItem(storageKeys.email),
    token: localStorage.getItem(storageKeys.token),
  };
}

/**
 * Check if the stored token is still valid based on its expiration timestamp.
 * Returns true if token exists and expiresAt is in the future.
 */
export function isTokenValid(): boolean {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem(storageKeys.token);
  if (!token) return false;
  const expiresAt = localStorage.getItem(storageKeys.expiresAt);
  if (!expiresAt) return true; // No expiry info, assume valid
  const now = new Date().getTime();
  const expiry = new Date(expiresAt).getTime();
  return now < expiry;
}

export const api = {
  account: {
    me: () => request<any>("/Account/me/profile"),
    updateProfile: (body: any) => request<any>("/Account/me/profile", { method: "PUT", body: JSON.stringify(body) }),
    avatar: () => request<any>("/Account/me/avatar"),
    logo: (role?: string) => request<any>("/Account/logo", {}, { role }),
    changePassword: (username: string, body: any) => request<any>(`/Account/${encodeURIComponent(username)}/password`, { method: "PUT", body: JSON.stringify(body) }),
    deleteAccount: (username: string) => request<any>(`/Account/${encodeURIComponent(username)}/password`, { method: "DELETE" }),
    initiatePasswordReset: (username: string) => request<any>(`/Account/${encodeURIComponent(username)}/password`, { method: "DELETE" }),
    resetPasswordWithOtp: (username: string, body: { proofType: number; proof: string; newPassword: string }) => request<any>(`/Account/${encodeURIComponent(username)}/password`, { method: "PUT", body: JSON.stringify(body) }),
    createSubMerchant: (body: any) => request<any>("/Account/me/sub-merchant", { method: "POST", body: JSON.stringify(body) }),
  },
  dashboard: {
    machines: (query?: Query) => request<any>("/Dashboard/Machine", {}, query),
    transactions: (query?: Query) => request<any>("/Dashboard/Transaction", {}, query),
    revenue: (query?: Query) => request<any>("/Dashboard/Revenue", {}, query),
    revenueSummary: (query?: Query) => request<any>("/Dashboard/RevenueSummary", {}, query),
  },
  machine: {
    create: (body: any) => request<any>("/Machine", { method: "PUT", body: JSON.stringify(body) }),
    idNames: (query?: Query) => request<any>("/Machine/idnames", {}, query),
    assign: (id: string, body: any) => request<any>(`/Machine/${encodeURIComponent(id)}/assignment`, { method: "PUT", body: JSON.stringify(body) }),
    bulkAssign: (body: any) => request<any>("/Machine/bulk-assignment", { method: "PUT", body: JSON.stringify(body) }),
    update: (id: string, body: any) => request<any>(`/Machine/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(body) }),
    remove: (id: string) => request<any>(`/Machine/${encodeURIComponent(id)}`, { method: "DELETE" }),
    updateResellerDetails: (id: string, body: any) => request<any>(`/Machine/${encodeURIComponent(id)}/resellerDetails`, { method: "PUT", body: JSON.stringify(body) }),
    updateClientDetails: (id: string, body: any) => request<any>(`/Machine/${encodeURIComponent(id)}/clientDetails`, { method: "PUT", body: JSON.stringify(body) }),
    get: (id: string) => request<any>(`/Machine/${encodeURIComponent(id)}`),
    generateQr: (machineId: string) => request<any>(`/Machine/${encodeURIComponent(machineId)}/qr-code`, { method: "POST" }),
    generateQrByMachineId: (machineId: string) => request<any>(`/Machine/${encodeURIComponent(machineId)}/qr-code/by-machine`, { method: "POST" }),
    updateStatus: (body: any) => request<any>("/Machine/status", { method: "POST", body: JSON.stringify(body) }),
    upload: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return request<any>("/Machine/upload", { method: "POST", body: form });
    },
    notificationAlerts: () => request<any>("/Machine/NotificationAlerts"),
  },
  product: {
    list: () => request<any>("/Product"),
    create: (body: any) => request<any>("/Product", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: any) => request<any>(`/Product/${encodeURIComponent(id)}`, { method: "POST", body: JSON.stringify(body) }),
    remove: (id: string) => request<any>(`/Product/${encodeURIComponent(id)}`, { method: "DELETE" }),
  },
  user: {
    list: (query?: Query) => request<any>("/User", {}, query),
    create: (body: any) => request<any>("/User", { method: "POST", body: JSON.stringify(body) }),
    idNames: (query?: Query) => request<any>("/User/idnames", {}, query),
    remove: (userId: string) => request<any>(`/User/${encodeURIComponent(userId)}`, { method: "DELETE" }),
    update: (userId: string, body: any) => request<any>(`/User/${encodeURIComponent(userId)}`, { method: "PUT", body: JSON.stringify(body) }),
    kycStatus: () => request<any>("/User/kyc-status"),
    inviteClient: (body: any) => request<any>("/User/invite-client", { method: "POST", body: JSON.stringify(body) }),
    clients: () => request<any>("/User/clients"),
  },
  invitation: {
    list: () => request<any>("/Invitation"),
    create: (body: any) => request<any>("/Invitation", { method: "POST", body: JSON.stringify(body) }),
    redeem: (body: any) => request<any>("/Invitation/redeem", { method: "POST", body: JSON.stringify(body) }),
    remove: (id: string) => request<any>(`/Invitation/${encodeURIComponent(id)}`, { method: "DELETE" }),
  },
  mqttStatus: {
    status: () => request<any>("/MqttStatus/status"),
    reconnect: () => request<any>("/MqttStatus/reconnect", { method: "POST" }),
    testPublish: (topic = "test/topic", message = "test message") => request<any>("/MqttStatus/test-publish", { method: "POST" }, { topic, message }),
  },
  file: {
    get: (signedToken: string) => request<any>("/File", {}, { signedToken }),
  },
  easebuzz: {
    callback: (body: any) => request<any>("/Easebuzz/callback", { method: "POST", body: JSON.stringify(body) }),
    verifyCredentials: (body: { key: string; salt: string }) => request<any>("/Easebuzz/verify-credentials", { method: "POST", body: JSON.stringify(body) }),
  },

};

export function getItems<T = any>(payload: any): T[] {
  return unwrapArray<T>(payload);
}

export function formatDateTime(value?: string | null) {
  if (!value || value.startsWith("0001-01-01")) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
