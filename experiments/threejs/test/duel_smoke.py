"""Run after npm run build with Python Playwright and Chromium installed."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'dist/Grimspire-Duel.html').as_uri()
errors = []

def visit(browser, mode='local', mobile=False):
    w,h = (390,844) if mobile else (1280,720)
    page=browser.new_page(viewport=dict(width=w,height=h),is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda msg: errors.append(msg.text) if msg.type=='error' else None)
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    page.goto(url+'#seed=7&mode='+mode)
    page.locator('#busy').wait_for(state='hidden')
    wait(page,'1,0,play,100,110,0')
    assert page.locator('#name').text_content()=='Mercy Crossing'
    return page

def wait(p,state):
    p.wait_for_function("state=>document.getElementById('world').dataset.match===state",arg=state,timeout=40000)

def pose(p,condition):
    p.wait_for_function("""() => {
        const [x,y,grounded,move]=(document.querySelector('#world').dataset.pose||'').split(',').map(Number)
        return """+condition+"}",timeout=14000)

def layout(p,w,h):
    p.set_viewport_size(dict(width=w,height=h))
    p.wait_for_timeout(140)
    errors=p.evaluate("""()=>[...document.querySelectorAll('button,input,#overview,h1')].filter(e=>{
      const r=e.getBoundingClientRect()
      return r.width>0 && (r.x<-.5||r.y<-.5||r.bottom>innerHeight+.5||r.right>innerWidth+.5||
        e.tagName!=='H1'&&!e.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)))
    }).map(e=>e.id)""")
    assert not errors,(w,h,errors)

def duel(p):
    p.keyboard.press('Enter')
    wait(p,'2,1,play,100,75,1')
    for angle,power,state in [(30,92,'3,0,play,100,75,1'),(28,93,'4,1,play,100,23,2'),
                              (24,99,'5,0,play,47,23,3'),(57,99,'5,0,won,47,0,4')]:
        for field,n in [('angle',angle),('power',power)]:
            p.locator('#'+field).fill(str(n))
        p.locator('#fire').click()
        wait(p,state)
    p.locator('#end').wait_for(state='visible')
    assert p.locator('#result').inner_text()=='Ash Legion wins'
    p.locator('#rematch').click()
    wait(p,'1,1,play,110,100,0')
    assert p.locator('#seed').input_value() in ('','7')
    print('Shared device duel, five turns, victory and alternating rematch passed.')

def touch(p):
    for w,h in [(320,568),(360,640),(412,920),(768,1024),(390,844)]:layout(p,w,h)
    p.locator('#overview').tap(position=dict(x=300,y=37))
    c=p.context.new_cdp_session(p)
    def point(id,button):
        r=p.locator('#'+button).bounding_box()
        return dict(id=id,x=r['x']+r['width']*.5,y=r['y']+r['height']*.5)
    def send(event,points):
        c.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=points))
    send('Start',[dict(id=1,x=110,y=341)])
    send('Move',[dict(id=1,x=181,y=270)])
    send('End',[])
    assert p.locator('#angle').input_value()=='45'
    assert int(p.locator('#power').input_value()) in (87,88)
    right=point(1,'right')
    send('Start',[right])
    pose(p,'x>481 && move<380')
    send('Start',[right,point(2,'jump')])
    pose(p,'!grounded && y>454')
    send('End',[])
    pose(p,'grounded')
    p.locator('#flip').tap()
    assert 'west' in p.locator('#flip').get_attribute('class')
    p.locator('#mode').tap()
    p.locator('#solo').tap()
    p.locator('#begin').tap()
    pose(p,'x===472 && y===428')
    p.locator('#fire').tap()
    wait(p,'2,1,play,100,75,1')
    assert p.locator('#fire').is_disabled()
    wait(p,'3,0,play,46,75,2')
    assert p.locator('#fire').is_enabled()
    print('Emulated touch, drag, two-finger movement, mode switch, CPU movement and counter passed.')

def run():
    with sync_playwright() as pw:
        path=os.environ.get('CHROMIUM')
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader']
        b=pw.chromium.launch(executable_path=path,args=args)
        p=visit(b)
        assert p.locator('body').get_attribute('data-renderer')=='three'
        for w,h in [(1440,810),(1152,752),(960,540),(844,390),(668,375),(568,320),(1280,720)]: layout(p,w,h)
        p.keyboard.press('t')
        assert p.locator('#mask').is_visible()
        p.keyboard.press('t')
        p.keyboard.press('ArrowUp')
        assert p.locator('#angle').input_value()=='34'
        p.keyboard.press('ArrowDown')
        p.keyboard.press('Escape')
        p.locator('#seed').fill('4294967296')
        p.locator('#begin').click()
        assert p.locator('#error').is_visible()
        p.locator('#return').click()
        duel(p)
        p.close()
        p=visit(b,mobile=True)
        touch(p)
        b.close()
        b=pw.chromium.launch(executable_path=path,args=['--disable-webgl'])
        p=visit(b)
        assert p.locator('body').get_attribute('data-renderer')=='flat'
        p.locator('#fire').click()
        wait(p,'2,1,play,100,75,1')
        p.locator('#menu').click()
        p.locator('#seed').fill('2')
        p.locator('#begin').click()
        wait(p,'1,0,play,100,110,0')
        assert p.locator('#name').text_content()=='Martyr’s Isles'
        b.close()
        assert not errors,errors
        print('WebGL-off match, ward change and offline checks passed.')

if __name__=='__main__': run()
