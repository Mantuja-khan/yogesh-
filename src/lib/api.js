/**
 * SS Production House - Centralized API Service
 * Primary Domain: ssproductionhouse.in
 *
 * Connects frontend and backend seamlessly with automatic environment detection,
 * API key authorization header, and production fallback to https://ssproductionhouse.in
 */

// Production Domain
export const DOMAIN_NAME = "ssproductionhouse.in";

/**
 * Resolves the active Backend API base URL
 */
export function getApiBaseUrl() {
  // 1. Explicitly configured backend URL
  if (import.meta.env.VITE_BACKEND_URL) {
    return import.meta.env.VITE_BACKEND_URL.replace(/\/+$/, "");
  }

  // 2. Browser runtime environment detection
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;

    // Running on official production domain
    if (hostname.includes("ssproductionhouse.in")) {
      return `https://${DOMAIN_NAME}`;
    }

    // Running in local dev
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return "http://localhost:5006";
    }

    // Fallback to current origin (same-origin API proxy / hosting)
    if (window.location.origin && !window.location.origin.startsWith("null")) {
      return window.location.origin;
    }
  }

  return `https://${DOMAIN_NAME}`;
}

export const API_BASE_URL = getApiBaseUrl();

export const API_KEY =
  import.meta.env.VITE_API_KEY || "ssprod_live_key_9812431600";

/**
 * Common request wrapper injecting Content-Type and x-api-key authorization
 */
export async function apiRequest(endpoint, options = {}) {
  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = endpoint.startsWith("http://") || endpoint.startsWith("https://")
    ? endpoint
    : `${baseUrl}${cleanEndpoint}`;

  const headers = {
    "Content-Type": "application/json",
    ...(API_KEY ? { "x-api-key": API_KEY } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  return response;
}

/**
 * Submit Contact Form Inquiry
 * Endpoint: /api/contact (POST)
 */
export async function submitContactInquiry(payload) {
  return apiRequest("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Submit Newsletter Subscription
 * Endpoint: /api/newsletter (POST)
 */
export async function submitNewsletterSubscription(email) {
  return apiRequest("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

/**
 * Check Backend Health Status
 * Endpoint: /api/health (GET)
 */
export async function checkApiHealth() {
  try {
    const res = await apiRequest("/api/health", { method: "GET" });
    return res.ok ? await res.json() : null;
  } catch (error) {
    console.warn("[API] Health check failed:", error);
    return null;
  }
}

