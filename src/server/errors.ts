import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const bad = (m: string, d?: unknown) => new ApiError(400, "BAD_REQUEST", m, d);
export const unauthorized = (m = "Sign in required") => new ApiError(401, "UNAUTHORIZED", m);
export const forbidden = (m = "Not allowed") => new ApiError(403, "FORBIDDEN", m);
export const notFound = (m = "Not found") => new ApiError(404, "NOT_FOUND", m);
export const conflict = (code: string, m: string, d?: unknown) => new ApiError(409, code, m, d);
export const unprocessable = (code: string, m: string, d?: unknown) => new ApiError(422, code, m, d);

/** Every route is wrapped so errors share one envelope: { error: { code, message, details? } } */
export function route<A extends unknown[]>(fn: (...args: A) => Promise<Response | object>) {
  return async (...args: A): Promise<Response> => {
    try {
      const out = await fn(...args);
      return out instanceof Response ? out : NextResponse.json(out);
    } catch (e) {
      if (e instanceof ApiError) {
        return NextResponse.json(
          { error: { code: e.code, message: e.message, details: e.details } },
          { status: e.status },
        );
      }
      if (e instanceof ZodError) {
        return NextResponse.json(
          {
            error: {
              code: "VALIDATION_ERROR",
              message: "Some fields are invalid",
              details: e.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
            },
          },
          { status: 400 },
        );
      }
      console.error(e);
      return NextResponse.json(
        { error: { code: "INTERNAL", message: "Something went wrong" } },
        { status: 500 },
      );
    }
  };
}

export async function parseJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw bad("Request body must be valid JSON");
  }
  return schema.parse(body);
}
