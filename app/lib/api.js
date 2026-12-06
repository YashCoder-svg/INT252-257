// Central API configuration — single source of truth
// Use NEXT_PUBLIC_API_URL env var for production deployments

const isLocalBrowser =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const configuredUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const isConfiguredLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredUrl);

export const API_BASE = isLocalBrowser
  ? configuredUrl || "http://localhost:5000"
  : configuredUrl && !isConfiguredLocal
  ? configuredUrl
  : "";

export const API_PREFIX = `${API_BASE}/api`;

export const API = {
  base: API_BASE,

  // Auth
  login:         `${API_BASE}/api/auth/login`,
  register:      `${API_BASE}/api/auth/register`,
  adminLogin:    `${API_BASE}/api/admin-auth/login`,

  // Core data
  hostels:       `${API_BASE}/api/hostels`,
  rooms:         (hostelId) => `${API_BASE}/api/rooms?hostelId=${hostelId}`,
  applications:  `${API_BASE}/api/applications`,
  myApplications:`${API_BASE}/api/applications/my`,
  stats:         `${API_BASE}/api/stats`,

  // Roommate
  matchmaker:    `${API_BASE}/api/matchmaker`,
  friendRequests:`${API_BASE}/api/friend-requests`,
  roomSwaps:     `${API_BASE}/api/room-swaps`,

  // Payments
  payments:      `${API_BASE}/api/payments`,
  myPayments:    `${API_BASE}/api/payments/my`,
  payFee:        `${API_BASE}/api/payments/pay`,

  // Mess & Notifications
  messPlans:     `${API_BASE}/api/mess/plans`,
  myMess:        `${API_BASE}/api/mess/my`,
  messSubscribe: `${API_BASE}/api/mess/subscribe`,
  messAdmin:     `${API_BASE}/api/mess/admin`,
  myNotifs:      `${API_BASE}/api/notifications/my`,
  adminNotifs:   `${API_BASE}/api/notifications/admin`,

  // Health
  health:        `${API_BASE}/api/health`,
  metrics:       `${API_BASE}/api/health/metrics`,
};

// Generic fetch helper with error handling
export async function apiFetch(url, options = {}) {
  const token = typeof localStorage !== 'undefined'
    ? (localStorage.getItem('lpu_admin_token') || localStorage.getItem('lpu_student_token'))
    : null;

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw Object.assign(new Error(err.message || 'API error'), { status: res.status, data: err });
  }

  return res.json();
}
