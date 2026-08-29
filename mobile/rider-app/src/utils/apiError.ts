import { ApiError } from "@/api/errors";

/** Screens/hooks should only ever show this — never a raw Axios/network error or backend stack trace. */
export function getErrorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
}
