// Node 22+, trusted application source. Study mock policy is not runtime.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8');const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>['rreverie-lens','lens-raster'].includes(m[1])).map(m=>m[2]).join('\n');
function run(Lens,LensRaster){
 const ok=(v,m)=>{if(!v)throw Error(m)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),results=[];
 const w=32,h=24,bytes=new Uint8ClampedArray(w*h*4);
 // Synthetic scene, no game assets: muted wall, doorway, floor, ceramic accent.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=y>=18?[143,125,106]:x>=12&&x<20&&y>=4?[88,85,78]:x>=25&&y>=12&&y<17?[112,133,124]:[190,177,155];bytes.set([...c,255],4*(y*w+x));}
 const src=Lens.rgbaSource(w,h,bytes),neutral=Lens.defaults(),base=LensRaster.rgba(src,{...neutral,mode:'none'},w,h),x=LensRaster.rgba(src,{...neutral,mode:'none',zoom:1.15,rotation:4},w,h),y=LensRaster.rgba(src,{...neutral,mode:'dihedral',count:3,zoom:1.2},w,h);
 ok(eq([...base.bytes],[...bytes]),'Baseline not exact');results.push('PASS unmodified equal-size raster matches synthetic source bytes');
 ok(!eq([...x.bytes],[...base.bytes])&&!eq([...y.bytes],[...base.bytes])&&!eq([...x.bytes],[...y.bytes]),'Distinct output');results.push('PASS two distinct static raster treatments');
 ok(eq([...x.bytes],[...LensRaster.rgba(src,{...neutral,mode:'none',zoom:1.15,rotation:4},w,h).bytes]),'Repeat');results.push('PASS repeat raster byte equality in same engine');
 // Illustrative host-policy allocator: NOT RReverie runtime; proxies are not opacity or safe intensity.
 const round=v=>Math.round(v*100)/100;
 function allocate(a,b,budget,policy,enabled,assessed){if(!enabled||!assessed)return [0,0];if(policy==='priority')return [Math.min(a,budget),Math.min(b,Math.max(0,budget-a))].map(round);const s=a+b;return s<=budget?[a,b]:[a*budget/s,b*budget/s].map(round);}
 const allocations=[['priority',true,true,[.6,0]],['proportional',true,true,[.32,.28]],['proportional',false,true,[0,0]],['priority',true,false,[0,0]]].map(([policy,enabled,assessed,want])=>{const actual=allocate(.8,.7,.6,policy,enabled,assessed);ok(eq(actual,want),'allocation '+policy);return {policy,enabled,assessed,actual};});results.push('PASS study-only allocation and bypass arithmetic');
 // Study-only generation guard. No real host adapter, renderer lease or world execution.
 let generation=1,active=true,scope='scene-A';const ticket={generation,scope};const accepts=t=>active&&t.generation===generation&&t.scope===scope;
 ok(accepts(ticket),'initial');scope='scene-B';generation++;ok(!accepts(ticket),'scope replace');const current={generation,scope};ok(accepts(current),'current');active=false;generation++;ok(!accepts(current),'stop');results.push('PASS study-only stale scope and stop rejection');
 const svg=r=>{let body='';for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=4*(j*w+i),a=r.bytes[k+3];if(a)body+='<rect x="'+i+'" y="'+j+'" width="1" height="1" fill="rgb('+[...r.bytes.slice(k,k+3)].join(',')+')" fill-opacity="'+a/255+'"/>';}return '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 32 24" shape-rendering="crispEdges">'+body+'</svg>';};
 return {results,allocations,dimensions:[w,h],transparent:[base.transparent,x.transparent,y.transparent],source:svg(base),treatmentX:svg(x),treatmentY:svg(y)};
}
const r=Function(core+'\n'+run.toString()+'\nreturn run(Lens,LensRaster);')();const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rreverie-c04-t03-'));for(const [n,c] of [['T03-source.svg',r.source],['T03-treatment-x.svg',r.treatmentX],['T03-treatment-y.svg',r.treatmentY],['T03-results.json',JSON.stringify({results:r.results,allocations:r.allocations,dimensions:r.dimensions,transparent:r.transparent},null,2)]])fs.writeFileSync(path.join(out,n),c+'\n');console.log(out,r.results);
