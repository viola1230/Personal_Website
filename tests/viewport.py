"""Run with Python Playwright against an existing static preview or WordPress homepage."""
import os
import sys
from playwright.sync_api import sync_playwright

sizes = [
    (320,568), (360,640), (375,667), (390,844), (414,896), (600,800),
    (767,1024), (768,1024), (900,740), (1024,768), (1120,700),
    (1280,720), (1440,900), (1920,1080),
]
url = sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:3100/"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--disable-webgl"])
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror",lambda exc:errors.append(str(exc)))
    page.goto(url,wait_until="networkidle")
    for width,height in sizes:
        page.set_viewport_size({"width":width,"height":height})
        for lang in ["zh","en"]:
            page.wait_for_timeout(100)
            issues = page.evaluate("""()=>{
                const box=s=>document.querySelector(s).getBoundingClientRect();
                const issues=[];
                const nav=[...document.querySelectorAll('header a,header button,header time')].map(e=>e.getBoundingClientRect());
                if (!nav.every((r,i)=>r.left>=0&&r.right<=innerWidth+1&&nav.slice(i+1).every(
                    s=>s.top>=r.bottom||s.bottom<=r.top||s.left>=r.right||s.right<=r.left))) issues.push('nav');
                if (document.documentElement.scrollWidth>innerWidth) issues.push('overflow');
                if (document.querySelector('#portrait') && ['width','height'].some(
                    key=>Math.abs(box('#portrait')[key]-box('#top')[key])>1)) issues.push('portrait size');
                if (box('#status,#portrait-tools').top<box('#top a[href="#work"]').bottom || box('#status,#portrait-tools').bottom>innerHeight) issues.push('height');
                if ([...document.querySelectorAll('#status [data-en],#portrait-tools button')].some(
                    e=>e.getBoundingClientRect().right>box('#style-toggle').left)) issues.push('style');
                if ([...document.querySelectorAll('.studio-line')].some(e=>e.getBoundingClientRect().left<0)) issues.push('studio');
                if ([...document.querySelectorAll('.frame')].some(
                    e=>getComputedStyle(e).gridTemplateColumns.split(' ').length!==(innerWidth>=768?12:4))) issues.push('tracks');
                return issues;
            }""")
            assert not issues, (width,height,lang,issues)
            page.locator("#language").click()
    assert page.locator("#collaboration").get_attribute("data-scene")=="done"
    page.locator('#top a[href="#work"]').click()
    for chapter in ["02","01"]:
        page.locator('#stack a[href="#case-'+chapter+'"]').click()
        page.wait_for_timeout(150)
        offset=page.locator('#case-'+chapter).evaluate("e=>e.getBoundingClientRect().top-parseFloat(getComputedStyle(e).scrollMarginTop)")
        assert abs(offset)<2,offset
    page.locator('header a[href="#method"]').click()
    page.locator('#stack').wait_for(state='hidden')
    page.locator('header a[href="#contact"]').click()
    page.evaluate("scrollTo(0,document.body.scrollHeight)")
    for mode in ["light","dark"]:
        page.locator("#style-toggle").click()
        page.locator('[data-mode="'+mode+'"]').click()
        assert page.locator("#styles").is_hidden()
        page.wait_for_timeout(300)
        assert page.evaluate("""()=>['color','backgroundColor'].every(prop=>
            getComputedStyle(document.querySelector('header'))[prop]===getComputedStyle(document.querySelector('footer'))[prop])""")
    assert not errors, errors
    browser.close()
    print("Passed", len(sizes), "viewport sizes in both languages, anchor navigation and footer contrast.")
