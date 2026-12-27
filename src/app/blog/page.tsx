import type {Metadata} from "next";
import {BLOG_TITLE,BLOG_DESCRIPTION,blogPosts} from "@/lib/blog";
import {BlogList} from "@/components/BlogList";
import "./blog.css";
export const metadata:Metadata={title:BLOG_TITLE,description:BLOG_DESCRIPTION,alternates:{canonical:"/blog/",types:{"application/rss+xml":"/blog/feed.xml"}},openGraph:{title:BLOG_TITLE,description:BLOG_DESCRIPTION,url:"/blog/",type:"website"},...(blogPosts.length?{}:{robots:{index:false,follow:false}})};
export default function BlogIndex(){return <main className="blog-index shell"><div className="eyebrow">Blog</div><h1>{BLOG_TITLE}</h1><p className="blog-intro">{BLOG_DESCRIPTION}</p><div className="blog-list-head"><h2>Articles</h2><a href="/blog/feed.xml" type="application/rss+xml">RSS</a></div><BlogList posts={blogPosts}/></main>}
