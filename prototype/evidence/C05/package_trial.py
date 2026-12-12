import hashlib, io, json, pathlib, shutil, tempfile, zipfile, struct, zlib

def digest(b): return hashlib.sha256(b).hexdigest()
def png(red):
    def chunk(t,b): return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',2,2,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(bytes([0,red,0,0,255,0,255,0,255,0,0,0,255,255,255,255,255,255])))+chunk(b'IEND',b'')

def safe(name):
    if not name or '\\' in name or ':' in name or any(p in ('','.','..') for p in name.split('/')): raise ValueError('unsafe path')
    return name

def resolve(root, entry):
    p=(root/safe(entry['path'])).resolve()
    if not p.is_relative_to(root.resolve()): raise ValueError('outside root')
    if not p.is_file(): return 'missing'
    b=p.read_bytes()
    return 'verified' if len(b)==entry['size'] and digest(b)==entry['sha256'] else 'mismatch'

def unpack(blob, root):
    with zipfile.ZipFile(io.BytesIO(blob)) as z:
        infos=z.infolist(); seen=set(); total=0
        for i in infos:
            n=safe(i.filename); total+=i.file_size
            if n in seen or i.is_dir() or (i.external_attr>>16)&0o170000==0o120000 or i.file_size>4096 or total>8192 or len(infos)>8: raise ValueError('archive policy')
            seen.add(n)
        for i in infos:
            p=root/i.filename; p.parent.mkdir(parents=True,exist_ok=True); p.write_bytes(z.read(i))

def archive(items):
    b=io.BytesIO()
    with zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:
        for n,data in items: z.writestr(zipfile.ZipInfo(n,date_time=(2026,12,6,0,0,0)),data,compress_type=zipfile.ZIP_DEFLATED)
    return b.getvalue()

def run():
    a,b=png(255),png(17); assert a!=b and digest(a)!=digest(b)
    entry={'id':'motif-1','version':1,'path':'assets/motif.png','size':len(a),'sha256':digest(a),'mediaType':'image/png','width':2,'height':2}
    manifest={'schema':'study.asset-manifest/1','assets':[entry]}; m=json.dumps(manifest,sort_keys=True).encode(); results={}
    with tempfile.TemporaryDirectory() as tmp:
        root=pathlib.Path(tmp); original=root/'original'; (original/'assets').mkdir(parents=True); (original/entry['path']).write_bytes(a); (original/'manifest.json').write_bytes(m)
        moved=root/'relocated'; shutil.move(original,moved); assert resolve(moved,entry)=='verified'; results['AP02']='real directory relocation verified'
        results['AP04']={'a':digest(a),'b':digest(b),'sizeA':len(a),'sizeB':len(b)}
        (moved/entry['path']).write_bytes(b); assert resolve(moved,entry)=='mismatch'; results['AP05']='replacement refused'; (moved/entry['path']).unlink(); assert resolve(moved,entry)=='missing'; results['AP06']='missing explicitly reported'
        blob=archive([('manifest.json',m),(entry['path'],a)]); dest=root/'extracted'; unpack(blob,dest); assert resolve(dest,entry)=='verified'; assert json.loads((dest/'manifest.json').read_bytes())==manifest
        results['AP07']={'manifestBytes':len(m),'directoryPayloadBytes':len(m)+len(a),'archiveBytes':len(blob),'archiveVerified':True,'manifestOnlyMissing':resolve(root/'empty',entry)=='missing'}
        derivative={'sourceSha256':digest(a),'operation':'exact-copy-control','outputSha256':digest(a)}; assert derivative['sourceSha256']==derivative['outputSha256']; results['AP08']=derivative
        rejected=[]
        for name,items in [('traversal',[('../escape',b'x')]),('absolute',[('/escape',b'x')]),('windows',[('C:\\escape',b'x')]),('oversized',[('asset',b'x'*4097)]),('aggregate',[(str(i),b'x'*3000) for i in range(3)])]:
            try: unpack(archive(items),root/'bad'); raise AssertionError(name)
            except ValueError: rejected.append(name)
        assert len(rejected)==5; results['AP09']=rejected
    return {'results':results,'manifest':manifest,'scope':'Python filesystem and ZIP study only; no native loader, PNG decode, consumer import, hardened extraction or performance proof. AP08 exact-copy provenance control, not transformed output.'}
if __name__=='__main__': print(json.dumps(run(),indent=2))
