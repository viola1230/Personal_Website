"""Run after build. Pass a static or DDEV home URL as the first argument."""
import os, sys
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:3100/"
sizes=[(320,568),(390,844),(680,820),(681,820),(767,1024),(768,1024),(844,390),
       (900,900),(901,768),(1024,768),(1119,720),(1120,719),(1120,720),(1440,900)]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=['--no-sandbox'])
    pg=browser.new_page(reduced_motion="reduce")
    errors=[]
    pg.on("pageerror",lambda e:errors.append(str(e)))
    pg.set_default_timeout(6000)
    def click(selector):
        pg.locator(selector).first.click()
    def check(width,height):
        pg.set_viewport_size(dict(width=width,height=height))
        pg.wait_for_timeout(120)
        issues=pg.evaluate("""()=>{
          const $=s=>document.querySelector(s), box=s=>$(s).getBoundingClientRect();
          const issues=[],w=innerWidth;
          if(document.documentElement.scrollWidth>w)issues.push('overflow');
          const nav=[...document.querySelectorAll('nav a,nav button')].map(el=>el.getBoundingClientRect()).filter(r=>r.width);
          if(nav.some((r,i)=>r.width<44||r.height<44||r.left<0||r.right>w+1||nav.slice(i+1).some(
            t=>r.right>t.left&&t.right>r.left&&r.top<t.bottom&&r.bottom>t.top)))issues.push('nav');
          for(const frame of document.querySelectorAll('.frame'))
            if(getComputedStyle(frame).display==='grid'&&getComputedStyle(frame).gridTemplateColumns.split(' ').length!==(w>=768?12:4))issues.push('grid');
          if($('#portrait')){
            if(box('#byline a').bottom>innerHeight)issues.push('work CTA');
            if(Math.abs(box('#portrait').height-box('#top').height)>1)issues.push('canvas');
            if(Number(getComputedStyle($('#track')).getPropertyValue('--visible'))!==(w<681?1:w<=900?2:w<1120?3:4))issues.push('cards');
          }
          return issues;
        }""")
        assert not issues,(pg.url,width,height,issues)
    pg.goto(url,wait_until="networkidle")
    assert pg.locator("html").get_attribute("data-theme")=="light"
    for en in [False,True]:
        for w,h in sizes:check(w,h)
        click('#language')
        pg.wait_for_function("document.body.dataset.lang==="+("'zh'" if en else "'en'"))
        pg.wait_for_load_state('networkidle')
    print('Bilingual layout OK',url)
    click('#byline a[href="#work"]')
    pg.wait_for_timeout(200)
    gap=pg.evaluate("document.querySelector('#work').getBoundingClientRect().top-document.querySelector('#mast').getBoundingClientRect().bottom")
    assert abs(gap-16)<2,gap
    click('[data-move="-1"]')
    assert pg.locator('#index').inner_text().split(' / ')[0]==pg.locator('#index').inner_text().split(' / ')[1]
    click('[data-move="1"]')
    click('[data-filter="image"]')
    click('#track [data-card="rain"]')
    pg.locator('dialog#viewer').wait_for(state='visible')
    assert pg.locator('#viewer [data-close]').evaluate("e=>e===document.activeElement")
    pg.go_back()
    pg.locator('#viewer').wait_for(state='hidden')
    pg.wait_for_selector('[data-card="rain"]:focus')
    click('[data-filter="all"]')
    click('#agents [data-select="2"]')
    click('#agents [data-select="3"]')
    click('#agents [data-case]')
    pg.wait_for_url('**/work/spadenoir/**')
    click('[data-steps="boards"] [data-select="2"]')
    click('[data-steps="boards"] [data-open="mood"]')
    pg.keyboard.press('Escape')
    pg.locator('#viewer').wait_for(state='hidden')
    click('main [data-return]')
    pg.wait_for_selector('#agents [data-select="3"][aria-pressed="true"]')
    click('#luna a[href*="handoff"]')
    pg.wait_for_selector('#handoff')
    click('#handoff [data-select="all"]')
    assert pg.locator('[data-panel]:visible').count()==4
    click('[data-case]')
    pg.wait_for_selector('#launch')
    click('#launch [data-delta="1"]')
    assert pg.locator('#launch [data-count]').inner_text().startswith('2 /')
    click('#style-toggle');pg.reload()
    assert pg.locator('html').get_attribute('data-theme')=='dark'
    for slug in ['spadenoir','lunawell','workspace']:
        pg.goto(url+'work/'+slug+'/?lang=en',wait_until='networkidle')
        assert pg.locator('html').get_attribute('lang')=='en'
        for w,h in [sizes[0],sizes[1],sizes[5],sizes[-1]]:check(w,h)
    check(390,844)
    click('#menu-open')
    click('#menu a[href*="contact"]')
    pg.wait_for_url('**#contact')
    assert pg.locator('a[href^="mailto:"]').count()==1
    assert not errors, errors
    print("PASS keyboard, navigation, image viewer, filters, steps, deep links and theme")
    browser.close()
