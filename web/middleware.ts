import { NextRequest, NextResponse } from "next/server";

const blockedPrefixes = [
  "/.env",
  "/.git",
  "/.svn",
  "/.hg",
  "/.bzr",
  "/.vercel",
  "/.vscode",
  "/.github",
  "/.htaccess",
  "/.htpasswd",
  "/.ds_store",
  "/.dockerignore",
  "/.gitleaksignore",
  "/.neon",
];

const blockedExact = new Set([
  "/package.json",
  "/package-lock.json",
  "/tsconfig.json",
  "/next.config.ts",
  "/next.config.js",
  "/next.config.mjs",
  "/go.mod",
  "/go.sum",
  "/dockerfile",
  "/docker-compose.yml",
  "/render.yaml",
  "/makefile",
  "/wp-admin",
  "/wp-login.php",
  "/phpinfo",
  "/phpinfo.php",
  "/xmlrpc.php",
]);

function isSensitiveProbe(pathname: string): boolean {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  const lower = decoded.toLowerCase();
  if (blockedExact.has(lower)) return true;
  if (blockedPrefixes.some((prefix) => lower === prefix || lower.startsWith(`${prefix}/`) || lower.startsWith(`${prefix}.`))) {
    return true;
  }
  if (/(^|\/)\.(env|git|svn|hg|htaccess|htpasswd|ds_store)/i.test(lower)) {
    return true;
  }
  return false;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isSensitiveProbe(pathname)) {
    return new NextResponse("404 — Recurso não encontrado.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  // Block unauthenticated direct access to /admin (except /admin/login) before rendering anything
  if (pathname === "/admin" || (pathname.startsWith("/admin/") && pathname !== "/admin/login")) {
    const access = req.cookies.get("gt_access")?.value;
    if (!access) {
      const notFoundUrl = req.nextUrl.clone();
      notFoundUrl.pathname = "/nao-encontrado";
      return NextResponse.rewrite(notFoundUrl, {
        status: 404,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
