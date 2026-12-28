import fs from "node:fs";
import path from "node:path";
import registry from "@/data/blog-posts.json";
import {render} from "./blog-markdown.mjs";

export type BlogPost={slug:string;title:string;description:string;category:string;published:string;updated?:string;previousSlugs?:string[];image?:string;imageAlt?:string};
export const BLOG_TITLE="SlackQuant Research Notes";
export const BLOG_DESCRIPTION="Notes on systematic investing, portfolio construction and financial machine learning.";
export const BLOG_URL=(process.env.NEXT_PUBLIC_SITE_URL??"https://research.slackquant.com").replace(/\/$/,"");
export const blogPosts:BlogPost[]=(registry as BlogPost[]).slice().sort((a,b)=>b.published.localeCompare(a.published)||a.slug.localeCompare(b.slug));
export const blogPath=(slug:string)=>"/blog/"+slug+"/";
export const blogDate=(date:string)=>new Intl.DateTimeFormat("en",{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
// Previous slugs remain compatible; the first is the immutable original RSS permalink.
export const blogGuidPath=(p:BlogPost)=>blogPath(p.previousSlugs?.[0]??p.slug);
export function getBlogPost(slug:string){return blogPosts.find(p=>p.slug===slug||p.previousSlugs?.includes(slug))}
export function blogBody(p:BlogPost){return render(fs.readFileSync(path.join(process.cwd(),"src/content/blog",p.slug+".md"),"utf8"),p.title)}
