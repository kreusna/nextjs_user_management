/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
import createMiddleware from "next-intl/middleware";
import { withAuth } from "next-auth/middleware";
import { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const locales = ["en", "km"];
const publicPages = ["/", "/login", "/register"];

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
});

const authMiddleware = withAuth(
  // @ts-ignore
  function middleware(req) {
    return intlMiddleware(req);
  },
  {
    secret: process.env.NEXTAUTH_SECRET,
    callbacks: {
      authorized: ({ token }) => token != null,
      // authorized: ({ token, req }) => {
      //   // If there's no token, they aren't logged in at all
      //   if (!token) return false;

      //   const pathname = req.nextUrl.pathname;

      //   // Check if the current URL path is a localized admin route (e.g., /en/admin or /km/admin)
      //   const isAdminRoute = pathname.match(/^\/(en|km)?\/admin(\/.*)?$/);

      //   if (isAdminRoute) {
      //     // Only allow access if their role is strictly "ADMIN"
      //     return token.role === "ADMIN";
      //   }

      //   // For any other non-public page, just being logged in is fine
      //   return true;
      // },
    },
    jwt: {
      async decode({ secret, token }) {
        if (!token) return null;

        try {
          // Normalize the secret variable just like we do in authOptions
          const secretString = Buffer.isBuffer(secret)
            ? secret.toString("utf-8")
            : secret;
          const cryptoKey = new TextEncoder().encode(secretString as string);

          const { payload } = await jwtVerify(token, cryptoKey, {
            algorithms: ["HS256"],
          });

          return payload as any;
        } catch (error) {
          console.error("MIDDLEWARE_JWT_DECODE_FAILED", error);
          return null;
        }
      },
    },

    pages: {
      signIn: "/login",
    },
  },
);

export default async function middleware(req: NextRequest) {
  const publicPathnameRegex = RegExp(
    `^(/(${locales.join("|")}))?(${publicPages
      .flatMap((p) => (p === "/" ? ["", "/"] : p))
      .join("|")})/?$`,
    "i",
  );
  // const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  // console.log("Middleware Token Content:", token);

  const isPublicPage = publicPathnameRegex.test(req.nextUrl.pathname);

  if (isPublicPage) {
    return intlMiddleware(req);
  } else {
    return (authMiddleware as any)(req);
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
