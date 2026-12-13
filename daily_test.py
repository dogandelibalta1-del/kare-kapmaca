"""Run with Playwright against a local server on port 8066."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
    page=browser.new_page(viewport=dict(width=390,height=740),is_mobile=True,has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(7000)
    page.add_init_script("const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[Date.now()]))}static now(){return RealDate.now()+Number(sessionStorage.offset||0)*86400000}}")
    page.goto("http://localhost:8066/")
    page.wait_for_function("navigator.serviceWorker.controller!==null")
    page.context.set_offline(True)
    page.reload()
    def tap(q):page.locator(q).tap()
    tap("#daily.ready")
    page.screenshot(path="/tmp/calendar.png")
    tap("#collect")
    page.wait_for_timeout(950)
    page.screenshot(path="/tmp/reward.png")
    tap("#collect")
    page.wait_for_selector("#calendar",state="hidden")
    page.reload()
    page.wait_for_selector("#profile .rim4")
    tap("#daily")
    assert page.locator("#collect").inner_text()=="Haritaya dön"
    tap("#collect")
    page.set_viewport_size(dict(width=320,height=480))
    for day in range(2,8):
        page.evaluate("n=>sessionStorage.offset=n",day-1)
        page.reload()
        tap("#daily")
        tap("#collect")
        page.wait_for_selector(".reveal")
        assert page.locator(".week .owned").count()==day
        assert page.evaluate("calendar.scrollWidth<=calendar.clientWidth")
        tap("#collect")
        page.wait_for_selector("#calendar",state="hidden")
    page.reload()
    page.wait_for_selector("#profile .rim10")
    tap("#daily")
    assert "tamam" in page.locator("#calendar h3").inner_text()
    tap("#collect")
    tap("#profile")
    tap(".profileEdit")
    assert page.locator("[data-frame]").count()==11
    tap("[data-frame='8']")
    tap("button[type='submit']")
    assert page.locator("#profile .rim8").count()==1
    assert not errors,errors
    print("PASS offline 7 rewards, duplicate protection, small screen, profile, reload")
