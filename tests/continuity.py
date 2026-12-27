"""Study navigation should keep the atlas and its camera alive."""
import shutil
from playwright.sync_api import expect, sync_playwright


def check(page):
    errors, navigations = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://127.0.0.1:3000/")
    page.on("framenavigated", lambda frame: navigations.append(frame.url))
    expect(page.locator("#busy")).to_be_hidden(timeout=20000)
    page.evaluate("""async () => {
        const src = performance.getEntriesByType('resource').find(r => r.name.includes('/viewer.js'))
        const {cameraState,V} = await import(src.name)
        window.readCamera = cameraState
        window.cameraMoving = () => V.ease
        window.canvasAtStart = document.querySelector('#viewport canvas')
        window.layerAtStart = document.querySelector('.systemGrid')
    }""")
    # Track a short upward movement followed by a larger reversal.
    box = page.locator("#viewport canvas").bounding_box()
    x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x, y - 4)
    page.wait_for_function("readCamera().pitch < 0")
    page.mouse.move(x, y - 100, steps=5)
    page.mouse.up()
    page.wait_for_function("Math.abs(readCamera().pitch + 29) < .01")
    page.mouse.down()
    page.mouse.move(x, y + 10, steps=5)
    page.mouse.move(x, y, steps=2)
    page.mouse.up()
    page.wait_for_function("Math.abs(readCamera().pitch) < .01")
    expect(page.locator("#part")).to_be_empty()
    page.locator("#viewport canvas").press("Shift+ArrowRight")
    page.locator("#rail .panUp").click()
    page.wait_for_function("readCamera().y > 0 && !window.cameraMoving()")
    page.click("#rail [data-act=plus]")
    page.wait_for_function("readCamera().zoom === 1.25")
    camera = page.evaluate("readCamera()")
    assert camera["zoom"] > 1 and camera["y"] > 0 and camera["yaw"] != 0

    def same_view():
        assert not navigations, navigations
        assert page.evaluate("window.canvasAtStart === document.querySelector('#viewport canvas')")
        expect(page.locator("#viewport")).to_be_visible()
        expect(page.locator("#viewport")).to_have_css("opacity", "1")
        assert page.evaluate("readCamera()") == camera

    expect(page.locator("#labelToggle")).to_have_attribute("aria-pressed", "false")
    page.click('.systemGrid [data-val="2"]')
    page.click('.regionPicker > summary')
    page.click('.zoneGrid [data-val="Upper limb"]')
    page.click(".studyLinks > summary")
    assert page.evaluate("window.layerAtStart === document.querySelector('.systemGrid')")
    same_view()
    page.locator(".quickStudy").get_by_text("Shoulder joint").click()
    expect(page.locator("#info h1")).to_have_text("Shoulder joint")
    page.get_by_role("button", name="Quick revision").click()
    page.locator(".tabs").get_by_text("Movements").click()
    page.locator(".stack button").first.click()
    page.click("[data-act=jointOnly]")
    same_view()
    page.locator(".tabs").get_by_text("Must know").click()
    page.click("nav [data-act=compare]")
    page.locator(".comparePane").last.locator(".example").click()
    page.click(".exitCompare")
    expect(page.locator("#info .factMode [aria-pressed=true]")).to_have_text("Quick revision")
    same_view()
    page.click("#info [data-act=back]")
    expect(page.locator(".systemGrid [aria-pressed=true]")).to_have_text("Skeletal")
    expect(page.locator(".regionPicker summary span")).to_have_text("Upper limb")
    expect(page.locator(".studyLinks")).to_have_attribute("open", "")
    page.click("nav [data-act=atlas]")
    page.click("#expand")
    page.click("#expand")
    same_view()
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"),
                                     args=["--disable-webgl"])
        check(browser.new_page(viewport={"width": 1280, "height": 820}))
        browser.close()
        print("Atlas continuity checks passed")
