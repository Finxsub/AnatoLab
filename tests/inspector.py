"""Exercise the same inspector docked in the atlas and in both Compare layouts."""
import shutil
from playwright.sync_api import expect, sync_playwright


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://127.0.0.1:3000/")
    page.click("nav [data-act=compare]")
    a = page.locator(".comparePane").first
    card = a.locator(".partCard")
    canvas = a.locator("canvas")
    grip = card.locator(".grip")
    picker = page.locator("#structurePicker")
    a.locator(".addModel").click()
    for name in ("Humerus", "Scapula", "Biceps brachii", "Knee joint",
                 "Median nerve", "Cubital fossa", "Brachial artery"):
        picker.locator("input[type=search]").fill(name)
        picker.get_by_text(name, exact=True).click()
    picker.locator(".primary").click()
    expect(canvas).to_be_visible(timeout=20000)
    split = page.locator(".splitGrip")
    width = a.bounding_box()["width"]
    split.press("ArrowRight")
    assert a.bounding_box()["width"] > width
    split.press("Enter")
    page.click(".layoutSwitch button:first-child")

    def inspect(name):
        a.locator(f'[title="Inspect {name}"]').click()
        expect(card.locator("h3")).to_have_text(name)

    def drag(handle, dx, dy):
        box = handle.bounding_box()
        x, y = box["x"] + box["width"]/2, box["y"] + box["height"]/2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + dx, y + dy, steps=4)
        page.mouse.up()

    inspect("Humerus")
    expect(grip).to_have_attribute("aria-orientation", "vertical")
    width = canvas.bounding_box()["width"]
    assert width > 0.6 * a.bounding_box()["width"]
    drag(grip, -65, 0)
    assert abs(canvas.bounding_box()["width"] - width + 65) < 2
    grip.press("Enter")
    assert abs(canvas.bounding_box()["width"] - width) < 2
    expect(card.locator(".factItems button")).to_have_count(16)
    label = a.locator(".siteLabel")
    for point in ("Head", "Radial groove", "Head"):
        card.get_by_role("button", name=point, exact=True).click()
        expect(label).to_be_visible()
        expect(label).to_have_text(point)
        expect(card.locator(".factItems ul:visible")).to_have_count(1)
    card.get_by_text("Coronoid and radial fossae", exact=True).click()
    expect(label).to_be_hidden()
    expect(card.locator(".factItems ul:visible")).to_contain_text("Anterior recesses")
    inspect("Scapula")
    card.get_by_text("Spine", exact=True).click()
    expect(label).to_have_text("Spine")
    inspect("Biceps brachii")
    card.locator(".showSite").first.click()
    expect(label).to_have_text("Origin")
    card.get_by_text("Parts", exact=True).click()
    card.get_by_text("Long head", exact=True).click()
    expect(label).to_be_hidden()
    expect(card.locator(".factItems ul:visible")).to_contain_text("intertubercular")
    card.get_by_text("Quick revision").click()
    expect(card.locator("dt")).to_have_text(["Action", "Nerve"])
    inspect("Knee joint")
    expect(card.locator("dt")).to_have_text(["Type", "Movement", "Stability"])
    card.get_by_text("Detailed", exact=True).click()
    card.get_by_text("Surfaces", exact=True).click()
    expect(card.locator("dt", has_text="Surfaces").locator("+ dd li")).to_have_count(3)
    card.get_by_text("Ligaments", exact=True).click()
    card.get_by_text("Anterior cruciate (ACL)", exact=True).click()
    expect(card.locator(".factItems ul:visible")).to_contain_text("translation")
    inspect("Brachial artery")
    expect(card.locator("dt")).to_contain_text(["Location", "Key point"])
    inspect("Median nerve")
    card.get_by_text("Course", exact=True).click()
    expect(card.locator("ol li")).to_have_count(4)
    inspect("Cubital fossa")
    card.get_by_text("Boundaries", exact=True).click()
    expect(card.locator(".factItems button")).to_have_count(5)
    page.click(".exitCompare")
    expect(page.locator("#stage .comparePane")).to_be_visible()
    inspect("Humerus")
    library = page.locator("#library")
    old = library.bounding_box()["width"]
    drag(page.locator(".libraryGrip"), 50, 0)
    assert abs(library.bounding_box()["width"] - old - 50) < 2
    page.set_viewport_size({"width": 390, "height": 844})
    expect(grip).to_have_attribute("aria-orientation", "horizontal")
    height = canvas.bounding_box()["height"]
    drag(grip, 0, -40)
    assert abs(canvas.bounding_box()["height"] - height + 40) < 2
    page.click("nav [data-act=compare]")
    page.click(".layoutSwitch button:last-child")
    expect(split).to_have_attribute("aria-orientation", "horizontal")
    for w, h in ((390, 844), (320, 568), (844, 390), (1024, 768), (1920, 980)):
        page.set_viewport_size({"width": w, "height": h})
        assert a.evaluate("""el => ['.paneBar', '.partHeading', '.factMode', '.partCard'].every(
            selector => {const x=el.querySelector(selector);return x.scrollWidth <= x.clientWidth+1})"""), (w,h)
        assert canvas.bounding_box()["height"] > 60, (w,h)
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--disable-webgl"])
        check(browser.new_page(viewport={"width": 1366, "height": 768}, reduced_motion="reduce"))
        browser.close()
        print("Resizable anatomy inspector checks passed")
