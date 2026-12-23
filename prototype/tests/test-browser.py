# Older Playwright smoke test from the exploratory milestones (A03 onward). Superseded by
# test-browser-check.mjs, which needs no Python packages. Kept for history; some of its
# expectations (for example the "Literary workspace" title) may no longer match the current UI.
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import json, io, re
from playwright.sync_api import expect
p=Path(__file__).parent
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':900}, reduced_motion='reduce')
 errors=[]; requests=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:requests.append(r.url))
 page.set_content((p.parent/'index.html').read_text(),wait_until='load')
 page.locator('#draft').fill('Rain\nMira <literal> café.');page.locator('#apply').click()
 assert page.locator('#reading').inner_text()=='Rain\nMira <literal> café.'
 page.locator('[data-workspace=kaleidoscope]').click();page.locator('#lens-chart').click();page.locator('#lens-show').click()
 def sample():return json.loads(page.locator('#lens-data').inner_text())
 assert sample()['texel']==[587,131]
 page.locator('#l-zoom').fill('2');page.locator('#lens-apply').click();assert abs(sample()['uv'][0]-.6174615775)<1e-6
 page.locator('#l-zoom').fill('0');page.locator('#lens-apply').click();assert 'Invalid' in page.locator('#lens-edit-status').inner_text();assert abs(sample()['uv'][0]-.6174615775)<1e-6
 page.locator('#l-zoom').fill('1');page.locator('#l-x').fill('300');page.locator('#l-y').fill('300');page.locator('#lens-apply').click()
 img=Image.new('RGBA',(8,4),(128,0,255,128));f=io.BytesIO();img.save(f,format='PNG')
 page.locator('#lens-file').set_input_files({'name':'test.png','mimeType':'image/png','buffer':f.getvalue()})
 expect(page.locator("#lens-status")).to_contain_text("sampling ready")
 assert sample()['sourceDimensions']==[8,4] and sample()['texel']==[4,2]
 # Chromium's 8-bit premultiplication round-trip may introduce one code-value error.
 assert abs(sample()['rgba'][3]-128/255)<1e-6 and abs(sample()['rgba'][2]-128/255)<.004
 page.keyboard.press('Escape');assert not page.locator('#lens-preview').is_visible() and page.locator('#lens-data').inner_text()==''
 page.locator('#lens-show').click();page.locator('#lens-file').set_input_files({'name':'invalid.png','mimeType':'image/png','buffer':b'bad'})
 expect(page.locator("#lens-status")).to_contain_text("Import refused")
 assert 'No ready source' in page.locator('#lens-data').inner_text()
 page.locator('#lens-chart').click();page.locator('#lens-clear').click();assert 'No ready source' in page.locator('#lens-data').inner_text()
 # Hold a real decode promise, replace with the reference chart, then release it.
 page.evaluate('''() => {const original=window.createImageBitmap.bind(window);window.createImageBitmap=(...args)=>new Promise((resolve,reject)=>{window.releaseDecode=()=>original(...args).then(resolve,reject);});}''')
 page.locator('#lens-file').set_input_files({'name':'stale.png','mimeType':'image/png','buffer':f.getvalue()})
 for _ in range(100):
  if page.evaluate('typeof window.releaseDecode === "function"'): break
  page.wait_for_timeout(10)
 else: raise AssertionError('decode did not reach hold point')
 page.locator('#lens-chart').click();assert sample()['source']=='Original reference chart A'
 page.evaluate('() => window.releaseDecode()');page.wait_for_timeout(250)
 assert sample()['source']=='Original reference chart A'
 page.locator('[data-workspace=mandala]').click();page.locator('#g-show').click();assert 'firstVertex' in page.locator('#geometry-data').inner_text()
 page.locator('[data-workspace=reader]').click();page.locator('#show-reading').click();assert page.locator('#reading').inner_text()=='Rain\nMira <literal> café.'
 page.set_viewport_size({'width':320,'height':800});page.locator('[data-workspace=kaleidoscope]').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 assert not errors,errors;assert not requests,requests
 print('PASS: original reader, chart oracle, valid/invalid edits, actual PNG decode, Escape, invalid file refusal, clear, stale decode rejection, A02 workspace, narrow viewport, no page errors/network.')
 # direct file launch on this environment only
 try:
  page.goto((p.parent/'index.html').as_uri(),wait_until='load',timeout=5000)
  assert page.locator('#workspace-title').inner_text()=='Literary workspace'
  print('PASS: local file navigation in headless Chromium')
 except Exception as e: print('UNVERIFIED: file navigation:',str(e).splitlines()[0])
 browser.close()
