"""Run against the local static server with Python Playwright and Chromium."""
import shutil
import sys
from playwright.sync_api import expect, sync_playwright


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    # While the module awaits metadata, a tap should open Compare once ready.
    pending = []
    page.route("**/bones.json", lambda route: pending.append(route))
    with page.expect_request("**/bones.json"):
        page.goto("http://127.0.0.1:3000/", wait_until="domcontentloaded")
    tab = page.locator("nav [data-act=compare]")
    tab.tap()
    expect(tab).to_have_attribute("aria-busy", "true")
    pending[0].continue_()
    expect(page.locator("#compare")).to_be_visible(timeout=15000)
    page.locator(".exitCompare").click()
    expect(page.locator("#busy")).to_be_hidden(timeout=20000)
    page.click("[data-act=search]")
    page.fill("#modal input", "Radius")
    page.locator("#results button").first.click()
    expect(page.locator("#info h1")).to_have_text("Radius")
    page.click("nav [data-act=compare]")
    a, b = page.locator(".comparePane").all()
    picker = page.locator("#structurePicker")

    def add(pane, *names):
        pane.locator(".addModel").click()
        for name in names:
            picker.locator("input[type=search]").fill(name)
            picker.get_by_text(name, exact=True).click()
        picker.get_by_text("Done", exact=True).click()
        expect(pane.locator("canvas")).to_be_visible(timeout=15000)

    def pixels(pane):
        # Wait for the final high-resolution pass after a drag or resize.
        page.wait_for_timeout(300)
        return pane.locator("canvas").screenshot()

    expect(a.locator(".structure")).to_have_text("Radius")
    add(a, "Ulna", "Biceps brachii", "Median nerve")
    add(b, "Elbow joint", "Radial nerve")
    expect(a.locator(".structure")).to_have_count(4)
    expect(b.locator(".structure")).to_have_count(2)
    original_a, original_b = pixels(a), pixels(b)
    a.get_by_text("Ulna", exact=True).click()
    expect(a.locator(".structure[aria-pressed=true]")).to_have_text("Ulna")
    expect(a.locator(".partCard h3")).to_have_text("Ulna")
    expect(a.locator(".partCard")).to_contain_text("Articulations")
    assert pixels(a) != original_a
    assert pixels(b) == original_b
    a.locator(".structure").filter(has_text="Median nerve").click()
    expect(a.locator(".partCard")).to_contain_text("Roots")
    a.locator(".structure").filter(has_text="Biceps brachii").click()
    expect(a.locator(".partCard")).to_contain_text("Origin")
    expect(a.locator(".partCard")).to_contain_text("Radial tuberosity")
    expect(a.locator(".attachment:visible")).to_have_count(2)
    # Track a projected attachment, independently of toolbar hover styles.
    pixels(a)
    dot = a.locator(".attachment").first
    start_y = dot.bounding_box()["y"]
    a.get_by_label("Pan view up").click()
    page.wait_for_function("(y) => document.querySelector('.attachment').getBoundingClientRect().y > y + 10", arg=start_y)
    a.get_by_label("Pan view down").click()
    page.wait_for_function("(y) => Math.abs(document.querySelector('.attachment').getBoundingClientRect().y - y) < 1", arg=start_y)
    # Editing a model should preserve the current inspection and camera.
    add(a, "Humerus")
    expect(a.locator(".partCard h3")).to_have_text("Biceps brachii")
    expect(a.locator(".structure[aria-pressed=true]")).to_have_text("Biceps brachii")
    a.get_by_label("Remove Humerus").click()
    expect(a.locator(".attachment:visible")).to_have_count(2)
    a.locator(".dismissPart").click()
    page.click(".linkViews")
    before = pixels(b)
    a.locator("canvas").press("Shift+ArrowRight")
    assert pixels(b) != before
    page.click(".matchScale")
    before = pixels(b)
    a.get_by_label("Zoom in").click()
    assert pixels(b) != before
    a.get_by_label("Remove Ulna").click()
    expect(a.locator(".structure")).to_have_count(3)
    page.set_viewport_size({"width": 390, "height": 844})
    assert b.bounding_box()["y"] > a.bounding_box()["y"]
    page.click(".layoutSwitch button:first-child")
    expect(b).to_be_hidden()
    page.click(".layoutSwitch button:last-child")
    expect(b.locator(".structure")).to_have_count(2)
    a.locator(".clearModel").click()
    expect(a.locator("canvas")).to_be_hidden()
    add(a, "Anterior cruciate ligament", "Knee joint")
    b.locator(".addModel").click()
    picker.locator("select").select_option(label="Selected")
    expect(picker.locator("input:checked")).to_have_count(2)
    page.keyboard.press("Escape")
    expect(picker).to_be_hidden()
    page.keyboard.press("Escape")
    expect(page.locator("#compare")).to_be_hidden()
    expect(page.locator("#info h1")).to_have_text("Radius")
    # Removing a model part or clearing Model A must update library state.
    count = page.locator("#selectionCount")
    expect(count).to_have_text("2 selected")
    page.locator("#stage .clearModel").click()
    expect(count).to_be_disabled()
    expect(page.locator("#info h1")).to_be_visible()
    page.set_viewport_size({"width": 1280, "height": 820})
    page.click('[data-act=browse]')
    page.get_by_label("Select Radius", exact=True).check()
    page.get_by_label("Select Ulna", exact=True).check()
    page.click('#categories [data-val="Muscles"]')
    page.click('#list [data-val="Anterior arm"]')
    page.get_by_label("Select Biceps brachii", exact=True).check()
    expect(count).to_have_text("3 selected")
    expect(page.locator("#stage .structure")).to_have_text(["Radius", "Ulna", "Biceps brachii"])
    expect(page.locator("#stage .comparePane canvas")).to_be_visible()
    expect(page.locator("#viewport")).to_be_hidden()
    page.locator("#stage").get_by_label("Remove Biceps brachii").click()
    expect(page.get_by_label("Select Biceps brachii", exact=True)).not_to_be_checked()
    page.click('#categories [data-val="Bones"]')
    expect(page.get_by_label("Select Ulna", exact=True)).to_be_checked()
    page.get_by_label("Select Ulna", exact=True).uncheck()
    expect(count).to_have_text("1 selected")
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#stage .browseSelection").tap()
    page.locator('#categories [data-val="Nerves"]').tap()
    page.locator('#list [data-val="Brachial plexus"]').tap()
    page.get_by_label("Select Median nerve", exact=True).tap()
    expect(count).to_have_text("2 selected")
    # Regression: the mobile drawer used to cover the Compare tab.
    page.locator("nav [data-act=compare]").tap()
    expect(page.locator("#compare")).to_be_visible()
    expect(a.locator(".structure")).to_have_text(["Radius", "Median nerve"])
    expect(b.locator(".structure")).to_have_count(2)
    page.locator(".exitCompare").tap()
    expect(page.locator("#stage .structure")).to_have_count(2)
    count.tap()
    expect(page.locator("#compare")).to_be_visible()
    page.locator(".exitCompare").tap()
    page.locator("#stage .clearModel").tap()
    page.locator("nav [data-act=atlas]").tap()
    page.locator('.systemGrid [data-val="2"]').click()
    expect(page.locator(".systemGrid [aria-pressed=true]")).to_have_text("Skeletal")
    page.locator(".regionPicker > summary").click()
    page.locator('.zoneGrid [data-val="Upper limb"]').click()
    expect(page.locator(".zoneGrid [aria-pressed=true]")).to_have_text("Upper limb")
    page.locator(".studyLinks > summary").click()
    page.locator(".quickStudy").get_by_text("Shoulder joint").click()
    page.get_by_role("button", name="Quick revision").click()
    expect(page.locator("#info .factMode [aria-pressed=true]")).to_have_text("Quick revision")
    page.locator("#info").get_by_text("Movements", exact=True).click()
    expect(page.locator("#info .stack")).to_be_visible()
    # Test picks on actual rendered geometry, independent of the chip controls.
    page.set_viewport_size({"width": 1360, "height": 840})
    page.click("#expand")
    atlas = page.locator("#viewport canvas")
    before = atlas.screenshot()
    page.locator("#rail").get_by_label("Pan view up").click()
    assert atlas.screenshot() != before
    page.locator("#rail").get_by_label("Pan view down").click()
    expect(page.locator("body")).to_have_class("wide")
    page.click("#expand")
    page.click("nav [data-act=compare]")
    for pane in (a, b):
        pane.locator(".clearModel").click()
    add(a, "Biceps brachii")
    add(b, "Elbow joint")
    pixels(a)
    a.locator("canvas").tap(position={"x": 331, "y": 218})
    expect(a.locator(".partCard h3")).to_have_text("Biceps brachii")
    expect(a.locator(".partCard")).to_contain_text("Insertion")
    b.locator("canvas").click(position={"x": 311, "y": 78})
    expect(b.locator(".partCard h3")).to_have_text("Humerus")
    box = b.locator("canvas").bounding_box()
    page.mouse.move(box["x"] + 150, box["y"] + 80)
    page.mouse.down()
    page.mouse.move(box["x"] + 260, box["y"] + 100, steps=4)
    page.mouse.up()
    expect(b.locator(".partCard h3")).to_have_text("Humerus")
    expect(a.locator(".partCard h3")).to_have_text("Biceps brachii")
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--disable-webgl"] if "--cpu" in sys.argv else ["--enable-unsafe-swiftshader"],
        )
        check(browser.new_page(has_touch=True, viewport={"width": 1280, "height": 820}))
        browser.close()
        print("Comparison checks passed")
