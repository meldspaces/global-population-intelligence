import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { previewPathRewrite } from "@/lib/preview-path-prefix";
import { compareList, publicSeries } from "../scripts/page-url.mjs";
import { routeTree } from "./routeTree.gen";

function parseSearch(searchStr: string): Record<string, string> {
  const params = new URLSearchParams(searchStr);
  const search: Record<string, string> = {};
  for (const [key, value] of params) search[key] = value;
  return search;
}

function stringifySearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value == null || value === "") continue;
    if (key === "compare") params.set(key, compareList(String(value)).map((code) => publicSeries(code)).join(","));
    else if (key === "series") params.set(key, publicSeries(String(value)));
    else params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function getRouter() {
  return createRouter({
    routeTree,
    rewrite: previewPathRewrite(),
    defaultErrorComponent: AppErrorComponent,
    scrollRestoration: false,
    parseSearch,
    stringifySearch,
  });
}
