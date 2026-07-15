import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// jose is used here (instead of jsonwebtoken) because Next.js Edge Middleware
// runs in the Edge runtime, which does not support Node's crypto module.
const ACCESS_SECRET = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET);

const ROLE_PREFIXES: Record<string, string[]> = {
  "/admin": ["super_admin"],
  "/manager": ["super_admin", "auction_manager"],
  "/team": ["super_admin", "team_owner"],
};

const PUBLIC_PATHS = ["/", "/login", "/live", "/register", "/api"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/")) &&
      !Object.keys(ROLE_PREFIXES).some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const matchedPrefix = Object.keys(ROLE_PREFIXES).find((p) => pathname.startsWith(p));
  if (!matchedPrefix) return NextResponse.next();

  const token = req.cookies.get("gpl_access_token")?.value;
  if (!token) {
    return NextResponse.redirect(new URL(`/login?next=${pathname}`, req.url));
  }

  try {
    const { payload } = await jwtVerify(token, ACCESS_SECRET);
    const role = payload.role as string;
    const allowed = ROLE_PREFIXES[matchedPrefix];

    if (!allowed.includes(role)) {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL(`/login?next=${pathname}`, req.url));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/manager/:path*", "/team/:path*"],
};
