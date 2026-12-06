from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.set_content(Path(__file__).with_name('index.html').read_text());page.locator('#draft').fill('One two three. Four five.');page.locator('#apply').click();page.locator('#preset-toggle').click()
 def download(id):
  with page.expect_download(timeout=3000) as d:
   page.locator(id).click();print(id,page.locator("#preset-status").inner_text(),flush=True)
  result=json.loads(Path(d.value.path()).read_text());page.wait_for_timeout(1100);return result
 def stage(p):
  page.locator('#preset-file').set_input_files({'name':'preset.json','mimeType':'application/json','buffer':json.dumps(p).encode()});expect(page.locator("#preset-status")).to_contain_text("Staged")
 def apply():
  page.locator('#preset-apply').click();assert 'Applied' in page.locator('#preset-status').inner_text(),page.locator('#preset-status').inner_text()
 base=download('#project-save')
 for kind in ['layer','mandala','lens','reader','temporal']:
  print(kind,flush=True);page.locator('#preset-kind').select_option(kind);preset=download('#preset-save');assert preset['kind']==kind and preset['schema']=='rreverie.preset/1';stage(preset);assert download('#project-save')==base;apply();out=download('#project-save');assert out['state']['source']==base['state']['source'];assert out['composition']==base['composition'];assert out['lens']['asset']==base['lens']['asset'];
  if kind=='mandala':assert len(out['geometry']['layers'])==2 and len({x['id'] for x in out['geometry']['layers']})==2
  base=out
 bad={'schema':'rreverie.preset/1','kind':'temporal','data':{'rate':999,'paused':False}}
 page.locator('#preset-file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':json.dumps(bad).encode()});expect(page.locator("#preset-status")).to_contain_text("Open refused");assert page.locator('#preset-apply').is_disabled();assert download('#project-save')==base
 assert not errors,errors;print('PASS: all five preset families save/stage/apply, source and associations preserved, unique appended IDs, invalid input refusal, no page errors');b.close()
