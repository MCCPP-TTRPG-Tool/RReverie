// Node 22+; defaults to current prototype/index.html.
const fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'agent-project.json'),'utf8');
const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Composition,fixture){
const cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{if(!v)throw Error(m)},results=[];
const base=cp(fixture);Object.assign(base.state,{source:'Rain fell. The road glowed.',draft:'Rain fell. The road glowed.',revision:1});base.reader.anchor={revision:1,offset:0};base.composition.anchor={revision:1,offset:0};base.composition.cues=[{revision:1,offset:0,target:'layer-2'},{revision:1,offset:11,target:'layer-3'}];
let cur=Project.parse(JSON.stringify(base)).p;
const tx=edit=>{const p=cp(cur);edit(p);cur=Project.parse(Project.encode(p)).p;};
const unchanged=b=>{for(const k of ['state','reader','lens','composition'])ok(eq(cur[k],b[k]),'Changed '+k);};
const resolve=()=>Composition.resolve(cur.composition.cues,Project.validate(cur).d,cur.composition.anchor,cur.geometry.layers.map(l=>l.id),true);
let b=cp(cur);tx(p=>p.geometry.layers.find(l=>l.id==='layer-2').opacity=.65);b.geometry.layers[1].opacity=.65;ok(eq(cur,b),'Unexpected change');results.push('PASS exact targeted opacity edit');
b=cp(cur);tx(p=>{const g=p.geometry,id='layer-'+g.nextId++;g.layers.push({...g.layers[0],id});g.clocks.push({id,events:cp(g.clocks[0].events)});});ok(eq(cur.geometry.layers.slice(0,3),b.geometry.layers)&&eq(cur.geometry.clocks.slice(0,3),b.geometry.clocks)&&cur.geometry.layers.at(-1).id==='layer-4'&&cur.geometry.nextId===5,'Insertion');unchanged(b);results.push('PASS insertion retains existing IDs, clocks and cues');
b=cp(cur);tx(p=>{p.geometry.layers.reverse();p.geometry.clocks.reverse();});ok(resolve().target==='layer-2'&&eq(cur.geometry.layers,[...b.geometry.layers].reverse())&&eq(cur.geometry.clocks,[...b.geometry.clocks].reverse()),'Reorder');unchanged(b);results.push('PASS reorder retains cue target and clock pairing');
b=cp(cur);tx(p=>{p.geometry.layers=p.geometry.layers.filter(l=>l.id!=='layer-2');p.geometry.clocks=p.geometry.clocks.filter(c=>c.id!=='layer-2');});ok(resolve().target==='neutral'&&resolve().reason==='Associated source unavailable'&&cur.geometry.nextId===5,'Removal');unchanged(b);results.push('PASS removed target retained as unavailable cue, neutral fallback');
for(const [name,edit] of [['duplicate ID',p=>p.geometry.layers[1].id=p.geometry.layers[0].id],['clock mismatch',p=>p.geometry.clocks.reverse()],['invalid multi-edit',p=>{p.geometry.layers[0].opacity=.4;p.geometry.layers[1].count=99;}],['allocator regression',p=>p.geometry.nextId=4]]){b=cp(cur);let refused=false;try{tx(edit)}catch(e){refused=true;}ok(refused&&eq(cur,b),name);results.push('PASS refusal: '+name);}
return {results,final:cur};
}
console.log(JSON.stringify(Function(core+'\n'+run.toString()+'\nreturn run(Project,Composition,JSON.parse('+JSON.stringify(fixture)+'));')(),null,2));
