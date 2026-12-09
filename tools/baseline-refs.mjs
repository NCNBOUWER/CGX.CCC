// Admission to the pinned catalogue is not equivalence, permission or execution.
export function assertBaselineRefs(result, policy, readStage) {
  const cache=new Map();
  for(const d of result.decisions) {
    if(d.lane==='hold')continue;
    for(const {stage,key} of d.baselineRefs??[]) {
      if(!/^S(?:[0-9]|1[0-5])$/.test(stage)||!policy.stages.includes(stage))throw Error('Unknown baseline stage');
      if(!cache.has(stage)) {
        const index=readStage(stage);
        if(index?.schema!=='cgx.stage.atlas.index/1'||index.stage!==stage||!Array.isArray(index.items))throw Error('Invalid pinned stage index');
        cache.set(stage,new Set(index.items.map(i=>i.key)));
      }
      if(!cache.get(stage).has(key))throw Error('Unknown baseline key for '+stage+': '+key);
    }
  }
}
