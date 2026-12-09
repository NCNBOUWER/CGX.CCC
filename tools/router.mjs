// Conventional host adapter. Routing vocabulary and gates live in policy.ft5.
const hex=/^[a-f0-9]{64}$/;
const states=new Set([-1,0,1]);
const localKey=/^[a-z][a-z0-9-]{0,47}$/;
const hold=(id,reason)=>({id,lane:'hold',reason,target:null});
export function routeBatch(policy,batch){
 if(policy?.schema!=='cgx.ccc.routing-policy/1'||batch?.schema!=='cgx.ccc.finding-batch/1'||!hex.test(batch.reviewDigest)||
 !Array.isArray(batch.findings)||batch.findings.length>256)throw Error('Invalid batch or policy');
 const ids=new Set();
 const decisions=batch.findings.map(f=>{
  if(!f||!hex.test(f.id)||ids.has(f.id))throw Error('Invalid or duplicate finding ID');
  ids.add(f.id);
  const route=policy.routes.find(r=>r.kind===f.kind);
  if(!route||!policy.gates.every(g=>states.has(f[g.field])))throw Error('Invalid kind or evidence state');
  const gate=policy.gates.find(g=>f[g.field]!==1);
  if(gate)return hold(f.id,gate.reason);
  if(route.lane==='hold')return hold(f.id,'ownership-or-function-unresolved');
  const refs=f.baselineRefs??[];
  if(!Array.isArray(refs)||refs.length>16||refs.some(r=>!r||!policy.stages.includes(r.stage)||typeof r.key!=='string'||!/^[a-z][a-z0-9-]{0,31}:[a-zA-Z0-9][a-zA-Z0-9:._-]{0,95}$/.test(r.key))||
  new Set(refs.map(r=>r.stage+':'+r.key)).size!==refs.length)throw Error('Invalid baseline references');
  if(route.lane==='reuse-baseline'&&!refs.length)return hold(f.id,'baseline-reference-required');
  const baselineRefs=refs.map(({stage,key})=>({stage,key})).sort((a,b)=>a.stage===b.stage?(a.key<b.key?-1:1):Number(a.stage.slice(1))-Number(b.stage.slice(1)));
  const target=f.target;
  if(route.target&&(!target||target.kind!==route.lane||typeof target.key!=='string'||!localKey.test(target.key)||!hex.test(target.revision)||target.verified!==true))
   return hold(f.id,'owner-target-not-verified');
  return {id:f.id,lane:route.lane,reason:route.lane==='reuse-baseline'?'reuse-without-new-capacity':'ready-for-manual-review',baselineRefs,target:route.target?{key:target.key,revision:target.revision}:null};
 });
 decisions.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 return {schema:'cgx.ccc.route-receipt/1',reviewDigest:batch.reviewDigest,decisions,private:true,authority:'none'};
}
export function checkListing(policy,manifest){
 if(policy?.schema!=='cgx.ccc.routing-policy/1'||manifest?.schema!=='cgx.ccc.listing/1'||
 !policy.listingKinds.includes(manifest.kind)||typeof manifest.key!=='string'||!localKey.test(manifest.key)||!hex.test(manifest.packageDigest)||
 !policy.listingGates.every(g=>states.has(manifest[g])))throw Error('Invalid listing manifest');
 const missing=policy.listingGates.filter(g=>manifest[g]!==1);
 return {schema:'cgx.ccc.listing-check/1',key:manifest.key,kind:manifest.kind,status:missing.length?'held':'eligible-for-manual-listing-review',
 missing,authority:'none'};
}
