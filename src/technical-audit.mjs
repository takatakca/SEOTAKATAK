// Offline, caller-supplied observations; no network or indexing claims.
export function auditPage(input) {
 if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('invalid observations');
 const {url,status,title,description,canonical,robots,h1Count,imagesWithoutAlt,viewport}=input;
 const parse=value=>{if(typeof value!=='string'||value.length>2048)throw new TypeError('invalid URL');const u=new URL(value);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw new TypeError('invalid URL');return u;};
 const page=parse(url);
 if(!Number.isInteger(status)||status<100||status>599)throw new TypeError('invalid status');
 for(const value of [title,description,canonical,robots])if(typeof value!=='string'||value.length>4096)throw new TypeError('invalid text');
 for(const value of [h1Count,imagesWithoutAlt])if(!Number.isSafeInteger(value)||value<0)throw new TypeError('invalid count');
 if(typeof viewport!=='boolean')throw new TypeError('invalid viewport');
 const findings=[];
 const add=(id,severity,message)=>findings.push({id,severity,message});
 if(page.protocol!=='https:')add('https','warning','Use HTTPS.');
 if(status!==200)add('http_status','error','Observed status is not 200.');
 if(!title.trim())add('title_missing','error','Add a descriptive title.');
 else if(title.trim().length>60)add('title_length','info','Review title length; display width varies.');
 if(!description.trim())add('description_missing','warning','Add a descriptive meta description.');
 else if(description.trim().length>160)add('description_length','info','Review description length; snippets vary.');
 if(!canonical.trim())add('canonical_missing','info','Review whether a canonical URL is needed.');
 else {try{const c=parse(new URL(canonical,page).href);if(c.origin!==page.origin)add('canonical_external','info','Review cross-origin canonical intent.');}catch{add('canonical_invalid','warning','Review malformed canonical URL.');}}
 if(/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(robots))add('noindex','warning','Observed robots directive requests no indexing; verify intent.');
 if(h1Count===0)add('h1_missing','warning','Review primary heading.');
 if(h1Count>1)add('h1_multiple','info','Review heading structure; multiple H1 elements are not automatically an SEO error.');
 if(imagesWithoutAlt>0)add('image_alt','warning','Review images missing alt attributes; decorative images may use empty alt.');
 if(!viewport)add('viewport_missing','warning','Review mobile viewport configuration.');
 return {version:1,source:'caller_supplied_observations',coverage:'single_page_offline',findings};
}

export function auditOwnedPage(siteDomain,input){
 if(typeof siteDomain!=='string'||siteDomain!==siteDomain.toLowerCase()||siteDomain.length>253)throw new TypeError('invalid site domain');
 const page=new URL(input?.url);
 const host=page.hostname.toLowerCase().replace(/\.$/,'');
 if(!(host===siteDomain||host.endsWith('.'+siteDomain)))throw new TypeError('page outside verified site');
 const result=auditPage(input);
 return {...result,pageUrl:page.toString(),siteDomain};
}
