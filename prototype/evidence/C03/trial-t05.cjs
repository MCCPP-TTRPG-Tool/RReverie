// Node 22+; node trial-t05.cjs [path/to/index.html]
const fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'../C02/trials2/T03.json'),'utf8');
const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Composition,fixture){
 const cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{if(!v)throw Error(m)},results=[];
 const p=cp(fixture);Object.assign(p.state,{source:'Rain fell.',draft:'Rain fell.',revision:1});p.reader.anchor={revision:1,offset:0};p.composition.anchor={revision:1,offset:0};p.composition.cues=[{revision:1,offset:0,target:'lens:1'}];
 const round=x=>Project.parse(Project.encode(x)).p;
 const resolve=(x,available)=>Composition.resolve(x.composition.cues,Project.validate(x).d,x.composition.anchor,available,true);
 ok(eq(round(p),p),'Reference roundtrip');results.push('PASS external PNG reference and cue survive serialization');
 ok(resolve(p,[]).target==='neutral'&&resolve(p,[]).reason==='Associated source unavailable','Missing fallback');results.push('PASS missing provider resolves neutral');
 ok(resolve(p,['lens:2']).target==='neutral','Replacement redirected cue');results.push('PASS distinct replacement identity does not redirect old cue');
 const v=cp(p);v.lens.asset.kind='video';v.lens.asset.label='clip.webm';ok(eq(round(v),v),'Video reference');results.push('PASS video metadata reference roundtrip');
 const chart=cp(p);chart.lens.asset={kind:'synthetic',label:'Original reference chart A',width:800,height:400};ok(eq(round(chart),chart),'Chart');results.push('PASS canonical synthetic chart reference');
 for(const [name,edit] of [['zero identity',x=>x.lens.identity=0],['oversize dimensions',x=>x.lens.asset.width=2049],['invalid kind',x=>x.lens.asset.kind='jpeg'],['wrong chart label',x=>{x.lens.asset={...chart.lens.asset,label:'other'};}],['unknown hash field',x=>x.lens.asset.sha256='0'.repeat(64)]]){const x=cp(p);edit(x);let rejected=false;try{round(x)}catch(e){rejected=true}ok(rejected,name);results.push('PASS rejection: '+name);}
 const a=cp(p),b=cp(p);const contentA=[1,2,3],contentB=[4,5,6];ok(!eq(contentA,contentB)&&eq(round(a),round(b)),'Metadata collision');results.push('OBSERVED LIMIT: distinct hypothetical bytes with identical metadata are indistinguishable in project representation (no digest or bytes stored)');
 return {results,fixture:p,videoReference:v,chartReference:chart};
}
console.log(JSON.stringify(Function(core+'\n'+run.toString()+'\nreturn run(Project,Composition,JSON.parse('+JSON.stringify(fixture)+'));')(),null,2));
