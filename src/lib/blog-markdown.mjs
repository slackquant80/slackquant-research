// Limited escaped Markdown dialect; no raw HTML or executable embeds.
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

function asset(s){if(!/^\/(?:assets|research|resources)\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|svg|webp)$/i.test(s)||s.slice(1).split("/").some(x=>!x||x===".."||x==="."))throw Error("Invalid figure asset: "+s);return s}

function link(s){if(!/^(\/(?!\/)|https:\/\/[A-Za-z0-9.-]+(?:\/|$))/.test(s)||/[\s\\<>"']/.test(s))throw Error("Invalid link: "+s);return s.startsWith("https://research.slackquant.com/")?s.slice("https://research.slackquant.com".length):s}

function inline(s){let out="",pos=0;for(const m of s.matchAll(/\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g)){out+=esc(s.slice(pos,m.index));if(m[1]){const h=link(m[2]);out+='<a href="'+esc(h)+'"'+(h.startsWith("https://")?' class="ext" target="_blank" rel="noopener noreferrer"':'')+'>'+esc(m[1])+'</a>'}else if(m[3])out+='<strong>'+esc(m[3])+'</strong>';else out+='<em>'+esc(m[4])+'</em>';pos=m.index+m[0].length}return out+esc(s.slice(pos))}

function render(markdown,title){
 const blocks=markdown.replace(/\r\n/g,"\n").trim().split(/\n\s*\n/);if(blocks.shift()!=="# "+title)throw Error("Title mismatch");let html="";const images=[];
 for(let i=0;i<blocks.length;i++){const b=blocks[i];
 if(b.startsWith("![")){const m=b.match(/^!\[([^\]\n]+)\]\(([^)\s]+)\)$/);if(!m)throw Error("Malformed figure");const a=asset(m[2]),c=blocks[++i];if(!c||!c.startsWith("*")||!c.endsWith("*"))throw Error("Missing caption");images.push(a);const l=' data-sq-fullsize-asset="true" href="'+esc(a)+'" target="_blank" rel="noopener noreferrer"';html+='<figure><a'+l+'><img src="'+esc(a)+'" alt="'+esc(m[1])+'" loading="eager" decoding="async"></a><figcaption>'+inline(c.slice(1,-1))+' <a class="ext"'+l+'>Full-size chart</a></figcaption></figure>'}
 else if(/^#{2,3} /.test(b)){const n=b.startsWith("### ")?3:2;html+="<h"+n+">"+inline(b.slice(n+1))+"</h"+n+">"}
 else if(b.startsWith("|")){const ls=b.split("\n");if(ls.length<3||!/^(\|\s*:?-+:?\s*)+\|$/.test(ls[1]))throw Error("Malformed table");const rows=ls.filter((_,i)=>i!==1).map(l=>{if(!l.startsWith("|")||!l.endsWith("|"))throw Error("Malformed row");return l.split("|").slice(1,-1).map(x=>x.trim())});if(rows.some(r=>r.length!==rows[0].length))throw Error("Ragged table");html+='<div class="blog-table" role="region" aria-label="Article data table" tabindex="0"><table><thead><tr>'+rows[0].map(x=>'<th scope="col">'+inline(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.slice(1).map(r=>"<tr>"+r.map((x,j)=>j===0?'<th scope="row">'+inline(x)+'</th>':'<td>'+inline(x)+'</td>').join("")+"</tr>").join("")+"</tbody></table></div>"}
 else if(b.startsWith("Source: "))html+='<aside class="blog-sources"><h2>Related research</h2><p>'+inline(b.slice(8).replace(/\n/g," "))+'</p></aside>';
 else if(b.split("\n").every(l=>/^- /.test(l)))html+="<ul>"+b.split("\n").map(l=>"<li>"+inline(l.slice(2))+"</li>").join("")+"</ul>";
 else{if(/^(#|!|>|\x60|<)/.test(b))throw Error("Unsupported block");html+="<p>"+inline(b.replace(/\n/g," "))+"</p>"}
 }if(!html)throw Error("Empty article");return {html,images};
}
export {esc,asset,render};
