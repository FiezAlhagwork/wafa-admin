import { isAxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import {
  errorMessages,
  FALLBACK_ERROR_MESSAGE,
  FALLBACK_FIELD_MESSAGE,
  fieldRuleMessages,
} from "./error-messages";
import type { ErrorCode, ErrorResponse } from "./types";

/** Codes the client produces itself, when the server never answered with an error body. */
type ClientErrorCode = "NETWORK_ERROR" | "UNKNOWN_ERROR";

/**
 * Every failed request reaches hooks and components as an ApiError (the client's interceptor converts it).
 * `message` from the server is for developers only and is never shown: user-facing text comes from `code`.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode | ClientErrorCode;
  readonly details: Record<string, unknown>;

  constructor(status: number, code: ApiError["code"], details: Record<string, unknown> = {}, message: string = code) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError;

const isErrorResponse = (data: unknown): data is ErrorResponse => {
  if (typeof data !== "object" || data === null || !("error" in data)) return false;
  const { error } = data;
  return typeof error === "object" && error !== null && "code" in error;
};

export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) return error;

  if (isAxiosError(error)) {
    // No response: offline, server down, CORS (origin missing from the backend's FRONTEND_URLS)
    if (!error.response) return new ApiError(0, "NETWORK_ERROR", {}, error.message);

    const { status, data } = error.response;
    if (isErrorResponse(data)) {
      const { code, message, details } = data.error;
      return new ApiError(status, code, details ?? {}, message);
    }
    return new ApiError(status, status >= 500 ? "SERVER_ERROR" : "UNKNOWN_ERROR", {}, error.message);
  }

  return new ApiError(0, "UNKNOWN_ERROR", {}, error instanceof Error ? error.message : String(error));
}

/** The Arabic text to show for any failure. Never show `error.message`. */
export function getErrorMessage(error: unknown): string {
  const { code, details } = toApiError(error);
  const text = errorMessages[code];
  if (text === undefined) return FALLBACK_ERROR_MESSAGE;
  return typeof text === "function" ? text(details) : text;
}

/** Whether the failure is one of these codes (for example a 409 that means someone else changed the item first). */
export function isErrorCode(error: unknown, ...codes: ApiError["code"][]): boolean {
  return codes.includes(toApiError(error).code);
}

/** The failed rules of a `422 VALIDATION_FAILED` by field (`{ phone: ["taken"] }`), or `null` for any other failure. */
export function fieldErrors(error: unknown): Record<string, unknown[]> | null {
  const { code, details } = toApiError(error);
  const { fields } = details;
  if (code !== "VALIDATION_FAILED" || typeof fields !== "object" || fields === null) return null;
  return Object.fromEntries(Object.entries(fields).map(([name, rules]) => [name, Array.isArray(rules) ? rules : []]));
}

/** Whether a 422 names this field, or this field with this rule (`hasFieldError(error, "phone", "taken")`). */
export function hasFieldError(error: unknown, field: string, rule?: string): boolean {
  const rules = fieldErrors(error)?.[field];
  return rules !== undefined && (rule === undefined || rules.includes(rule));
}

/** The Arabic text of a field's first failed rule. */
export function fieldRuleMessage(rules: unknown[]): string {
  const [rule] = rules;
  return (typeof rule === "string" && fieldRuleMessages[rule]) || FALLBACK_FIELD_MESSAGE;
}

/**
 * Maps a `422 VALIDATION_FAILED` onto the form: each field gets the Arabic text of its first failed rule.
 * Returns whether it applied anything; when false, show `getErrorMessage(error)` as a toast instead.
 */
export function applyFieldErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): boolean {
  const fields = fieldErrors(error);
  if (!fields) return false;

  let applied = false;
  for (const [name, rules] of Object.entries(fields)) {
    // The server names the field; we can't prove at compile time that it is one of this form's paths.
    setError(name as Path<T>, { type: "server", message: fieldRuleMessage(rules) });
    applied = true;
  }
  return applied;
}
