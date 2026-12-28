from pathlib import Path
from playwright.sync_api import sync_playwright
Path("screens").mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (1440, 360):
        page = browser.new_page(viewport={"width":width,"height":940})
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(Path("index.html").resolve().as_uri())
        value=lambda:page.input_value("#result")
        assert len(value())==20
        if width==360:
            page.click("#theme")
        page.screenshot(path=f"screens/{width}.png",full_page=True)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.click("#pin")
        assert value().isdigit() and len(value())==6
        page.click("#readable")
        assert not set(value()).intersection("0O1Il|")
        page.click("#mask")
        assert value()=="•"*20
        page.click("#mask")
        page.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined})")
        page.click("#copy")
        page.wait_for_selector("#status:has-text('Selected')")
        page.click("#clear")
        assert value()==""
        for box in page.locator("#groups input").all():
            box.uncheck()
        assert not value() and page.is_disabled("#copy")
        assert not errors
