// Node 22+; trusted application only. Supply original pinned story file with CRLF preserved.
const fs=require('node:fs'),path=require('node:path');if(!process.argv[2])throw Error('Usage: node trial-t04.cjs <pinned-story.md> [index.html]');const story=fs.readFileSync(process.argv[2],'utf8'),app=fs.readFileSync(process.argv[3]||path.resolve(__dirname,'../../index.html'),'utf8'),fixture=fs.readFileSync(path.join(__dirname,'T02-project.json'),'utf8');const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>m[1]!=='workspace-shell').map(m=>m[2]).join('\n');
function run(Project,Segments,Composition,TimedReader,fixture,story){
 const ok=(v,m)=>{if(!v)throw Error(m)},results=[];
 const spans=[[70,95],[328,437],[829,916],[1126,1146]],expected=['She was counting candles.','First came the impact, a sharp report against the stone. Then several smaller noises as the pieces scattered.','The bowl had been painted with flowering branches, its rim decorated in blue and green.','She fetched a broom.'];
 for(let i=0;i<spans.length;i++)ok(story.slice(...spans[i])===expected[i],'Pinned source span mismatch '+i);
 results.push('PASS four prior T27 CRLF source spans revalidated');
 // Exact contiguous opening excerpt, title retained; no rewriting. Ends after broom sentence.
 const source=story.slice(0,spans[3][1]);ok(new TextEncoder().encode(source).length===source.length,'ASCII prefix');
 const p=Project.parse(fixture).p;p.state.workspace='composition';Object.assign(p.state,{source,draft:source,revision:2});p.reader.anchor={revision:2,offset:0};p.composition.anchor={revision:2,offset:0};
 const d=Segments.build(source,2),ids=p.geometry.layers.map(l=>l.id),targets=['layer-1','layer-2','layer-3','neutral'];
 p.composition.cues=spans.map(([offset],i)=>({revision:2,offset,target:targets[i]}));
 const q=Project.parse(Project.encode(p)).p;ok(q.state.source===source&&q.state.draft===source,'Source mutation');results.push('PASS exact opening excerpt and CRLF preserved through project roundtrip');
 const resolve=(offset,enabled=true)=>Composition.resolve(q.composition.cues,d,{revision:2,offset},ids,enabled);
 ok(resolve(0).target==='neutral','Before cue');for(let i=0;i<spans.length;i++){ok(d.words.some(w=>w.start===spans[i][0]),'Word boundary');ok(resolve(spans[i][0]).target===targets[i],'Cue mismatch');}
 results.push('PASS initial neutral and all four source-position anchors');
 const timing=[];for(const rate of [120,240,360])for(const mode of ['words','phrases']){
 const units=d[mode],index=Segments.locate(d,mode,{revision:2,offset:spans[2][0]});ok(index>=0,'Missing unit');let elapsed=0;for(let j=0;j<index;j++)elapsed+=TimedReader.dwell(units[j],rate,0);ok(resolve(spans[2][0]).target==='layer-3','Rate changed association');timing.push({rate,mode,unitIndex:index,logicalStartMs:elapsed,explicitAnchor:spans[2][0],unitStart:units[index].start,target:resolve(spans[2][0]).target});}
 results.push('PASS explicit AH3 anchor retains association across three rates and two groupings; unit starts separately recorded');
 ok(resolve(spans[0][0]).target==='layer-1'&&resolve(spans[2][0],false).target==='neutral','Reverse seek/off');results.push('PASS reverse seek and independent visual suppression');
 return {project:q,results,timing,spans:spans.map(([start,end],i)=>({start,end,target:targets[i]}))};
}
const r=Function(core+'\n'+run.toString()+'\nreturn run(Project,Segments,Composition,TimedReader,'+JSON.stringify(fixture)+','+JSON.stringify(story)+');')();const out=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rreverie-c04-t04-'));fs.writeFileSync(path.join(out,'T04-project.json'),JSON.stringify(r.project,null,2)+'\n');fs.writeFileSync(path.join(out,'T04-results.json'),JSON.stringify({results:r.results,timing:r.timing,spans:r.spans},null,2)+'\n');console.log(out,r.results);
