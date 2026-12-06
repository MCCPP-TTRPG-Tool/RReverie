// Node 22+; trusted application only.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'../C04/T04-project.json'),'utf8');const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Radial,Preset,MandalaSVG,fixture){
const cp=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{if(!v)throw Error(m)},out=[];
const base=Project.parse(fixture).p;
const selected=base.geometry.layers[0],candidate=Radial.edit(selected,{opacity:.4});ok(selected.opacity!==candidate.opacity,'original changed');out.push({id:'AU01',result:'pure layer candidate can be produced without mutating original'});
let err=[];for(const patch of [{opacity:2},{count:99}])try{Radial.edit(selected,patch)}catch(e){err.push(e.message)}ok(err.length===2&&err[0]===err[1],'diagnostic');out.push({id:'AU02',result:'different invalid fields yield same generic message',errors:err});
const extra=Radial.edit(selected,{unexpected:1});ok(extra.unexpected===1,'extra field');const invalid=cp(base);invalid.geometry.layers[0]=extra;let rejected=false;try{Project.encode(invalid)}catch(e){rejected=true;}ok(rejected,'project accepted');out.push({id:'AU03',result:'layer edit accepts unknown field that project validator refuses'});
const preset={schema:'rreverie.preset/1',kind:'layer',data:Object.fromEntries(Object.entries(candidate).filter(([k])=>k!=='id'))};const pre=JSON.stringify(base),p=Preset.candidate(preset,base);ok(JSON.stringify(base)===pre&&p.geometry.layers.find(l=>l.id===base.geometry.selected).opacity===.4,'preset');out.push({id:'AU04',result:'preset candidate validates copy and preserves original; no commit service required for candidate construction'});
const a=cp(base),b=cp(base);a.geometry.layers[0].opacity=.5;b.geometry.layers[1].opacity=.6;Project.encode(a);Project.encode(b);ok(b.geometry.layers[0].opacity===base.geometry.layers[0].opacity,'baseline');out.push({id:'AU05',result:'two independently valid full snapshots from same base; replacing first with second loses first edit; project validator does not compare document revisions'});
const before=JSON.stringify(base);const svg=MandalaSVG.render([candidate]);ok(svg.includes('opacity="0.4"')&&JSON.stringify(base)===before,'preview');out.push({id:'AU06',result:'isolated static candidate render possible; no shared preview/commit token demonstrated'});
return out;
}
console.log(JSON.stringify(Function(core+'\n'+run.toString()+'\nreturn run(Project,Radial,Preset,MandalaSVG,'+JSON.stringify(fixture)+');')(),null,2));
