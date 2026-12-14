"""Run against a local static server using playwright and CHROME_PATH."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
    page = b.new_page(viewport={'width':390,'height':760},is_mobile=True,has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(6000)
    page.goto('http://localhost:8066/')
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    page.context.set_offline(True)
    page.reload()
    page.wait_for_selector('#focus')
    assert page.locator('.node:disabled').count()==99
    def tap(q):page.locator(q).tap()
    tap('#focus')
    assert page.locator('#matchup').is_visible()
    tap('#dismiss')
    assert not page.locator('#matchup').is_visible()
    tap('#focus')
    assert page.locator('.miniature rect').count()==9
    tap('#playArena')
    tap('#skip')
    def layout():
        for w,h in [(320,480),(320,568),(375,667),(390,740),(430,932),(844,390),(568,320)]:
            page.set_viewport_size(dict(width=w,height=h))
            page.wait_for_timeout(120)
            bounds=page.evaluate("""()=>{const f=document.querySelector('#boardFrame').getBoundingClientRect(),b=document.querySelector('footer').getBoundingClientRect(),a=document.querySelector('#gameScreen');return [f.width,f.height,f.top,f.bottom,b.bottom,a.scrollWidth,a.scrollHeight]}""")
            x,y,t,u,v,sw,sh=bounds
            assert abs(x-y)<0.01 and x>145 and t>=0 and max(u,v,sh)<=h+1 and sw<=w+1,(w,h,bounds)
        page.set_viewport_size(dict(width=390,height=740))
        page.wait_for_timeout(300)
    layout()
    tap('#auto')
    tap('#begin')
    assert page.locator("#coach,.tipEdge").count()==0
    layout()
    def point(x,y):
        return page.evaluate('([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(document.querySelector("#board").getScreenCTM());return [p.x,p.y]}',[x,y])
    page.touchscreen.tap(*point(37,16))
    page.wait_for_selector('.preview',state='attached')
    tap('#restart')
    page.wait_for_timeout(1050)
    assert page.locator('#board line').count()==24
    assert page.locator('#bombN').inner_text()=='1/1'
    tap('#begin')
    assert page.locator("#coach,.tipEdge").count()==0
    page.mouse.move(*point(16,16));page.mouse.down();page.mouse.move(*point(16,58));page.mouse.up()
    page.wait_for_function("document.querySelectorAll('#board line[stroke-width=\"6.4\"]').length===2")
    page.wait_for_timeout(370)
    for _ in range(24):
        page.wait_for_function("""()=>document.querySelector('#panel').open||document.querySelector('#status').textContent==='Sıra sende'""",timeout=25000)
        if page.locator('#panel').is_visible():break
        page.wait_for_timeout(360)
        pt=page.evaluate("""()=>{const l=document.querySelector('#board line[stroke-dasharray]'),p=new DOMPoint((l.x1.baseVal.value+l.x2.baseVal.value)/2,(l.y1.baseVal.value+l.y2.baseVal.value)/2).matrixTransform(l.getScreenCTM());return [p.x,p.y]}""")
        page.touchscreen.tap(*pt)
        page.wait_for_timeout(235)
    assert page.locator('#again').is_visible()
    tap('#exit')
    tap('#profile')
    assert page.locator('dd').first.inner_text()=='1'
    tap('.profileClose')
    page.evaluate("""async()=>{
      const {openVault}=await import('./vault.js'),{load,save}=await import('./save.js');
      const storage=await openVault(localStorage,()=>{}),d=load(storage);
      d.stars=Array(99).fill(2).concat(0);save(d,storage);await storage.flush()
    }""")
    page.reload()
    tap('#focus')
    tap('#playArena')
    assert page.locator('#board .sparkle').count()==6
    assert 'Büyük Kale' in page.locator('#level').inner_text()
    layout()
    tap('#auto')
    page.wait_for_timeout(480)
    page.screenshot(path='/tmp/finalboard.png')
    tap('#begin')
    assert page.locator("#coach,.tipEdge").count()==0
    layout()
    assert not errors,errors
    print('PASS offline, full match, tap, drag, restart during preview, 28 viewport checks, final unlock')
