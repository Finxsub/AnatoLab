"""Vertical controls on the atlas, quiz specimens and scrollable panels."""
import shutil
from playwright.sync_api import expect, sync_playwright


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://127.0.0.1:3000/")
    expect(page.locator("#busy")).to_be_hidden(timeout=20000)

    def scroll(label, selector):
        target = page.locator(selector)
        page.get_by_label(f"Scroll {label} down", exact=True).click()
        assert target.evaluate("el => el.scrollTop") > 0
        page.get_by_label(f"Scroll {label} up", exact=True).click()
        assert target.evaluate("el => el.scrollTop") == 0

    expect(page.locator("#catalog")).to_be_hidden()
    page.click("[data-act=browse]")
    expect(page.locator("#list .entry")).to_have_count(0)
    page.click("#categories [data-val=Muscles]")
    scroll("library", "#list")
    page.click("[data-act=study]")
    page.click('.systemGrid [data-val="3"]')
    page.locator(".studyLinks > summary").click()
    scroll("study panel", "#info")
    page.click("#tools .search")
    page.fill("#modal input", "nerve")
    scroll("dialog", "#modal")
    page.keyboard.press("Escape")
    page.click("nav [data-act=compare]")
    page.locator(".addModel").first.click()
    scroll("structures", ".pickResults")
    page.keyboard.press("Escape")
    page.keyboard.press("Escape")

    # Put the final 3D spotter first in the mixed quiz shuffle.
    page.evaluate("""() => {
        const random = Math.random
        let first = true
        Math.random = () => { if (first) { first = false; return 0 } return .999999 }
        try { document.querySelector('nav [data-act=test]').click() }
        finally { Math.random = random }
    }""")
    spot = page.locator("#spot")
    expect(spot).to_be_visible()
    up = page.locator(".spotView .panUp")
    up.click()
    assert spot.evaluate("el => el.style.transform") == "translateY(12%)"
    page.locator(".spotView .panDown").click()
    assert spot.evaluate("el => el.style.transform") == "translateY(0%)"
    up.hover()
    page.mouse.down()
    page.wait_for_function("document.querySelector('#spot').style.transform === 'translateY(24%)'")
    page.mouse.up()
    released = spot.evaluate("el => el.style.transform")
    page.wait_for_timeout(300)
    assert spot.evaluate("el => el.style.transform") == released
    page.keyboard.press("Escape")

    for width in (1150, 390):
        page.set_viewport_size({"width": width, "height": 740})
        for name in ("Shoulder joint", "Biceps brachii", "Radius", "Median nerve", "Cubital fossa"):
            page.click("#tools .search")
            page.fill("#modal input", name)
            page.locator("#results button").first.click()
            expect(page.locator("#info h1")).to_have_text(name)
            expect(page.locator("#busy")).to_be_hidden(timeout=15000)
            for direction in ("up", "down"):
                page.locator("#rail").get_by_label(f"Pan view {direction}").click()
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--disable-webgl"])
        check(browser.new_page(viewport={"width": 1150, "height": 650}))
        browser.close()
        print("Vertical control checks passed")
