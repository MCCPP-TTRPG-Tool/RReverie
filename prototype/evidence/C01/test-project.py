from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import json
p=Path(__file__).parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(accept_downloads=True); errors=[]; page.on('pageerror',lambda e:errors.append(str(e))); page.on('dialog',lambda d:d.accept()); page.set_content((p/'index.html').read_text())
 def save():
  with page.expect_download() as dl:page.locator('#project-save').click()
  return json.loads(dl.value.path().read_text())
 def load(x):page.locator('#project-file').set_input_files({'name':'project.json','mimeType':'application/json','buffer':json.dumps(x).encode()})
 page.locator('#draft').fill('The rain stopped. The cup was empty.');page.locator('#apply').click();page.locator('#reader-manual').click();page.locator('#seg-next').click();page.locator('[data-workspace=mandala]').click();page.locator('#layer-add').click();page.locator('#g-rate').fill('6');page.locator('#g-rate-apply').click();page.locator('#time-step').click();page.locator('[data-workspace=kaleidoscope]').click();page.locator('#lens-chart').click();page.locator('[data-workspace=composition]').click();page.locator('#c-show').click();page.locator('#c-target').select_option('lens:1');page.locator('#c-add').click();orig=save();assert orig['geometry']['cursor']==1 and len(orig['geometry']['layers'])==2 and orig['composition']['cues'][0]['target']=='lens:1'
 page.locator('#c-clear').click();load(orig);expect(page.locator('#project-status')).to_contain_text('Project restored');assert save()==orig
 bad=json.loads(json.dumps(orig));bad['geometry']['layers'][0]['count']=99;load(bad);expect(page.locator('#project-status')).to_contain_text('Open refused');assert save()==orig
 bad=json.loads(json.dumps(orig));bad['schema']='unknown';load(bad);expect(page.locator('#project-status')).to_contain_text('Open refused');assert save()==orig
 missing=json.loads(json.dumps(orig));missing['lens']['asset']={'kind':'png','label':'absent.png','width':8,'height':4};load(missing);expect(page.locator('#project-status')).to_contain_text('missing media');assert save()==missing;page.locator('#c-show').click();expect(page.locator('#c-reason')).to_have_text('Associated source unavailable');page.locator('[data-workspace=kaleidoscope]').click();page.locator('#lens-chart').click();assert save()['lens']['identity']==2
 assert not errors,errors; print('PASS: roundtrip, invalid field, version, missing asset, replacement identity, no page errors');b.close()
