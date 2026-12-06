from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright, expect
D=Path(__file__).parent
# Original synthetic architectural image, not a photograph.
im=Image.new('RGB',(640,480),'#c5c9bb');d=ImageDraw.Draw(im)
for i in range(8):
 x=i*80;d.rectangle((x,170,x+68,479),fill=['#a69a7e','#848e80','#c4ad89'][i%3]);d.rectangle((x+18,215,x+49,310),fill='#485b58');d.line((x,170,x+68,100),fill='#766c59',width=8)
d.polygon([(0,480),(320,260),(640,480)],fill='#b5a58b');im.save(D/'source.png')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def click(i):p.locator('#'+i).click()
 def work(w):p.locator('[data-workspace='+w+']').click()
 def save(n):
  with p.expect_download() as dl:click('project-save')
  dl.value.save_as(D/(n+'.json'))
 def shot(i,n):p.locator('#'+i).screenshot(path=str(D/(n+'.png')))
 p.set_content((D/'index.html').read_text());work('kaleidoscope');p.locator('#lens-file').set_input_files(str(D/'source.png'));expect(p.locator('#lens-status')).to_contain_text('numeric sampling ready');click('lens-show');p.locator('#l-count').fill('5');p.locator('#l-zoom').fill('1.4');click('lens-apply');click('author-render');expect(p.locator('#author-image canvas')).to_be_visible();shot('author-image','T03-a');p.locator('#l-rotation').fill('35');click('lens-apply');click('author-render');shot('author-image','T03-b');assert (D/'T03-a.png').read_bytes()!=(D/'T03-b.png').read_bytes();save('T03');print('T03 PASS synthetic image, two alternatives',flush=True)
 work('reader');passage='Rain fell across the roofs. The cooper closed his shutters. Beyond the wall, the trees disappeared into the mist.';p.locator('#draft').fill(passage);click('apply');click('show-reading');p.locator('#reader-font').select_option('serif');p.locator('#reader-line').select_option('2');expect(p.locator('#reading')).to_have_text(passage);shot('reading','T04-plain');click('reader-manual');p.locator('#seg-mode').select_option('sentences');click('seg-next');expect(p.locator('#seg-unit')).to_have_text('The cooper closed his shutters.');shot('reader-deck','T04-manual');save('T04');print('T04 PASS conventional and sentence navigation',flush=True)
 work('composition');click('c-show');p.locator('#c-target').select_option('layer-1');click('c-add');click('author-render');expect(p.locator('#author-image svg')).to_be_visible();shot('author-image','T05-art');shot('composition-preview','T05-passage');save('T05');p.keyboard.press('Escape');expect(p.locator('#author-image')).to_be_hidden();assert not errors,errors;print('T05 PASS association, static image, neutral interruption',flush=True);b.close()
