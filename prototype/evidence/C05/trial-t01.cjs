// Node 22+, trusted pinned HTML only; non-mutating characterization.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'../C04/T04-project.json'),'utf8');const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Temporal,Composition,fixture){
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},results=[];
const base=Project.parse(fixture).p;
function check(name,edit,expected,observe){const p=cp(base);edit(p);let accepted=true,error=null;try{Project.parse(Project.encode(p))}catch(e){accepted=false;error=e.message;}ok(accepted===expected,name);results.push({name,accepted,error,observation:accepted&&observe?observe(p):null});}
check('phase disagreement',p=>p.geometry.layers[0].phase=90,true,p=>({stored:p.geometry.layers[0].phase,effective:Temporal.evaluate(p.geometry.clocks[0].events,p.geometry.cursor).phase}));
check('parallel clock order mismatch',p=>p.geometry.clocks.reverse(),false);
check('dangling cue valid',p=>{p.composition.cues[0].target='layer-99';},true,p=>Composition.resolve(p.composition.cues,Project.validate(p).d,{revision:p.state.revision,offset:70},p.geometry.layers.map(l=>l.id)));
check('source changed without revision increment',p=>{p.state.source=p.state.source.replace('candles','buttons');},true,p=>({revision:p.state.revision,anchor:p.composition.cues[0].offset,sourceChanged:p.state.source!==base.state.source}));
check('allocator at upper limit',p=>p.geometry.nextId=999999999,true,p=>({nextId:p.geometry.nextId,nextAfterIncrement:p.geometry.nextId+1}));
check('allocator increment beyond limit',p=>p.geometry.nextId=1000000000,false);
check('new optional preference field',p=>p.reader.font='serif',false);
check('asset hash extension',p=>{p.lens.identity=1;p.lens.asset={kind:'png',label:'a.png',width:32,height:24,sha256:'0'.repeat(64)};},false);
check('historical cue revision',p=>{p.composition.cues=p.composition.cues.map(c=>({...c,revision:1}));},true,p=>Composition.resolve(p.composition.cues,Project.validate(p).d,{revision:p.state.revision,offset:70},p.geometry.layers.map(l=>l.id)));
const raw=JSON.stringify(base).replace('"schema":"rreverie.project/2"','"schema":"invalid","schema":"rreverie.project/2"');ok(Project.parse(raw).p.schema==='rreverie.project/2','duplicate key behavior');results.push({name:'duplicate JSON key',accepted:true,observation:'JSON.parse last value wins; validator sees only parsed object'});
const legacy=cp(base);legacy.schema='rreverie.project/1';for(const l of legacy.geometry.layers)for(const k of ['fill','stroke','filled','width','opacity'])delete l[k];const migrated=Project.parse(JSON.stringify(legacy)).p;ok(migrated.schema==='rreverie.project/2'&&migrated.geometry.layers[0].id===base.geometry.layers[0].id,'legacy');results.push({name:'legacy migration',accepted:true,observation:'appearance defaults inserted; existing identity preserved'});
return results;
}
console.log(JSON.stringify(Function(core+'\n'+run.toString()+'\nreturn run(Project,Temporal,Composition,'+JSON.stringify(fixture)+');')(),null,2));
