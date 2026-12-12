// Node 22+, trusted application only. Isolated mock, not production host adapter.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'T04-project.json'),'utf8');const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Composition,Lens,LensRaster,fixture){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{if(!v)throw Error(m)},results=[],runs=[];
 const {p,d}=Project.parse(fixture);
 // This is an isolated candidate host adapter, NOT production code.
 function simulate(mode,hidden,fail=false){
  let world={tick:0,position:0,loading:true,condition:true},trace=[],visual=[],reads=[],leases=[],generation=1,scope=1,active=true,enabled=true,pending=[],queue=[],dropped=0;
  const scene=new Uint8ClampedArray([180,160,140,255,80,90,85,255,120,110,100,255,150,140,130,255]);
  const provider={get(id){reads.push(id);if(id!=='visible')throw Error('unauthorized');return scene.slice();}};
  // hidden is intentionally host-only; never passed to evaluator.
  const hostOnly={hidden};
  const release=l=>{ok(l.released===0,'double release');l.released++;};
  const offer=id=>{if(mode!=='HB2')return;const l={id,generation,scope,released:0};leases.push(l);if(queue.length===3){release(queue.shift());dropped++;}queue.push(l);};
  const accept=l=>{if(!active||!enabled||l.generation!==generation||l.scope!==scope||fail){release(l);return 'bypass';}try{const src=Lens.rgbaSource(2,2,provider.get('visible'));const out=LensRaster.rgba(src,{...Lens.defaults(),mode:'none'},2,2);ok(eq([...out.bytes],[...scene]),'identity raster');return 'candidate';}finally{release(l);}};
  const invalidate=()=>{generation++;for(const l of queue)release(l);queue=[];};
  for(let t=0;t<8;t++){
    // Host-owned deterministic scripted inputs and state changes.
    world.tick++;world.position+=[1,0,2,-1,0,1,0,2][t];
    if(t===2)world.loading=false;
    if(t===6)world.condition=false;
    if(t===0){for(let i=1;i<=5;i++)offer('F'+i);if(queue.length)pending.push(queue.shift());}
    if(t===1&&mode==='HB2'&&queue.length)visual.push(accept(queue.shift()));
    if(t===2){scope++;invalidate();}
    if(t===3){for(const l of pending)visual.push(accept(l));pending=[];offer('fresh');if(queue.length)visual.push(accept(queue.shift()));}
    if(t===4){enabled=false;invalidate();offer('off');if(queue.length)visual.push(accept(queue.shift()));}
    if(t===5){active=false;invalidate();offer('late');if(queue.length)visual.push(accept(queue.shift()));}
    if(mode==='HB1'&&active&&enabled&&!fail){const cue=Composition.resolve(p.composition.cues,d,{revision:p.state.revision,offset:829},p.geometry.layers.map(l=>l.id),true);visual.push(cue.target);}else if(mode==='HB1')visual.push('bypass');
    trace.push({...world,status:'ESSENTIAL',inputProcessed:true});
  }
  ok(leases.every(l=>l.released===1),'unbalanced leases');
  return {mode,fail,trace,visual,reads,dropped,leaseCount:leases.length,releaseCount:leases.reduce((n,l)=>n+l.released,0)};
 }
 const baseline=simulate('HB0','A');
 for(const mode of ['HB1','HB2'])for(const fail of [false,true]){
  const a=simulate(mode,'A',fail),b=simulate(mode,'B',fail);
  ok(eq(a.trace,baseline.trace),'host trace divergence');ok(eq(a,b),'hidden sentinel influenced trace');ok(a.reads.every(id=>id==='visible'),'unauthorized read');runs.push(a);
 }
 results.push('PASS four mock branches: host trace and essential status invariant versus HB0');
 results.push('PASS paired hidden sentinel comparison; only allowlisted provider reads observed');
 const h=runs.find(x=>x.mode==='HB2'&&!x.fail);
 ok(h.dropped===2&&h.leaseCount===8&&h.releaseCount===8,'queue/release counts');
 ok(eq(h.visual,['candidate','bypass','candidate','bypass','bypass']),'late/stop/off disposition');
 results.push('PASS mock queue cap 3, two dropped offers, eight exactly-once logical lease releases');
 results.push('PASS mock stale scope, player-off and stop bypass; fresh eligible result accepted');
 ok(runs.find(x=>x.mode==='HB2'&&x.fail).visual.every(x=>x==='bypass'),'failure accepted');
 results.push('PASS injected unavailable result bypass; actual lens identity raster exercised on eligible frames');
 return {results,baseline,runs};
}
const r=Function(core+'\n'+run.toString()+'\nreturn run(Project,Composition,Lens,LensRaster,'+JSON.stringify(fixture)+');')();const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rreverie-c04-t06-'));fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(r,null,2)+'\n');console.log(out,r.results);
