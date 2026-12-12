from pathlib import Path
from copy import deepcopy
import json, hashlib
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).parent
base=json.loads((root/'baseline.json').read_text())
p=deepcopy(base)
# Agent-authored variation, no GUI geometry edits.
p['geometry']['layers'][0].update(shape='polygon',sides=5,count=5,mirror=False,fill='#637c88',stroke='#465966')
p['geometry']['layers'][1].update(shape='rosette',sides=5,count=5,fill='#b9a477')
p['geometry']['layers'][2].update(fill='#805d50')
(root/'agent-project.json').write_text(json.dumps(p,indent=2)+'\n')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(accept_downloads=True); page.set_default_timeout(5000); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept()); page.set_content((root/'index.html').read_text())
 def load(x,ok=True):
  page.locator('#project-file').set_input_files({'name':'project.json','mimeType':'application/json','buffer':json.dumps(x).encode()});expect(page.locator('#project-status')).to_contain_text('Project restored' if ok else 'Open refused')
 def save():
  with page.expect_download() as dl:page.locator('#project-save').click()
  return json.loads(dl.value.path().read_text())
 def render():
  page.locator('#g-show').click();page.locator('#author-render').click();svg=page.locator('#author-image svg');expect(svg).to_be_visible();return svg.evaluate('(e)=>e.outerHTML')
 load(p); assert save()==p; a=render();page.locator('#author-image').screenshot(path=str(root/'agent-art.png'));load(p); c=render();assert a==c; print('PASS direct JSON authoring, exact roundtrip, repeated SVG equality',hashlib.sha256(a.encode()).hexdigest(),flush=True)
 for key,value in [('count',99),('fill','not-a-color')]:
  bad=deepcopy(p);bad['geometry']['layers'][0][key]=value;load(bad,False);print(key,page.locator('#project-status').inner_text(),flush=True);assert save()==p
 assert not errors,errors
 print('PASS invalid inputs rejected atomically; no browser page errors',flush=True);b.close()
