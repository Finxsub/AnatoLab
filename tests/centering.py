"""Measure the selected bone's rendered position after keyboard and chip actions."""
import shutil
from playwright.sync_api import expect, sync_playwright


def highlighted_box(canvas):
    return canvas.evaluate("""canvas => {
        const {width:w,height:h}=canvas
        const pixels=canvas.getContext('2d').getImageData(0,0,w,h).data
        let left=w,right=0,top=h,bottom=0
        for(let i=0;i<w*h;i++){
            if(pixels[4*i]<=1.5*pixels[4*i+1])continue
            const x=i%w,y=Math.floor(i/w)
            left=Math.min(left,x);right=Math.max(right,x)
            top=Math.min(top,y);bottom=Math.max(bottom,y)
        }
        return [(left+right)/2/w,(top+bottom)/2/h,(bottom-top)/h]
    }""")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-webgl'])
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    page.goto('http://127.0.0.1:3000/')
    page.click('[data-act=browse]')
    page.click('#categories [data-val=Bones]')
    page.click('#list [data-val="Pectoral girdle"]')
    for bone in ('Clavicle', 'Scapula'):
        page.get_by_label('Select '+bone, exact=True).check()
    pane = page.locator('#stage .comparePane')
    canvas = pane.locator('canvas')
    chip = pane.locator('[title="Inspect Scapula"]')
    chip.click()
    page.wait_for_timeout(600)
    x, y, height = highlighted_box(canvas)
    assert abs(x-.5)<.07 and abs(y-.5)<.07 and height>.55, (x,y,height)
    for key, axis, sign in [('ArrowLeft',0,1), ('ArrowRight',0,-1),
                            ('ArrowUp',1,1), ('ArrowDown',1,-1)]:
        before = highlighted_box(canvas)
        page.keyboard.press(key)
        page.wait_for_timeout(300)
        after = highlighted_box(canvas)
        assert (after[axis]-before[axis])*sign > .02, (key,before,after)
    pane.get_by_label('Pan view left').click()
    page.wait_for_timeout(250)
    pane.get_by_label('Zoom out').click()
    page.wait_for_timeout(300)
    assert highlighted_box(canvas)[2] < height*.9
    chip.click()
    page.wait_for_timeout(600)
    expect(pane.locator('.partCard h3')).to_have_text('Scapula')
    assert highlighted_box(canvas) == [x,y,height]
    browser.close()
    print('Structure centering and four-way pan passed')
