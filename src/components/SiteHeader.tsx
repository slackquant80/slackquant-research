"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { site } from "@/data/site";
import { methodsRootHref } from "@/lib/methodsHref";

function routePath(pathname: string) {
  return pathname.replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
}

function scrollCurrentPageToTop(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const destination = new URL(event.currentTarget.href);
  const current = new URL(window.location.href);
  if (destination.origin !== current.origin || routePath(destination.pathname) !== routePath(current.pathname) || destination.search !== current.search || destination.hash) return;
  event.preventDefault();
  if (current.hash) window.history.replaceState(window.history.state, "", current.pathname + current.search);
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell nav">
        <Link className="brand" href="/" onClick={scrollCurrentPageToTop}>
          {site.name}
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/research/" onClick={scrollCurrentPageToTop}>Research</Link>
          <Link href="/blog/" onClick={scrollCurrentPageToTop}>Blog</Link>
          <Link href="/systems/" onClick={scrollCurrentPageToTop}>Systems</Link>
          <a href={methodsRootHref} onClick={scrollCurrentPageToTop}>Methods</a>
          <Link href="/quantum/" onClick={scrollCurrentPageToTop}>Quantum Lab</Link>
          <Link href="/about/" onClick={scrollCurrentPageToTop}>About</Link>
          <a className="ext" href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}

