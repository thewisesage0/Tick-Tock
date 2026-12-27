import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportError } from "../lib/error-reporting";
import { CartProvider } from "../lib/cart";
import { LIGHT_SCRIPT } from "../lib/light";
import { CITY_SCRIPT } from "../lib/local-time";
import jost from "@fontsource-variable/jost/files/jost-latin-wght-normal.woff2?url";
import hanken from "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2?url";
import { Bag } from "../components/Bag";

const SITE = "https://tick-tock-peach.vercel.app";

function NotFoundComponent() {
  return (
    <main className="checkout">
      <div className="empty tall">
        <h1>We looked. That page isn’t here.</h1>
        <Link to="/" className="button">
          Back to the watch
        </Link>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="checkout">
      <div className="empty tall">
        <h1>This page stopped.</h1>
        <p>Something went wrong on our side. Winding it again usually helps.</p>
        <div className="row">
          <button
            type="button"
            className="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <a href="/" className="button quiet">
            Go home
          </a>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Tick Tock | Watches running on your time" },
      {
        name: "description",
        content:
          "Three mechanical watches you can take apart, heat until the steel turns blue, and see in the dark. A concept store by Ascendify.",
      },
      { property: "og:site_name", content: "Tick Tock" },
      { property: "og:title", content: "Tick Tock: watches running on your time" },
      {
        property: "og:description",
        content: "Take one apart, heat the steel until it turns blue, then turn the lights off.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: `${SITE}/link-preview.jpg` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      ...[jost, hanken].map((href) => ({
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href,
        crossOrigin: "anonymous" as const,
      })),
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/icon.png", type: "image/png" },
    ],
    scripts: [{ children: LIGHT_SCRIPT }, { children: CITY_SCRIPT }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    // The head scripts set data-light and data-city before React starts, so the attributes may differ.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <Bag />
      </CartProvider>
    </QueryClientProvider>
  );
}
