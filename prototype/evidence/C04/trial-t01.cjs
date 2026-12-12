// Node 22+, trusted application only. Outputs isolated temporary artifacts.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'../C03/agent-project.json'),'utf8');
const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Temporal,MandalaSVG,fixture){
 const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)};
 const p=Project.parse(fixture).p,g=p.geometry;
 p.state.workspace='mandala';p.state.source=p.state.draft='';p.state.revision=0;
 p.reader.anchor={revision:0,offset:0};p.composition.anchor={revision:0,offset:0};p.composition.cues=[];
 const base=g.layers[0];
 g.layers=[
 {...base,id:'layer-1',shape:'annulus',count:1,mirror:false,radius:0,scale:.98,inner:.83,phase:0,fill:'#ac8b6c',stroke:'#695345',width:.006,opacity:1},
 {...base,id:'layer-2',shape:'polygon',sides:4,count:6,mirror:false,radius:.38,scale:.075,phase:0,fill:'#97775c',stroke:'#6b5846',width:.003,opacity:1},
 {...base,id:'layer-3',shape:'annulus',count:1,mirror:false,radius:0,scale:.64,inner:.94,phase:0,fill:'#bca58a',stroke:'#796956',width:.002,opacity:1}
 ];
 g.clocks=g.layers.map(l=>({id:l.id,events:Temporal.create(l.phase)}));g.selected='layer-2';g.nextId=4;g.cursor=0;
 const q=Project.parse(Project.encode(p)).p;
 const render=x=>MandalaSVG.render(x.geometry.layers.map((l,i)=>({...l,phase:Temporal.wrap(Temporal.evaluate(x.geometry.clocks[i].events,x.geometry.cursor).phase)})));
 const svg=render(q);ok(svg===render(Project.parse(Project.encode(q)).p),'reproduction');ok((svg.match(/<g /g)||[]).length===3,'layer count');ok((svg.match(/<path /g)||[]).length===8,'instance count');
 // Isolated mock comparison, no RReverie host API or actual game integration.
 const trace=[];for(const stop of [.4,2,7]){let host={loading:true,completed:false},presentation={active:true};host.loading=false;host.completed=true;presentation.active=false;trace.push({mockCompleteAt:stop,hostCompleted:host.completed,presentationActive:presentation.active,requiredDwell:0});}
 return {project:q,svg,trace,results:['PASS project validation and roundtrip','PASS deterministic 3-layer / 8-instance SVG','ILLUSTRATIVE ONLY host completion traces; not an implemented adapter']};
}
const r=Function(core+'\n'+run.toString()+'\nreturn run(Project,Temporal,MandalaSVG,'+JSON.stringify(fixture)+');')();const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rreverie-c04-t01-'));fs.writeFileSync(path.join(out,'T01-project.json'),JSON.stringify(r.project,null,2)+'\n');fs.writeFileSync(path.join(out,'T01-ornament.svg'),r.svg+'\n');fs.writeFileSync(path.join(out,'T01-results.json'),JSON.stringify({results:r.results,trace:r.trace},null,2)+'\n');console.log(out,r.results);
