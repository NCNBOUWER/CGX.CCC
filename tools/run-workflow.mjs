import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {routeBatch} from './router.mjs';
import {assertBaselineRefs} from './baseline-refs.mjs';
const pin='57a73f867f5ba976d86eb2995d9809a18c6fd02f8275e20d71f526d02733ca52', root=new URL('../',import.meta.url);
try {
 const [ai,mode,input,output,...extra]=process.argv.slice(2);
 if(!ai||!['run','replay'].includes(mode)||!input||!output||extra.length) throw Error('Expected CGX_AI_CHECKOUT run|replay INPUT.ft5 RECEIPT.ft5');
 const code=execFileSync('git',['-C',ai,'show',pin+':src/reference.mjs'],{encoding:'utf8',maxBuffer:262144});
 const {FiveTritObject:F,sha256}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
 const read=p=>readFileSync(new URL(p,root),'utf8');
 const atlas=F.decode(read('library/atlas.ft5'));
 const spec=atlas.entryRefs.find(e=>e.id==='drive-intake-routing');
 if(spec?.path!=='library/S15/workflows/tailored/drive-intake-routing.ft5')throw Error('Unknown local workflow');
 const program=read(spec.path), policy=read('contracts/policy.ft5'), bytes=readFileSync(input);
 const m=F.decode(program), batch=F.decode(bytes.toString('utf8'));
 if(m.id!==spec.id||m.input!==batch.schema||m.output!=='cgx.ccc.workflow-receipt/1'||
 F.encode(m.recipe)!==F.encode(['validate-reviewed-batch','route-reviewed-findings']))throw Error('Unsupported bounded recipe');
 const rules=F.decode(policy), result=routeBatch(rules,batch);
 assertBaselineRefs(result,rules,stage=>F.decode(execFileSync('git',['-C',ai,'show',pin+':stages/'+stage+'/index.ft5'],{encoding:'utf8',maxBuffer:2621440})));
 const receipt=F.encode({schema:m.output,workflow:m.id,programDigest:sha256(program),policyDigest:sha256(policy),
 inputDigest:sha256(bytes),decisionCount:result.decisions.length,result,authority:'none'});
 if(mode==='run')writeFileSync(output,receipt,{flag:'wx',mode:0o600});
 else if(readFileSync(output,'utf8')!==receipt)throw Error('Workflow receipt did not replay');
 console.log(mode==='run'?'Wrote private receipt with '+result.decisions.length+' decisions.':'Private receipt replay verified.');
}catch(e){console.error('CGX.CCC:',e.message);process.exitCode=1;}
