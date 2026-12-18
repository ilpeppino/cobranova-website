import { NextRequest, NextResponse } from "next/server";
import { languageCookie } from "@/config/preferences";
import { isLocale, localizedPath } from "@/i18n/routes";
import { membersOnly } from "@/members/deployment";
import { membersLoginPath } from "@/members/routes";

function privateResponse(response: NextResponse) {
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export function proxy(request: NextRequest) {
  const language = request.cookies.get(languageCookie)?.value;
  const pathname = request.nextUrl.pathname;
  if (membersOnly()) {
    if (pathname.startsWith("/_next/static/") || pathname === "/images/brand/cobranova-logo.svg") {
      return NextResponse.next();
    }
    const [, locale, section] = pathname.split("/");
    if (isLocale(locale) && section === "members") return privateResponse(NextResponse.next());
    if (pathname === "/" || (isLocale(locale) && !section)) {
      const destination = request.nextUrl.clone();
      destination.pathname = membersLoginPath(isLocale(locale) ? locale : isLocale(language) ? language : "nl");
      destination.search = "";
      return privateResponse(NextResponse.redirect(destination, 303));
    }
    return privateResponse(new NextResponse(null, { status: 404 }));
  }

  if (pathname === "/" && isLocale(language)) {
    const destination = request.nextUrl.clone();
    destination.pathname = localizedPath(language);
    const response = NextResponse.redirect(destination);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  return NextResponse.next();
}

export const config = { matcher: "/:path*" };
