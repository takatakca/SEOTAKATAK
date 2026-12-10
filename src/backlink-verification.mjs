// Validates caller-supplied backlink observations without claiming an independent crawl.
// Prospects remain prospects: this module never marks a link as earned or verified by SEOTAKATAK.
const HOST=/^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
function owned(host,siteDomain){return host===siteDomain||host.endsWith('.'+siteDomain);}
function httpsUrl(value,base){
 if(typeof value!=='string'||value.length<1||value.length>2048)throw new TypeError('invalid URL');
 const url=new URL(value,base);
 if(url.protocol!=='https:'||url.username||url.password||url.port)throw new TypeError('invalid URL');
 url.hash='';
 return url;
}
function tokens(value){
 if(typeof value!=='string'||value.length>512)throw new TypeError('invalid rel');
 return new Set(value.toLowerCase().split(/\s+/).filter(Boolean));
}
export function verifyBacklinkObservation(siteDomain,input){
 if(typeof siteDomain!=='string'||siteDomain!==siteDomain.toLowerCase()||!HOST.test(siteDomain))throw new TypeError('invalid site domain');
 if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('invalid observation');
 const source=httpsUrl(input.sourceUrl),target=httpsUrl(input.targetUrl);
 if(owned(source.hostname.toLowerCase(),siteDomain))throw new TypeError('source must be external');
 if(!owned(target.hostname.toLowerCase(),siteDomain))throw new TypeError('target outside verified site');
 if(!Number.isInteger(input.status)||input.status<100||input.status>599)throw new TypeError('invalid status');
 if(typeof input.contentType!=='string'||input.contentType.length>200)throw new TypeError('invalid content type');
 if(!Array.isArray(input.links)||input.links.length>200)throw new TypeError('invalid links');
 const targetKey=target.toString(),matches=[];
 for(const item of input.links){
  if(!item||typeof item!=='object'||Array.isArray(item))throw new TypeError('invalid link');
  if(typeof item.href!=='string'||item.href.length<1||item.href.length>2048)throw new TypeError('invalid href');
  if(item.anchor!==undefined&&(typeof item.anchor!=='string'||item.anchor.length>1000))throw new TypeError('invalid anchor');
  const rel=tokens(item.rel??'');
  let href;try{href=httpsUrl(item.href,source);}catch{continue;}
  if(href.toString()===targetKey)matches.push(rel);
 }
 const html=/^text\/html(?:;|$)/i.test(input.contentType.trim());
 const eligible=input.status>=200&&input.status<300&&html;
 const observed=eligible&&matches.length>0;
 const aggregate=new Set();for(const rel of matches)for(const token of rel)aggregate.add(token);
 return {
  version:1,source:'caller_supplied_observations',coverage:'single_source_page_offline',
  sourceUrl:source.toString(),targetUrl:targetKey,status:input.status,contentType:input.contentType.trim(),
  linkObserved:observed,matchedLinks:observed?matches.length:0,
  rel:{nofollow:aggregate.has('nofollow'),sponsored:aggregate.has('sponsored'),ugc:aggregate.has('ugc')},
  independentlyFetched:false,earnedBacklinkVerified:false,
  note:'Observation validated structurally only; an independent bounded crawler is required before claiming an earned or verified backlink.'
 };
}
