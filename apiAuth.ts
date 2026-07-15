import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken, AccessTokenPayload } from "@/lib/jwt";
import { ACCESS_COOKIE } from "@/lib/authCookies";
import type { UserRole } from "@/models/User";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

/**
 * Extracts and verifies the current user from the access-token cookie.
 * Throws ApiError(401) if missing/invalid.
 */
export function requireUser(req: NextRequest): AccessTokenPayload {
  const token = req.cookies.get(ACCESS_COOKIE)?.value;
  if (!token) throw new ApiError("Not authenticated", 401);

  try {
    return verifyAccessToken(token);
  } catch {
    throw new ApiError("Session expired, please log in again", 401);
  }
}

/**
 * Ensures the current user has one of the allowed roles.
 * Usage: const user = requireRole(req, ["super_admin", "auction_manager"]);
 */
export function requireRole(
  req: NextRequest,
  allowed: UserRole[]
): AccessTokenPayload {
  const user = requireUser(req);
  if (!allowed.includes(user.role)) {
    throw new ApiError("You do not have permission to perform this action", 403);
  }
  return user;
}

/** Wraps a route handler and converts ApiError into a JSON response. */
export function withApiError(
  handler: (req: NextRequest, ctx: any) => Promise<NextResponse>
) {
  return async (req: NextRequest, ctx: any) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json({ success: false, message: err.message }, { status: err.status });
      }
      console.error(err);
      return NextResponse.json(
        { success: false, message: "Internal server error" },
        { status: 500 }
      );
    }
  };
}
