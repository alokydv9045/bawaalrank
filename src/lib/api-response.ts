import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  meta: Record<string, unknown> | null;
}

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code: string = "INTERNAL_ERROR"
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid request payload") {
    super(400, message, "VALIDATION_ERROR");
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Access denied") {
    super(403, message, "FORBIDDEN");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(404, message, "NOT_FOUND");
  }
}

export class ConflictError extends AppError {
  constructor(message = "Duplicate or conflicting resource") {
    super(409, message, "CONFLICT");
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Too many requests. Please slow down.") {
    super(429, message, "RATE_LIMITED");
  }
}

export function apiSuccess<T>(
  data: T,
  message = "OK",
  meta: Record<string, unknown> | null = null,
  status = 200
) {
  return NextResponse.json<ApiEnvelope<T>>(
    { success: true, message, data, meta },
    { status }
  );
}

export function apiError(err: unknown) {
  if (
    typeof err === "object" &&
    err !== null &&
    "digest" in err &&
    (err as { digest?: string }).digest === "NEXT_PRERENDER_INTERRUPTED"
  ) {
    throw err;
  }

  if (err instanceof AppError) {
    return NextResponse.json<ApiEnvelope<null>>(
      { success: false, message: err.message, data: null, meta: { code: err.code } },
      { status: err.statusCode }
    );
  }

  if (err instanceof ZodError) {
    return NextResponse.json<ApiEnvelope<null>>(
      {
        success: false,
        message: "Validation failed",
        data: null,
        meta: { code: "VALIDATION_ERROR", issues: err.flatten().fieldErrors },
      },
      { status: 400 }
    );
  }

  console.error("[BawaalRank API Error]", err);
  return NextResponse.json<ApiEnvelope<null>>(
    {
      success: false,
      message: "An unexpected error occurred",
      data: null,
      meta: { code: "INTERNAL_ERROR" },
    },
    { status: 500 }
  );
}
