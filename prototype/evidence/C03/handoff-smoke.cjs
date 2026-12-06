// Node 22+, trusted application source only.
const fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'agent-project.json'),'utf8');
const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Temporal,MandalaSVG,fixture){
 const cp=x=>JSON.parse(JSON.stringify(x)),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),assert=(v,m)=>{if(!v)throw Error(m)};
 const original=Project.parse(fixture).p,candidate=cp(original),expected=cp(original);
 candidate.geometry.layers.find(l=>l.id==='layer-2').opacity=.55;expected.geometry.layers.find(l=>l.id==='layer-2').opacity=.55;
 assert(equal(candidate,expected),'Unintended changes');const encoded=Project.encode(candidate);assert(equal(Project.parse(encoded).p,candidate),'Roundtrip');
 const render=p=>MandalaSVG.render(p.geometry.layers.map((l,i)=>({...l,phase:Temporal.wrap(Temporal.evaluate(p.geometry.clocks[i].events,p.geometry.cursor).phase)})));
 const svg=render(candidate);assert(svg===render(Project.parse(encoded).p)&&svg!==render(original),'SVG reproduction or delta');
 const bad=cp(candidate);bad.geometry.layers.find(l=>l.id==='layer-2').count=99;let rejected=false;try{Project.encode(bad)}catch(e){rejected=true;}assert(rejected,'Invalid count accepted');assert(equal(candidate,expected),'Candidate changed');
 return {candidate,svg,results:['PASS exact field change: layer-2 opacity to 0.55','PASS JSON roundtrip','PASS changed SVG and exact repeated SVG equality','PASS invalid count rejection and preserved candidate']};
}
const r=Function(core+'\n'+run.toString()+'\nreturn run(Project,Temporal,MandalaSVG,'+JSON.stringify(fixture)+');')();const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rreverie-t06-'));fs.writeFileSync(path.join(out,'candidate.json'),JSON.stringify(r.candidate,null,2)+'\n');fs.writeFileSync(path.join(out,'candidate.svg'),r.svg);fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(r.results,null,2)+'\n');console.log(out,r.results);
