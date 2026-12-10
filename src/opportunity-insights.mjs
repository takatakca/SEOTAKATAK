// Only project public metrics from the same priority-ordered sample as /opportunities.
export function opportunityInsights(rows) {
 const sample=rows.slice(0,200);
 const valid=sample.filter(r=>r && typeof r.keyword==='string' && r.keyword.trim() &&
  r.keyword.length<=160 && (r.source===undefined || r.source==='search_console') &&
  Number.isSafeInteger(r.clicks) && Number.isSafeInteger(r.impressions) &&
  r.clicks>=0 && r.impressions>0 && r.impressions<=1e9 && r.clicks<=r.impressions &&
  Number.isFinite(r.position) && r.position>=1 && r.position<=1000);
 const clicks=valid.reduce((n,r)=>n+r.clicks,0);
 const impressions=valid.reduce((n,r)=>n+r.impressions,0);
 const weightedCtr=impressions?clicks/impressions:null;
 const candidates=valid
  .filter(r=>r.position>=4 && r.position<=20 && r.impressions>=100 &&
    weightedCtr!==null && r.clicks/r.impressions<weightedCtr)
  .sort((a,b)=>b.impressions-a.impressions || a.keyword.localeCompare(b.keyword))
  .slice(0,20)
  .map(({keyword,clicks,impressions,position})=>({keyword,clicks,impressions,position,ctr:clicks/impressions}));
 return {
  source:'stored_search_console_import',period:'not_recorded',scope:'bounded_current_rows',
  countsAreComplete:false,rowsReceived:rows.length,rowsUsed:valid.length,clicks,impressions,weightedCtr,candidates,
  criteria:'Positions 4–20, at least 100 impressions, CTR below the weighted CTR of this sample. Highest impressions first.',
  note:'Up to 200 stored rows by priority. Dates may differ across rows. No traffic forecast or live Google measurement.'
 };
}
