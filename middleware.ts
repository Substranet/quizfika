import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decideSiteGate, siteGateDeniedResponse } from "@/lib/site-gate";

export function middleware(request: NextRequest) {
  const decision = decideSiteGate({
    pathname: request.nextUrl.pathname,
    authorization: request.headers.get("authorization"),
    sitePassword: process.env.SITE_PASSWORD,
    siteUser: process.env.SITE_USER,
  });

  if (decision.action === "deny") return siteGateDeniedResponse();
  if (!decision.noindex) return NextResponse.next();

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

// Pages, API routes, and static assets. /api/cron/* keeps its own CRON_SECRET check.
export const config = {
  matcher: ["/((?!api/cron/).*)"],
};
