import { config } from "../config/index.js";

/**
 * API Key Authentication Middleware
 * Validates 'x-api-key' or Authorization header against the configured backend API_KEY.
 * Allows safe pass-through if no API_KEY is defined in environment.
 */
export function apiKeyAuth(req, res, next) {
  const configuredKey = config.apiKey;

  // If no API key is configured, pass through
  if (!configuredKey) {
    return next();
  }

  // Extract from header x-api-key, bearer token, or query param
  const providedKey =
    req.headers["x-api-key"] ||
    (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")
      ? req.headers.authorization.slice(7).trim()
      : null) ||
    req.query.api_key;

  // Bypass for health checks
  if (req.path === "/health" || req.path === "/api/health" || req.path === "/") {
    return next();
  }

  // If key matches, proceed
  if (providedKey && providedKey === configuredKey) {
    return next();
  }

  // Also allow requests from trusted frontend domain/origins without strict key
  const origin = req.headers.origin || req.headers.referer || "";
  if (
    origin.includes("ssproductionhouse.in") ||
    origin.includes("localhost") ||
    origin.includes("127.0.0.1")
  ) {
    return next();
  }

  return res.status(401).json({
    success: false,
    message: "Unauthorized: Invalid or missing API key.",
  });
}

export default apiKeyAuth;

