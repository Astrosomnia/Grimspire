"""Optional offline browser checks. Run after npm run build with Playwright Python."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'dist/Grimspire-Traverse.html').as_uri()
errors = []

def visit(browser, width, height, touch=False):
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch,
                            is_mobile=touch, reduced_motion="reduce")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("request",lambda req: errors.append(req.url) if req.url.startswith('http') else None)
    page.goto(url + '#seed=7')
    page.locator('#busy').wait_for(state='hidden', timeout=20000)
    assert page.locator('#place').inner_text() == 'Mercy Crossing'
    return page

def layout(p,w,h):
    p.set_viewport_size(dict(width=w, height=h))
    p.wait_for_timeout(100)
    bad=p.evaluate("""() => [...document.querySelectorAll('button,input,h1')].filter(el=>{
      const b=el.getBoundingClientRect()
      return b.width>0 && (b.left<0||b.top<0||b.bottom>innerHeight+.5||b.right>innerWidth+.5 ||
       !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)) && el.tagName!=='H1')
    }).map(e=>e.id)""")
    assert not bad, (w,h,bad)

def seed(p,n):
    p.locator('#seed').fill(str(n))
    p.locator('#seed').press('Enter')

def pose(p, condition):
    p.wait_for_function("""() => {
        const [i,x,y,grounded,cuts] = (document.querySelector('#world').dataset.pose||'').split(',').map(Number)
        return """+condition+"}",timeout=12000)

def cut_and_land(p,touch=False):
    # These viewports show the entire height. The narrow phone camera starts on actor 0.
    press=lambda btn: p.locator(btn).tap() if touch else p.locator(btn).click()
    pose(p,"i===0 && x===472 && y===428 && grounded && cuts===0")
    press('#cut')
    box=p.locator('#world').bounding_box()
    scale=box['height']/900
    x=box['x']+min(472*scale,box['width']*.5)
    y=box['y']+344*scale
    (p.touchscreen.tap if touch else p.mouse.click)(x,y)
    pose(p,"i===0 && x===472 && y===268 && grounded && cuts===1")
    if touch:
        press('#rebuild')
    else:
        # A tap in the identical hole cannot move the edge or count as a new edit.
        p.mouse.click(x,y)
        assert 'solid edge' in p.locator('#feedback').inner_text()
        p.mouse.click(x-73*scale,y+160*scale)
        pose(p,"cuts===2")
        p.keyboard.press('r')
    pose(p,"x===472 && y===428 && grounded && cuts===0")
    assert p.locator('#cut').get_attribute('aria-pressed')=='false'

def run():
    with sync_playwright() as pw:
        path=os.environ.get('CHROMIUM')
        flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader']
        b=pw.chromium.launch(executable_path=path,args=flags)
        p=visit(b,1080,600)
        assert p.locator('body').get_attribute('data-renderer')=='three'
        cut_and_land(p)
        p.keyboard.down('ArrowRight')
        pose(p,"x>483")
        p.keyboard.up('ArrowRight')
        p.keyboard.press('Space')
        pose(p,"y>452 && !grounded")
        p.keyboard.press('Space')
        pose(p,"!grounded && document.querySelector('#boost').classList.contains('empty')")
        pose(p,"grounded")
        p.keyboard.press('x')
        pose(p,'i===1')
        p.keyboard.press('r')
        pose(p,'i===0 && x===472')
        print('Movement, double jump, switch, breach, landing and reset passed.')
        p.locator('#terrain').click()
        mask=lambda: p.evaluate("document.querySelector('#mask').toDataURL()")
        first=mask()
        seed(p,6)
        assert first!=mask()
        p.locator('#back').click()
        assert p.locator('#seed').input_value()=='7' and first==mask()
        p.locator('#forward').click()
        assert p.locator('#place').inner_text()=='Harrow Bastion'
        p.locator('#roll').click()
        reroll=p.locator('#seed').input_value()
        assert p.url.endswith('#seed='+reroll)
        p.reload()
        p.locator('#busy').wait_for(state='hidden')
        assert p.locator('#seed').input_value()==reroll
        seed(p,4294967296)
        assert '4294967295' in p.locator('#feedback').inner_text()
        seed(p,0)
        assert p.locator('#place').inner_text()=='Ember Hollow'
        p.locator('#in').click()
        assert p.locator('#scale').inner_text()=='135%'
        p.locator('#scale').click()
        p.keyboard.press('h')
        assert p.locator('#restore').is_visible()
        p.keyboard.press('Escape')
        assert p.locator('#hide').is_visible()
        for w,h in [(1440,810),(1280,720),(1100,850),(1024,768),(961,610),(900,500),(844,390),(668,375),(568,320)]:
            layout(p,w,h)
        p.close()
        print('Desktop and landscape, terrain round trip, input, history, reload and zoom passed.')
        p=visit(b,390,844,True)
        for w,h in [(320,568),(360,640),(412,920),(768,1024),(390,844)]:layout(p,w,h)
        assert p.locator('#map').is_visible()
        cut_and_land(p,True)
        touch=p.context.new_cdp_session(p)
        def point(btn,id):
            b=p.locator(btn).bounding_box()
            return dict(x=b['x']+b['width']/2,y=b['y']+b['height']/2,id=id)
        move=point('#right',1)
        touch.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[move]))
        pose(p,'x>481')
        touch.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[move,point('#boost',2)]))
        pose(p,'!grounded && y>452')
        touch.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        p.locator('#swap').tap()
        pose(p,'i===1')
        p.locator('#rebuild').tap()
        pose(p,'i===0 && x===472')
        print('Touch breach, landing, reset, simultaneous walk/jump and switch passed.')
        digest=lambda: p.evaluate("document.querySelector('#map').toDataURL()")
        original=digest()
        p.locator('#map').tap(position={'x':20,'y':40})
        assert original!=digest()
        p.locator('#in').tap()
        assert p.locator('#scale').inner_text()=='135%'
        p.locator('#terrain').tap()
        assert p.locator('#mask').is_visible()
        p.locator('#roll').tap()
        p.locator('#back').tap()
        assert p.locator('#seed').input_value()=='7'
        print('Touch emulation, overview, terrain toggle, zoom, reroll and back passed.')
        b.close()
        b=pw.chromium.launch(executable_path=path,args=['--disable-webgl'])
        p=visit(b,900,600)
        assert p.locator('body').get_attribute('data-renderer')=='static'
        cut_and_land(p)
        seed(p,2)
        assert p.locator('#place').inner_text()=='Martyr’s Isles'
        b.close()
        print('WebGL-off fallback passed.')
        assert not errors,errors
        print('No page errors, console errors or external requests.')

if __name__=='__main__':run()
