import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "./features/auth/auth.constants";

export function proxy(request: NextRequest) {
  // Optimistic navigation check only. The Express API verifies the JWT
  // and authorizes every protected data request independently.
  const token = request.cookies.get(AUTH_COOKIE)?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "next",
      request.nextUrl.pathname + request.nextUrl.search,
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
