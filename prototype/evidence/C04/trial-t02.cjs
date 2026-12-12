// Node 22+, trusted local application only. Study evaluator is NOT application runtime.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'T01-project.json'),'utf8');
const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Temporal,Composition,fixture){
 const ok=(v,m)=>{if(!v)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),results=[];
 // Original noncanonical stills, not imported or approved Rodaycia assets.
 const wrap=body=>'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="#c6b8a3"/>'+body+'</svg>';
 const doorway=wrap('<path d="M0 294H640V400H0Z" fill="#9d8b76"/><rect x="213" y="55" width="214" height="240" fill="#786858"/><rect x="235" y="77" width="170" height="218" fill="#57534d"/><path d="M235 295L276 256H365L405 295Z" fill="#a99b87"/><path d="M205 55H435" stroke="#e1d2bb" stroke-width="12"/>');
 const seat=wrap('<path d="M0 286H640V400H0Z" fill="#9d8b76"/><path d="M240 250L225 330M395 250L410 330M248 222V118H385V222" fill="none" stroke="#756354" stroke-width="16"/><path d="M232 221H400L420 252H212Z" fill="#8f765e"/><rect x="247" y="127" width="137" height="42" fill="#8f765e"/>');
 const storyboard={schema:'c04.t02.study/1',duration:8,intervals:[{start:0,end:2,still:'doorway.svg'},{start:2,end:5,still:'seat.svg'},{start:5,end:6,still:null},{start:6,end:8,still:'doorway.svg'}],fallback:'neutral',note:'Study-only fixed-time storyboard; not a RReverie project format or runtime interface.'};
 // Deliberately independent illustrative evaluator; not part of RReverie.
 function at(t,enabled=true,stopped=false){if(!Number.isFinite(t)||t<0)throw Error('Invalid time');return !enabled||stopped?null:storyboard.intervals.find(x=>t>=x.start&&t<x.end)?.still??null;}
 const probes=[[0,'doorway.svg'],[1.999,'doorway.svg'],[2,'seat.svg'],[4.999,'seat.svg'],[5,null],[5.999,null],[6,'doorway.svg'],[6.5,'doorway.svg'],[8,null]];
 for(const [t,want] of probes)ok(at(t)===want,'boundary '+t);results.push('PASS study evaluator: nine boundary and seek cases');
 ok(at(3,false)===null&&at(3,true,true)===null,'disable/stop');results.push('PASS study evaluator: disable/stop suppresses output');
 // Exercise actual project model: temporal evolution changes geometry, not cue selection.
 const p=Project.parse(fixture).p;p.state.workspace='composition';Object.assign(p.state,{source:'Doorway. Seat. Rest. Doorway.',draft:'Doorway. Seat. Rest. Doorway.',revision:1});p.reader.anchor={revision:1,offset:0};p.composition.anchor={revision:1,offset:0};p.composition.cues=[{revision:1,offset:0,target:'layer-1'},{revision:1,offset:9,target:'layer-2'},{revision:1,offset:15,target:'neutral'},{revision:1,offset:21,target:'layer-1'}];p.geometry.clocks[0].events=Temporal.create(0,6);
 const q=Project.parse(Project.encode(p)).p,d=Project.validate(q).d,ids=q.geometry.layers.map(l=>l.id);
 function resolve(offset,enabled=true){return Composition.resolve(q.composition.cues,d,{revision:1,offset},ids,enabled).target;}
 for(const [offset,want] of [[0,'layer-1'],[9,'layer-2'],[15,'neutral'],[21,'layer-1']])ok(resolve(offset)===want,'source cue '+offset);
 ok(resolve(21,false)==='neutral','track off');results.push('PASS actual core: four source-position cues and track disable');
 const a=Temporal.evaluate(q.geometry.clocks[0].events,0),b=Temporal.evaluate(q.geometry.clocks[0].events,6.5);
 ok(a.phase===0&&b.phase===39&&resolve(0)===resolve(21),'independence');results.push('PASS actual core: independent geometric phase; recurring source identity');
 ok(JSON.stringify(q)===JSON.stringify(Project.parse(Project.encode(q)).p),'roundtrip');results.push('PASS actual core: project roundtrip');
 return {storyboard,doorway,seat,project:q,results,trace:probes.map(([t])=>({t,still:at(t)}))};
}
const r=Function(core+'\n'+run.toString()+'\nreturn run(Project,Temporal,Composition,'+JSON.stringify(fixture)+');')();const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rreverie-c04-t02-'));for(const [n,c] of [['doorway.svg',r.doorway],['seat.svg',r.seat],['T02-storyboard.json',JSON.stringify(r.storyboard,null,2)],['T02-project.json',JSON.stringify(r.project,null,2)],['T02-results.json',JSON.stringify({results:r.results,trace:r.trace},null,2)]])fs.writeFileSync(path.join(out,n),c+'\n');console.log(out,r.results);
