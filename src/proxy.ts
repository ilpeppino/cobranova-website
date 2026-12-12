import { NextRequest, NextResponse } from "next/server";
import { languageCookie } from "@/config/preferences";
import { isLocale, localizedPath } from "@/i18n/routes";

export function proxy(request: NextRequest) {
  const language = request.cookies.get(languageCookie)?.value;

  if (isLocale(language)) {
    const destination = request.nextUrl.clone();
    destination.pathname = localizedPath(language);
    const response = NextResponse.redirect(destination);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  return NextResponse.next();
}

export const config = { matcher: "/" };
