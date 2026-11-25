import { NextRequest, NextResponse } from "next/server"

// .NET may serialize ClaimTypes.Role using its full URI claim name, while the
// Java backend uses the short "role" claim. Accept both token formats.
const ROLE_CLAIMS = [
  "role",
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
]

// Optimistic-only check: decodes the access_token payload without verifying
// its signature — the signing secret lives on the backend, not here. This is
// a fast UX guard (skip rendering a page the user can't use, before any data
// fetching happens), not a security boundary. The backend still enforces the
// real authorization on every request via [Authorize(Roles = "...")].
function decodeRole(token: string): string | null {
  try {
    const payload = token.split(".")[1]
    const json = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"))
    const role = ROLE_CLAIMS.map((claim) => json[claim]).find(
      (value) => typeof value === "string" && value.length > 0,
    )
    return typeof role === "string" ? role.toUpperCase() : null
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
