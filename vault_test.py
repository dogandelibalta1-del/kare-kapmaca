"""Browser-only storage recovery tests, using an isolated temporary profile."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"))
    page=browser.new_page(reduced_motion='reduce',viewport=dict(width=390,height=740))
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.set_default_timeout(12000)
    page.add_init_script("""if(!localStorage.seeded){
      localStorage.seeded=1;
      localStorage['kk-arena-v2']=JSON.stringify({stars:[3,2],games:4,wins:3,frame:4,nickname:"Deneme"});
      localStorage['kk-chests-v1']=JSON.stringify({count:1,day:19000});
    }""")
    page.goto("http://localhost:8066/")
    page.wait_for_selector("#profile .rim4")
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    page.context.set_offline(True)
    assert page.locator('#focus').inner_text().endswith(" 3")
    page.evaluate("""()=>{localStorage['kk-arena-v2']='{"stars":[3,3,3,3]}';localStorage['kk-chests-v1']='{}'}""")
    page.reload()
    page.wait_for_selector("#profile .rim4")
    assert page.locator('#focus').inner_text().endswith(" 3")
    assert page.evaluate("""async()=>{
      const {openVault}=await import('./vault.js');
      const a=await openVault(localStorage,()=>{}), b=await openVault(localStorage,()=>{});
      await a.flush();
      try{await b.flush();return false}catch{return true}
    }""")
    def corrupt(names):
        page.evaluate("""names=>new Promise((resolve,reject)=>{
          const req=indexedDB.open('kare-kapmaca-local');
          req.onsuccess=()=>{
            const tx=req.result.transaction('records','readwrite'),s=tx.objectStore('records');
            tx.oncomplete=()=>{req.result.close();resolve()};
            tx.onabort=()=>reject(tx.error);
            const key=s.get('key');
            key.onsuccess=()=>{if(key.result.extractable)tx.abort()};
            for(const n of names){
              const read=s.get(n);
              read.onsuccess=()=>{
                const packet=read.result;
                new Uint8Array(packet.body)[0]^=1;
                s.put(packet,n)
              }
            }
          }
        })""",names)
    for names in [["main"],["main","copy"]]:
        corrupt(names)
        page.reload()
        page.wait_for_selector("#profile .rim4")
        assert "yedekten" in page.locator("#warning").inner_text()
    page.evaluate("()=>{const now=Date.now();Date.now=()=>now+86400000}")
    page.locator("#daily").click()
    assert "duraklatıldı" in page.locator("#calendar").inner_text()
    page.locator("#collect").click()
    corrupt(["main","copy","previous"])
    for _ in range(2):
        page.reload()
        page.wait_for_selector("#warning")
        assert "doğrulanamadı" in page.locator("#warning").inner_text()
    assert not errors,errors
    print("PASS migration, old data isolation, conflict, recovery, clock pause, read-only failure")
