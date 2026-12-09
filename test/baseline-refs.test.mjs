import {test} from 'node:test';
import assert from 'node:assert/strict';
import {assertBaselineRefs} from '../tools/baseline-refs.mjs';
const policy={stages:['S1','S15']}, ref={stage:'S1',key:'capacity:byte-provenance'};
const decisions=(...rows)=>({decisions:rows.map(r=>({lane:'reuse-baseline',baselineRefs:[r]}))});
const book=(stage,keys)=>({schema:'cgx.stage.atlas.index/1',stage,items:keys.map(key=>({key}))});
test('pinned key verified and a repeated stage read once',()=>{let n=0;assertBaselineRefs(decisions(ref,ref),policy,s=>{n++;return book(s,[ref.key]);});assert.equal(n,1);});
test('unknown key and wrong stage fail closed',()=>{for(const row of [{...ref,key:'skill:missing'},{...ref,stage:'S15'}])assert.throws(()=>assertBaselineRefs(decisions(row),policy,s=>book(s,s==='S1'?[ref.key]:[])),/Unknown baseline key/);});
test('misidentified index is rejected and held rows trigger no lookup',()=>{assert.throws(()=>assertBaselineRefs(decisions(ref),policy,()=>book('S15',[ref.key])),/Invalid pinned stage index/);assert.doesNotThrow(()=>assertBaselineRefs({decisions:[{lane:'hold',baselineRefs:[ref]}]},policy,()=>{throw Error('Unexpected lookup');}));});
