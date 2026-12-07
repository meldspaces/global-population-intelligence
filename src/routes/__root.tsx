import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { SeriesTicker } from "@/components/gpi/series-ticker";
import { LINKEDIN_URL, SITE_NAME, SOURCE_URL } from "@/lib/gpi/site";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: SITE_NAME },
      {
        name: "description",
        content:
          "A public reading of the day's news, set against the country statistics that sit underneath it.",
      },
      { name: "theme-color", content: "#f3efe6" },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,650&family=Source+Sans+3:wght@400;500;600&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
          <SeriesTicker />
          <footer className="site-foot">
            <img src="/brand/meld-logo-metallic.png" alt="" className="brand-mark" />
            <span>A MeldSpaces Project</span>
            <a href="/privacy">Privacy</a>
            <a href={LINKEDIN_URL}>LinkedIn</a>
            <a href={SOURCE_URL}>Source on GitHub</a>
          </footer>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
