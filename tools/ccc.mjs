import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {routeBatch,checkListing} from './router.mjs';
import {assertBaselineRefs} from './baseline-refs.mjs';
const baseline='57a73f867f5ba976d86eb2995d9809a18c6fd02f8275e20d71f526d02733ca52';
try{
 const [ai,op,input,output,...extra]=process.argv.slice(2);
 if(!ai||!['route','listing'].includes(op)||!input||!output||extra.length)throw Error('Expected CGX_AI_CHECKOUT route|listing INPUT.ft5 OUTPUT.ft5');
 const args=['-C',ai,'show',baseline+':src/reference.mjs'];
 const codec=execFileSync('git',args,{encoding:'utf8',maxBuffer:262144});
 const {FiveTritObject:F,sha256}=await import('data:text/javascript;base64,'+Buffer.from(codec).toString('base64'));
 const policyBytes=readFileSync(new URL('../contracts/policy.ft5',import.meta.url),'ascii');
 const policy=F.decode(policyBytes), raw=F.decode(readFileSync(input,'utf8'));
 const receipt=(op==='route'?routeBatch:checkListing)(policy,raw);
 if(op==='route')assertBaselineRefs(receipt,policy,stage=>F.decode(execFileSync('git',['-C',ai,'show',baseline+':stages/'+stage+'/index.ft5'],{encoding:'utf8',maxBuffer:2621440})));
 writeFileSync(output,F.encode({...receipt,policyDigest:sha256(policyBytes)}),{flag:'wx',mode:0o600});
}catch(e){console.error('CGX.CCC:',e.message);process.exitCode=1;}
