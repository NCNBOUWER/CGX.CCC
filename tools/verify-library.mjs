import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const pin='57a73f867f5ba976d86eb2995d9809a18c6fd02f8275e20d71f526d02733ca52';
const repository=new URL('../',import.meta.url);
try {
  const [baseline,...extra]=process.argv.slice(2);
  if(!baseline||extra.length)throw Error('Expected CGX_AI_CHECKOUT');
  const source=p=>execFileSync('git',['-C',baseline,'show',pin+':'+p],{encoding:'utf8',maxBuffer:2621440});
  const {FiveTritObject:F}=await import('data:text/javascript;base64,'+Buffer.from(source('src/reference.mjs')).toString('base64'));
  const read=p=>F.decode(readFileSync(new URL(p,repository),'utf8'));
  const atlas=read('library/atlas.ft5');
  if(atlas.schema!=='cgx.ccc.library/1'||atlas.baseline.revision!==pin||atlas.authority!=='none')throw Error('Atlas mismatch');
  const contributors=new Map(atlas.contributors.map(c=>[c.id,c.profile]));
  for(const [id,p] of contributors){
    if(!/^[a-z][a-z0-9-]*$/.test(id)||p!=='contributors/'+id+'/profile.ft5'||read(p).id!==id)throw Error('Contributor mismatch');
  }
  const categories=new Set(atlas.categories.map(c=>c.id));
  if(read(atlas.interop).authority!=='none')throw Error('Invalid interop authority');
  const keys=new Map(), ids=new Set(), stageIds=new Set(), kinds=new Map(atlas.kinds.map(x=>[x.kind,x.folder]));
  for(const s of atlas.stages) {
    if(!/^S(?:[0-9]|1[0-5])$/.test(s.stage)||stageIds.has(s.stage)||s.index!=='library/'+s.stage+'/index.ft5')throw Error('Invalid stage');
    stageIds.add(s.stage);
    const ai=F.decode(source('stages/'+s.stage+'/index.ft5'));
    if(ai.label!==s.label)throw Error('Stage label differs from pinned baseline');
    keys.set(s.stage,new Set(ai.items.map(e=>e.key)));
    const local=read(s.index);
    const expected=atlas.entryRefs.filter(e=>e.stage===s.stage).map(e=>e.id);
    if(local.schema!=='cgx.ccc.stage-index/1'||local.stage!==s.stage||local.label!==s.label||F.encode(local.ref)!==F.encode(expected))throw Error('Stage index mismatch');
  }
  if(stageIds.size!==16)throw Error('Missing stage');
  for(const e of atlas.entryRefs) {
    if(ids.has(e.id)||!/^[a-z][a-z0-9-]*$/.test(e.id)||!keys.has(e.stage)||!kinds.has(e.kind)||!['blank','tailored'].includes(e.variant)||
      e.path!=='library/'+e.stage+'/'+kinds.get(e.kind)+'/'+e.variant+'/'+e.id+'.ft5')throw Error('Invalid entry path');
    ids.add(e.id);
    const m=read(e.path);
    if(m.schema!=='cgx.ccc.application/1'||m.id!==e.id||m.stage!==e.stage||m.kind!==e.kind||m.variant!==e.variant||m.category!==e.category||m.contributor!==e.contributor||!contributors.has(e.contributor)||!categories.has(e.category)||
       !m.baseline.every(k=>keys.get(e.stage).has(k)))throw Error('Entry or baseline mismatch');
  }
  if(read('contribute/cyc.ft5').canonicalLibrary!=='library/atlas.ft5')throw Error('Disconnected contribution lane');
  console.log('Verified '+stageIds.size+' stages and '+ids.size+' entries against '+pin+'.');
} catch(e) {console.error('CGX.CCC:',e.message);process.exitCode=1;}
