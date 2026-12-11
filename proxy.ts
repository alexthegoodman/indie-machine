import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { recordServerHit, shouldSkipServerHit } from "@/lib/analytics/server-hits";

export function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!shouldSkipServerHit(request.nextUrl.pathname, request.method, request.headers)) {
    event.waitUntil(
      recordServerHit(request.nextUrl.pathname, request.headers).catch((err) => {
        if (process.env.NODE_ENV !== "production") console.error("[proxy server-hits]", err);
      }),
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|insights|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|mjs|map|woff2?|ttf|eot|json|xml|txt|webmanifest|mp4|webm|mp3|wav|glb|gltf|wasm)$).*)",
  ],
};
