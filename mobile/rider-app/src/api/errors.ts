import type { AxiosError } from "axios";

/** Matches backend/app/core/exceptions.py's single error envelope exactly. */
interface BackendErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

const FALLBACK_MESSAGES: Record<number, string> = {
  401: "Your session has expired. Please log in again.",
  403: "You don't have permission to do that.",
  404: "That couldn't be found.",
  422: "Please check the information you entered.",
  429: "Too many requests — please wait a moment and try again.",
  500: "Something went wrong on our end. Please try again.",
};

/**
 * Normalized error thrown by the API client for every failed request.
 * Screens should only ever show `.message` — never a raw Axios/network
 * error or backend stack trace.
 */
export class ApiError extends Error {
  readonly status: number | null;
  readonly code: string;
  readonly details: unknown;

  constructor(message: string, status: number | null, code: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static fromAxiosError(error: AxiosError): ApiError {
    if (!error.response) {
      // No response at all — network failure, timeout, offline, etc.
      return new ApiError(
        "Unable to reach the server. Check your connection and try again.",
        null,
        "network_error",
      );
    }

    const status = error.response.status;
    const body = error.response.data as Partial<BackendErrorBody> | undefined;
    const backendMessage = body?.error?.message;
    const backendCode = body?.error?.code ?? "unknown_error";
    const details = body?.error?.details;

    const message = backendMessage || FALLBACK_MESSAGES[status] || "Something went wrong. Please try again.";
    return new ApiError(message, status, backendCode, details);
  }
}
