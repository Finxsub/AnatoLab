"""Laptop workflow for keeping Library open, peeling and restoring meshes."""
import shutil
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--disable-webgl"])
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://127.0.0.1:3000/")
    page.set_default_timeout(15000)
    page.click("#labelToggle")
    page.wait_for_selector("#labels .tag")
    page.click("#stage > .dissection button:first-child")
    page.locator("#labels .tag").first.click()
    page.get_by_label("Restore last hidden structure").click()
    page.keyboard.press("Escape")
    page.click("[data-act=browse]")
    page.click("#categories [data-val=Muscles]")
    page.click('#list [data-val="Anterior arm"]')
    page.locator("#list .entry").get_by_text("Biceps brachii",exact=True).click()
    expect(page.locator("#catalog")).to_be_visible()
    page.get_by_label("Select Biceps brachii",exact=True).check()
    page.get_by_label("Select Brachialis",exact=True).check()
    pane = page.locator("#stage .comparePane")
    canvas = pane.locator("canvas")
    canvas.press("ArrowLeft")
    pane.get_by_label("Structure labels").click()
    expect(pane.locator(".meshTag").first).to_be_visible()
    pane.locator(".structure").filter(has_text="Biceps brachii").click()
    expect(pane.locator(".partCard h3")).to_have_text("Biceps brachii")
    expect(pane.locator(".attachment:visible")).to_have_count(2)
    pane.get_by_label("Hide selected structure").click()
    expect(pane.locator(".structure")).to_have_count(2)
    pane.get_by_label("Restore last hidden structure").click()
    expect(pane.locator(".meshTag").first).to_be_visible()
    assert not errors, errors
    browser.close()
    print("Dissection checks passed")
