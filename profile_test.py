import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH'))
 page=b.new_page(viewport={'width':390,'height':740},is_mobile=True,has_touch=True,reduced_motion='reduce')
 page.set_default_timeout(8000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("localStorage['kk-arena-v2']=JSON.stringify({stars:Array(12).fill(3),games:23,wins:15,draws:2,boxes:199})")
 page.goto('http://localhost:8066/')
 page.wait_for_function('navigator.serviceWorker.controller!==null')
 page.context.set_offline(True)
 page.reload()
 def tap(q): page.locator(q).tap()
 page.wait_for_timeout(600)
 tap('#profile')
 page.wait_for_timeout(400)
 assert page.locator('dd').all_inner_texts()[:6]==['23','%65','15','2','6','199']
 tap('[data-tab="1"]')
 assert page.locator('.earnedBadge').count()==3
 tap('[data-tab="2"]')
 assert page.locator('.wonCup').count()==1
 tap('.profileEdit')
 page.set_viewport_size(dict(width=320,height=480))
 tap('[data-avatar="6"]')
 tap('[data-frame="3"]')
 page.fill('#nickname','Doğan')
 tap('button[type="submit"]')
 page.reload()
 tap('#profile')
 assert page.locator('.profileEdit strong').inner_text()=='Doğan'
 assert page.locator('#profile .rim3 img').get_attribute('src')=='rivals/6.webp'
 tap('.profileEdit')
 page.fill('#nickname','Kanka')
 tap('#discard')
 assert page.locator('.profileEdit strong').inner_text()=='Doğan'
 for t in range(3):
  tap('[data-tab="'+str(t)+'"]')
  assert page.evaluate('career.scrollWidth<=career.clientWidth')
 tap('.profileClose')
 tap('#focus')
 assert '13' in page.locator('#arenaName').inner_text()
 assert not errors, errors
 print('PASS offline profile, legacy, tabs, edit, reload, discard, map')
