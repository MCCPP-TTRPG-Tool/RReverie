from pathlib import Path
from playwright.sync_api import sync_playwright, expect
D=Path(__file__).parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def click(id):p.locator('#'+id).click()
 def layer(shape,count,radius,scale,phase,fill,stroke,**extra):
  p.locator('#g-shape').select_option(shape)
  for k,v in dict(count=count,radius=radius,scale=scale,phase=phase,fill=fill,stroke=stroke,**extra).items():p.locator('#g-'+k).fill(str(v))
  click('g-apply')
 def capture(name, layers):
  p.goto("about:blank");p.set_content((D/'index.html').read_text());p.locator('[data-workspace=mandala]').click();click('g-show')
  for i,l in enumerate(layers):
   if i:click('layer-add')
   layer(**l)
  click('author-render');expect(p.locator('#author-image svg g')).to_have_count(len(layers));p.locator('#author-image').screenshot(path=str(D/(name+'.png')))
  with p.expect_download() as d:click('project-save')
  d.value.save_as(D/(name+'.json'));print(name,'PASS',len(layers),'layers',flush=True)
 capture('T01-botanical',[dict(shape='petal',count=6,radius=.45,scale=.32,phase=0,fill='#72836b',stroke='#495b44'),dict(shape='petal',count=6,radius=.23,scale=.23,phase=30,fill='#b8a07e',stroke='#71604e'),dict(shape='disk',count=1,radius=0,scale=.12,phase=0,fill='#8c6854',stroke='#655344')])
 capture('T02-rosette',[dict(shape='annulus',count=1,radius=0,scale=.78,phase=0,fill='#a9a08c',stroke='#6c685c',inner=.83),dict(shape='polygon',count=8,radius=.48,scale=.17,phase=22.5,fill='#a18a6f',stroke='#6c685c',sides=4),dict(shape='rosette',count=1,radius=0,scale=.31,phase=0,fill='#748078',stroke='#505b54',sides=8,e=.22)])
 assert not errors,errors
 b.close()
