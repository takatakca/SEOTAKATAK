// No network calls, paid providers, or estimated ranking claims.
export function opportunityInsights(rows) {
 const valid=rows.filter(r=>Number.isSafeInteger(r.clicks)&&Number.isSafeInteger(r.impressions)&&r.clicks>=0&&r.impressions>0&&r.clicks<=r.impressions&&Number.isFinite(r.position)&&r.position>=1);
 const clicks=valid.reduce((n,r)=>n+r.clicks,0);
 const impressions=valid.reduce((n,r)=>n+r.impressions,0);
 const ctr=impressions?clicks/impressions:null;
 const candidates=valid.filter(r=>r.position>=4&&r.position<=20&&r.impressions>=100&&ctr!==null&&r.clicks/r.impressions<ctr)
 .sort((a,b)=>b.impressions-a.impressions||a.keyword.localeCompare(b.keyword))
 .slice(0,20).map(r=>({keyword:r.keyword,clicks:r.clicks,impressions:r.impressions,position:r.position,ctr:r.clicks/r.impressions}));
 return {source:'stored_search_console_import',period:'not_recorded',scope:'bounded_current_rows',countsAreComplete:false,rowsReceived:rows.length,rowsUsed:valid.length,clicks,impressions,weightedCtr:ctr,candidates,criteria:'Positions 4–20, at least 100 impressions, CTR below sample weighted CTR; sorted by impressions.',note:'Observed stored values only; no predicted traffic, historical trend or live Google measurement.'};
}
