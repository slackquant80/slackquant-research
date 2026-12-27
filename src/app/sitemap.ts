import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import { researchItems } from "@/data/research";
import { canonicalStrategyRoute, getFirstPartyDashboardPaths, systemItems } from "@/data/systems";
import { quantumLabs } from "@/data/quantum";
import { researchDateKey } from "@/lib/researchPresentation";
import {blogPosts,blogPath} from "@/lib/blog";

export const dynamic = "force-static";

const DEFAULT_SITE_URL = "https://research.slackquant.com";

function collectMethodArticleRoutes() {
  const methodsRoot = path.join(process.cwd(), "public", "methods");
  if (!fs.existsSync(methodsRoot)) return [] as string[];

  const routes: string[] = [];
  const visit = (directory: string) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(fullPath);
      } else if (entry.isFile() && entry.name === "article.html") {
        const relative = path.relative(methodsRoot, fullPath).split(path.sep).join("/");
        routes.push(`/methods/${relative}`);
      }
    }
  };

  visit(methodsRoot);
  return routes.sort();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(/\/$/, "");
  const routes = [
    "",
    "/about/",
    "/research/",
    "/blog/",
    ...blogPosts.map(p=>blogPath(p.slug)),
    "/systems/",
    ...getFirstPartyDashboardPaths(),
    "/methods/",
    "/quantum/",
    ...quantumLabs.map((lab) => "/quantum/" + lab.slug + "/"),
    ...researchItems.map((item) => `/research/${item.slug}/`),
    ...systemItems.map((item) => `/systems/${item.slug}/`),
    ...collectMethodArticleRoutes(),
  ];

  // Use the explicitly dated, substantive paper revision already published
  // on the research page. Month-only labels are not precise dates.
  // Do not stamp a daily deployment date onto unchanged editorial pages.
  const datedResearch = new Map<string, string>();
  for (const item of researchItems) {
    if (!/^Revised \d{1,2} [A-Za-z]+ \d{4}$/.test(item.dateLabel)) continue;
    const date = researchDateKey(item.dateLabel);
    datedResearch.set(canonicalStrategyRoute(`/research/${item.slug}/`), date);
  }

  for(const p of blogPosts)datedResearch.set(blogPath(p.slug),p.updated??p.published);
  return [...new Set(routes.map(canonicalStrategyRoute))].map((route) => {
    const lastModified = datedResearch.get(route);
    return {
      url: `${siteUrl}${route}`,
      ...(lastModified ? { lastModified } : {}),
    };
  });
}
