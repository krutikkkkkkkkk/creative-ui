import type { NextConfig } from "next";

/*
 * Next 15 drops a client component from the client reference manifest when webpack merges it
 * into a concatenated module that happens to get module id 0 (flight-manifest-plugin checks
 * `if (concatenatedModId)`; Next 16 checks `!== null`). The page then fails to prerender with
 * "Could not find the module ... in the React Client Manifest", which broke every production
 * build once the billow-gallery demo landed on id 0. This moves any client module off id 0.
 * Safe to delete after upgrading to Next 16.
 */
type ModuleId = string | number | null;
type IdCompilation = {
  chunkGraph: { getModuleId(m: unknown): ModuleId; setModuleId(m: unknown, id: number): void };
  hooks: { moduleIds: { tap(opts: { name: string; stage: number }, fn: (modules: Iterable<unknown>) => void): void } };
};
class NoZeroModuleIdPlugin {
  apply(compiler: { hooks: { compilation: { tap(name: string, fn: (c: IdCompilation) => void): void } } }) {
    compiler.hooks.compilation.tap("NoZeroModuleIdPlugin", (compilation) => {
      // A late stage, so this runs after webpack has assigned its deterministic ids.
      compilation.hooks.moduleIds.tap({ name: "NoZeroModuleIdPlugin", stage: 1000 }, (modules) => {
        const { chunkGraph } = compilation;
        const used = new Set<string>();
        for (const m of modules) used.add(String(chunkGraph.getModuleId(m)));
        for (const m of modules) {
          if (String(chunkGraph.getModuleId(m)) !== "0") continue;
          let id = 1_000_000;
          while (used.has(String(id))) id++;
          used.add(String(id));
          chunkGraph.setModuleId(m, id);
        }
      });
    });
  }
}

const nextConfig: NextConfig = {
  // Barrel packages: without this, `import { Slot } from "radix-ui"` in the button bundles every
  // Radix primitive (Dialog, Tooltip...) into each page that renders a button.
  experimental: {
    optimizePackageImports: ["radix-ui", "@hugeicons/core-free-icons"],
  },
  // Pages show registry source read from disk by a computed path (readItemFile), which file
  // tracing cannot follow. They regenerate hourly on the server, so without this the files are
  // missing there and the source views and the home tear card drop out an hour after each deploy.
  outputFileTracingIncludes: {
    "/*": ["./registry/**/*"],
  },
  webpack(config, { isServer }) {
    if (!isServer) config.plugins.push(new NoZeroModuleIdPlugin());
    return config;
  },
  // Item pages moved from /items/* to /docs/*; keep old links working.
  async redirects() {
    return [{ source: "/items/:name", destination: "/docs/:name", permanent: true }];
  },
  // Let other tools (v0, registry viewers) fetch registry JSON cross-origin.
  async headers() {
    return [
      // Hardening that costs nothing here: no page is framed, checkout is a redirect, not a popup.
      // A script CSP would need per-request nonces, which would make every static page dynamic.
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/r/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
        ],
      },
    ];
  },
};

export default nextConfig;
