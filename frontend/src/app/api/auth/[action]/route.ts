import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE } from "@/features/auth/auth.constants";
import { loginSchema, registerSchema } from "@/features/auth/auth.schema";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ action: string }> },
) {
  const { action } = await context.params;

  if (action !== "login" && action !== "register") {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  // These browser login endpoints accept requests from this app only.
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Invalid request origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = (action === "register" ? registerSchema : loginSchema).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  }

  const apiUrl = (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api/v1"
  ).replace(/\/$/, "");

  try {
    const upstream = await fetch(`${apiUrl}/auth/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const result = await upstream.json();

    if (!upstream.ok) {
      return NextResponse.json(
        { success: false, message: result.message || "Authentication failed" },
        { status: upstream.status, headers: { "Cache-Control": "no-store" } },
      );
    }

    const token = result.data?.accessToken;
    if (typeof token !== "string" || !result.data?.user) {
      throw new Error("Invalid authentication response");
    }

    // The token comes directly from our backend. Read its expiry solely
    // to align the cookie lifetime; token verification stays in Express.
    const payload = JSON.parse(Buffer.from(token.split(".")[1] || "", "base64url").toString());
    if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) {
      throw new Error("Invalid token expiry");
    }

    const response = NextResponse.json(result, {
      status: upstream.status,
      headers: { "Cache-Control": "no-store" },
    });
    response.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(payload.exp * 1000),
    });
    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "We couldn't reach the authentication service. Please try again shortly." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
