// Node 22+, trusted pinned application source only. Characterization, not acceptance.
const fs=require('node:fs'),path=require('node:path');const app=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../../index.html'),'utf8');const core=Array.from(app.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)).filter(m=>['radial-core','mandala-renderer','rreverie-lens','lens-raster'].includes(m[1])).map(m=>m[2]).join('\n');
function run(Radial,MandalaSVG,Lens,LensRaster){
 const ok=(v,m)=>{if(!v)throw Error(m)},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),near=(a,b)=>Math.abs(a-b)<1e-10,results=[];
 const base=Radial.defaults('layer-1'),shape=(x)=>({...base,count:1,mirror:false,radius:0,...x});
 const disk=shape({shape:'disk'}),ann=shape({shape:'annulus',inner:.7});
 ok(eq(Radial.points(disk),Radial.points(ann)),'annulus outer core');
 const path=MandalaSVG.instancePath(ann,Radial.instances(ann)[0],600,600);
 ok((path.match(/M/g)||[]).length===2,'annulus inner contour');
 results.push({id:'G01',observation:'Annulus hole exists only in SVG path construction; Radial.points/instances exposes outer contour only',outerVertices:Radial.points(ann).length,svgContours:2});
 const mirrored={...disk,count:6,mirror:true};const instances=Radial.instances(mirrored);
 ok(instances.length===12&&instances.every(i=>near(i.center[0],0)&&near(i.center[1],0)),'coincident center');
 const bounds=pts=>[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
 const ref=bounds(instances[0].vertices);ok(instances.every(i=>bounds(i.vertices).every((v,j)=>near(v,ref[j]))),'coincident circular bounds');
 results.push({id:'G02',observation:'Centered circular motif expands to 12 coincident geometric disks (up to floating-point tolerance); no stabilizer-aware deduplication',instances:12});
 const clipped=shape({shape:'polygon',sides:4,radius:1,scale:1,cx:1});
 Radial.validate(clipped);const pts=Radial.instances(clipped)[0].vertices.map(p=>Radial.designToPixel(p,600,600,clipped.cx,clipped.cy));const extent=bounds(pts);
 ok(extent[2]>600,'offscreen');results.push({id:'G03',observation:'Valid design extends beyond viewport; no explicit clipping/fit warning in core',extent});
 const a=MandalaSVG.render([disk],600,600),b=MandalaSVG.render([disk],1200,1200);
 ok((a.match(/L/g)||[]).length===(b.match(/L/g)||[]).length&&Radial.points(disk).length===96,'fixed resolution');
 ok(a.includes('fill="#d8d2c5"'),'background');results.push({id:'G04',observation:'Fixed 96-vertex curved motif at both resolutions; mandatory opaque ground; no adaptive tessellation/export alpha option',vertices:96});
 const p={...Lens.defaults(),mode:'none'};const q=[.3,.4];const u=Lens.map(q,800,400,p).uv,v=Lens.map(q,800,400,{...p,phase:90}).uv;
 ok(eq(u,v),'phase inactive');results.push({id:'G05',observation:'Lens phase has no effect in none mode; source rotation is separate parameter'});
 const src=Lens.rgbaSource(2,1,new Uint8ClampedArray([255,0,0,255,0,0,255,255]));
 const low=Lens.sample(src,[.499999,.5]).rgba,high=Lens.sample(src,[.5,.5]).rgba;
 ok(eq(low,[1,0,0,1])&&eq(high,[0,0,1,1]),'nearest seam');results.push({id:'G06',observation:'Nearest sampling produces abrupt texel transition; no interpolation/filter choice',low,high});
 const rgba=new Uint8ClampedArray([200,100,50,0,50,100,200,128]);const alpha=LensRaster.rgba(Lens.rgbaSource(2,1,rgba),p,2,1);
 ok(eq([...alpha.bytes],[0,0,0,0,50,100,200,128]),'alpha normalization');results.push({id:'G07',observation:'Premultiplied linear pipeline discards RGB of fully transparent texels; partial-alpha sample preserved in this fixture',output:[...alpha.bytes],transparent:alpha.transparent,partial:alpha.partial});
 let refused=false;try{LensRaster.rgba(src,p,1025,1)}catch(e){refused=true;}ok(refused&&LensRaster.MAX===1024,'cap');
 Radial.designToPixel([0,0],2048,2048);results.push({id:'G08',observation:'Vector viewport cap 2048; raster cap 1024; no common output capability negotiation'});
 const crop=LensRaster.rgba(src,p,2,1,[0,0,1,1]);ok(crop.transparent===1,'crop transparent');results.push({id:'G09',observation:'Half-open crop and transparent exterior preserved; retain explicit border policy',bytes:[...crop.bytes]});
 const n=5,phi=.27,theta=1.19,fold=Radial.fold(theta,n,true,phi);const mapped=Lens.map([Math.cos(theta),Math.sin(theta)],800,400,{...Lens.defaults(),count:n,phase:phi*180/Math.PI});ok(near(fold,mapped.foldedDegrees*Math.PI/180),'fold agreement');results.push({id:'G10',observation:'Radial fold and lens inverse angle fold agree for this dihedral fixture; forward geometry and inverse sampling remain distinct evaluation paths',foldRadians:fold});
 return results;
}
console.log(JSON.stringify(Function(core+'\n'+run.toString()+'\nreturn run(Radial,MandalaSVG,Lens,LensRaster);')(),null,2));
