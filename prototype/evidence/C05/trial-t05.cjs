// Node 22+; trusted pinned HTML only.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'../C04/T04-project.json'),'utf8');const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Composition,Lens,LensRaster,fixture){
 const ok=(v,m)=>{if(!v)throw Error(m)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const p=Project.parse(fixture).p;p.lens.asset={kind:'png',label:'motif.png',width:2,height:2};p.lens.identity=1;p.composition.cues[0].target='lens:1';
 const saved=Project.encode(p),restored=Project.parse(saved),d=restored.d,anchor={revision:p.state.revision,offset:70},results=[];
 ok(eq(restored.p,p),'roundtrip');results.push({id:'AP01',observed:'External PNG metadata and associated identity survive project roundtrip; no image bytes serialized.'});
 const pixelsA=new Uint8ClampedArray([255,0,0,255,0,255,0,255,0,0,255,255,255,255,255,255]),pixelsB=pixelsA.slice();pixelsB[0]=17;
 const render=bytes=>Array.from(LensRaster.rgba(Lens.rgbaSource(2,2,bytes),{...Lens.defaults(),mode:'none'},2,2).bytes);
 const a=render(pixelsA),b=render(pixelsB);ok(!eq(a,b)&&a[0]===255&&b[0]===17,'different image output');
 ok(saved===Project.encode(restored.p),'metadata-only');results.push({id:'AP03',observed:'Distinct RGBA source fixtures with same nominal PNG label/dimensions produce different pixels but identical serialized reference; not encoded PNG files.',a,b});
 const missing=Composition.resolve(restored.p.composition.cues,d,anchor,[]),other=Composition.resolve(restored.p.composition.cues,d,anchor,['lens:2']),present=Composition.resolve(restored.p.composition.cues,d,anchor,['lens:1']);
 ok(missing.target==='neutral'&&other.target==='neutral'&&present.target==='lens:1','missing behavior');results.push({id:'AP06',observed:'Missing target and replacement identity neutral; explicitly available matching identity resolves.',missing,other,present});
 const invalid=JSON.parse(saved);invalid.lens.asset.sha256='a'.repeat(64);let refused=false;try{Project.encode(invalid)}catch(e){refused=true;}ok(refused,'hash field');results.push({id:'AP04-native',observed:'Project/2 rejects additional digest field. Versioned manifest is external proposal, not supported by native loader.'});
 return {results,project:restored.p,pixels:{a:Array.from(pixelsA),b:Array.from(pixelsB)}};
}
console.log(JSON.stringify(Function(core+'\n'+run.toString()+'\nreturn run(Project,Composition,Lens,LensRaster,'+JSON.stringify(fixture)+');')(),null,2));
