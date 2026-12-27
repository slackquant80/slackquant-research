import Link from "next/link";
import {blogDate,blogPath,type BlogPost} from "@/lib/blog";
export function BlogList({posts}:{posts:BlogPost[]}){return <div className="blog-list">{posts.map(p=><article key={p.slug} className="blog-list-row"><div><div className="blog-meta">{p.category} · <time dateTime={p.published}>{blogDate(p.published)}</time></div><h2><Link href={blogPath(p.slug)}>{p.title}</Link></h2><p>{p.description}</p></div><Link href={blogPath(p.slug)} aria-label={p.title}><img src={p.image} alt="" loading="lazy"/></Link></article>)}</div>}
