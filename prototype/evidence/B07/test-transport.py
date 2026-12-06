from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(reduced_motion='no-preference');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(Path(__file__).with_name('index.html').read_text());page.locator('[data-workspace=mandala]').click();page.locator('#g-show').click()
 page.locator('#visual-play').click();assert 'blocked' in page.locator('#transport-status').inner_text()
 page.locator('#motion-policy').select_option('diagnostic');page.locator('#visual-play').click();page.wait_for_timeout(650);assert float(page.locator('#time-cursor').input_value())>.4;assert page.locator('#motif-sketch').inner_html()==''
 page.locator('#visual-pause').click();t=page.locator('#time-cursor').input_value();page.wait_for_timeout(400);assert page.locator('#time-cursor').input_value()==t
 page.locator('#visual-play').click();page.wait_for_timeout(300);page.locator('#stop-all').click();t=page.locator('#time-cursor').input_value();page.wait_for_timeout(400);assert page.locator('#time-cursor').input_value()==t;assert not page.locator('#geometry-preview').is_visible()
 page.locator('#g-show').click();page.locator('#visual-play').click();page.wait_for_timeout(300);page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(350);t=page.locator('#time-cursor').input_value();page.wait_for_timeout(350);assert page.locator('#time-cursor').input_value()==t
 page.locator('#visual-play').click();assert 'blocked' in page.locator('#transport-status').inner_text();assert not errors,errors
 print('PASS: static default, clock progression, motif suppression during clock run, pause, global stop, reduced motion interruption and refusal; no page errors')
 b.close()
