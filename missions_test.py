"""Run against localhost:8066 with Playwright and CHROME_PATH."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
    page=browser.new_page(viewport=dict(width=390,height=740),is_mobile=True,has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(12000)
    page.goto("http://localhost:8066/")
    page.wait_for_function("navigator.serviceWorker.controller!==null")
    page.context.set_offline(True)
    page.reload()
    def tap(q):page.locator(q).tap()
    tap("#tasks")
    assert page.locator(".missionRow").count()==3
    tap("#missions button")
    page.evaluate("""async()=>{
      const {openVault}=await import('./vault.js'),{record,load,save}=await import('./save.js');
      const storage=await openVault(localStorage,()=>{}),d=load(storage);
      for(let i=0;i<3;i++) record(d,{level:0,score:[0,7,1],boxes:[
        {v:1,gold:true},{v:1,gold:true},{v:2,revealed:{type:'bomb'}}]});
      save(d,storage);await storage.flush()
    }""")
    page.reload()
    tap("#tasks")
    page.wait_for_timeout(700)
    assert page.locator(".missionRow.done").count()==3
    assert "1" in page.locator(".medalBox small").inner_text()
    page.screenshot(path="/tmp/mission.png")
    page.set_viewport_size(dict(width=320,height=480))
    assert page.evaluate("missions.scrollWidth<=missions.clientWidth")
    tap("#missions button")
    page.add_init_script("const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[Date.now()]))}static now(){return RealDate.now()+86400000}}")
    page.reload()
    tap("#tasks")
    assert page.locator(".done").count()==0
    assert "1" in page.locator(".medalBox small").inner_text()
    assert not errors,errors
    print("PASS offline missions, medal, 320px layout, new day, reload")
