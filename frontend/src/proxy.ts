import { NextRequest, NextResponse } from "next/server"

// The backend (JwtService.generateAccessToken) issues a plain "role" claim, uppercase
// (ADMIN/HR/CANDIDATE — the enum name), matching Spring Security's ROLE_* convention. This
// is NOT the same casing as the "role" field in API response bodies (UserRole.getLabel()
// produces "Admin"/"HR"/"Candidate" there) — the JWT and the REST DTOs deliberately differ.
const ROLE_CLAIM = "role"

// Optimistic-only check: decodes the access_token payload without verifying
// its signature — the signing secret lives on the backend, not here. This is
// a fast UX guard (skip rendering a page the user can't use, before any data
// fetching happens), not a security boundary. The backend still enforces the
// real authorization on every request via [Authorize(Roles = "...")].
function decodeRole(token: string): string | null {
  try {
    const payload = token.split(".")[1]
    const json = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"))
    return json[ROLE_CLAIM] ?? null
  } catch {
    return null
  }
}

const ADMIN_PREFIX = "/admin"
const HR_PREFIX = "/hr"
// Any authenticated user (role doesn't matter) — exact path or a subpath of it.
const AUTHENTICATED_ROUTES = ["/tai-khoan-cua-toi", "/chat"]

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  const isAdminRoute = pathname.startsWith(ADMIN_PREFIX)
  const isHrRoute = pathname.startsWith(HR_PREFIX)
  const isAuthenticatedRoute = AUTHENTICATED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  )

  if (!isAdminRoute && !isHrRoute && !isAuthenticatedRoute) {
    return NextResponse.next()
  }

  const token = req.cookies.get("access_token")?.value
  if (!token) {
    return NextResponse.redirect(new URL("/", req.url))
  }

  if (isAdminRoute && decodeRole(token) !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url))
  }

  if (isHrRoute && decodeRole(token) !== "HR") {
    return NextResponse.redirect(new URL("/", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/hr/:path*", "/tai-khoan-cua-toi/:path*", "/chat/:path*"],
}
