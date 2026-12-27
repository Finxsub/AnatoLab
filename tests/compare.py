"""Run against the local static server with Python Playwright and Chromium."""
import shutil
import sys
from playwright.sync_api import expect, sync_playwright


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto("http://127.0.0.1:3000/")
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
    assert pixels(a) != original_a
    assert pixels(b) == original_b
    page.click(".linkViews")
    before = pixels(b)
    a.locator("canvas").press("ArrowRight")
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
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--disable-webgl"] if "--cpu" in sys.argv else ["--enable-unsafe-swiftshader"],
        )
        check(browser.new_page(viewport={"width": 1280, "height": 820}))
        browser.close()
        print("Comparison checks passed")
