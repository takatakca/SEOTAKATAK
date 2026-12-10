// Pure comparison of supplied snapshots; never imports or certifies provider data.
export function compareKeywords(previous,current) {
 function index(snapshot) {
  if(!snapshot||typeof snapshot.scope!=='string'||!snapshot.scope.trim()||snapshot.scope.length>512||!Array.isArray(snapshot.rows)||snapshot.rows.length>10000)throw new TypeError('invalid snapshot');
  const map=new Map();
  for(const row of snapshot.rows){
   if(!row||typeof row.keyword!=='string'||!row.keyword.trim()||row.keyword.length>160)throw new TypeError('invalid keyword');
   const key=row.keyword.trim().normalize('NFC');
   const {position,clicks,impressions}=row;
   if(map.has(key)||!Number.isFinite(position)||position<1||!Number.isSafeInteger(clicks)||!Number.isSafeInteger(impressions)||clicks<0||impressions<1||clicks>impressions)throw new TypeError('invalid or duplicate observation');
   map.set(key,{position,clicks,impressions});
  }
  return map;
 }
 const a=index(previous),b=index(current);
 if(previous.scope!==current.scope)throw new TypeError('incompatible scopes');
 const date=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))throw new TypeError('invalid date');const d=new Date(s+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw new TypeError('invalid date');return +d;};
 const pa=date(previous.start),pb=date(previous.end),ca=date(current.start),cb=date(current.end);
 if(pa>pb||ca>cb||pb>=ca||pb-pa!==cb-ca)throw new TypeError('periods must be ordered, disjoint and equal length');
 const rows=[...new Set([...a.keys(),...b.keys()])].sort().map(keyword=>{
  const before=a.get(keyword)??null,after=b.get(keyword)??null;
  const positionGain=before&&after?before.position-after.position:null;
  return {keyword,before,after,positionGain,clickDelta:before&&after?after.clicks-before.clicks:null,impressionDelta:before&&after?after.impressions-before.impressions:null,ctrDeltaPoints:before&&after?100*(after.clicks/after.impressions-before.clicks/before.impressions):null,status:!before?'newly_observed':!after?'not_observed':positionGain>0?'improved':positionGain<0?'declined':'unchanged'};
 });
 const counts={newly_observed:0,not_observed:0,improved:0,declined:0,unchanged:0};
 for(const row of rows)counts[row.status]++;
 return {version:1,source:'caller_supplied_observations',coverage:'supplied_rows_only',scope:previous.scope,counts,rows};
}
