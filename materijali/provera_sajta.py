"""Browser checks for the integrated web edition after npm run build."""
from pathlib import Path
from tempfile import TemporaryDirectory
from sys import argv
import re
from playwright.sync_api import sync_playwright
from pypdf import PdfReader

base = argv[1].rstrip('/') if len(argv)>1 else 'http://127.0.0.1:8080'
root = Path(__file__).parent
hub = '/materijali-za-stampanje'
topic = '/matematika/3-razred/nejednacine'
generator = '/generator-vezbi'
errors = []


def check(browser, temp):
    p = browser.new_page(viewport={'width':375,'height':812})
    p.set_default_timeout(5500)
    p.on('pageerror', lambda exc: errors.append(str(exc)))
    p.on('request',lambda req: errors.append('unexpected analytics') if 'posthog.com' in req.url else None)
    p.goto(base+hub)
    p.wait_for_selector('#find')
    p.fill('#find','nejednacine 3. razred')
    assert p.locator('#results a').first.get_attribute('href') == topic, p.inner_text('#results')
    p.fill('#find','неједначине')
    p.select_option('#school-grade','3')
    assert p.locator('#results a').count()==4, p.inner_text('#results')
    p.select_option('#reader select','cyrl')
    p.locator('#results a').first.click()
    p.wait_for_selector('.test-card')
    assert 'Неједначине' == p.inner_text('h1')
    assert '/cirilica/' in p.get_attribute('.test-card .important:visible','href')
    p.click('.test-card [data-generator]')
    p.wait_for_selector('article')
    assert p.locator('#units input:checked').count()==3
    assert p.locator('article').count()==8
    assert p.locator('#groupTabs button').count()==2
    assert p.get_attribute('html','lang')=='sr-Cyrl'
    p.click('#settings summary')
    p.click('#new')
    p.click('#export')
    with p.expect_download() as file:
        p.click('#download')
    dest=Path(temp)/'generated.pdf'
    file.value.save_as(dest)
    pdf=PdfReader(dest)
    assert len(pdf.pages)>=2 and all(abs(float(pg.mediabox.width)-595)<2 for pg in pdf.pages)
    saved=p.url
    assert '#MT3-4-' in saved
    same=browser.new_page()
    same.goto(saved)
    assert same.locator('.prompt').all_inner_texts()==p.locator('.prompt').all_inner_texts()
    assert same.locator('#groupTabs button').count()==2
    same.close()
    p.click('.back')
    p.wait_for_url(base+topic)
    p.goto(base+'/matematika/3-razred/mere')
    p.click('[id="3-7"]>summary')
    p.click('[id="3-7"] [data-generator]')
    p.wait_for_selector('article')
    assert p.input_value('#topic')=='oblast-3-mere'
    assert p.locator('#units input:checked').count()==1
    p.click('.back')
    p.wait_for_url(base+'/matematika/3-razred/mere#3-7')
    p.wait_for_selector('[id="3-7"][open]')
    p.goto(base+generator)
    p.click('#pick-grade [data-grade="4"]')
    p.select_option('#pick-area','mix')
    p.select_option('#pick-unit','14')
    p.click('#begin')
    assert p.input_value('#topic')=='mix'
    assert p.input_value('#units input:checked')=='14'
    p.goto(base+generator+'#invalid')
    p.reload()
    assert p.is_visible('#start')
    for version,name in enumerate(['svih_lekcija','varijacija','uzrasta'],1):
        source=(root/f'provera_{name}.cjs').read_text()
        code=re.search(f'MT3-{version}-[A-Za-z0-9_-]{{25,}}',source)[0]
        p.goto(base+generator+'#'+code)
        p.wait_for_selector('article')
        p.wait_for_function("code => location.hash.slice(1)===Curriculum.encode(Curriculum.decode(code))", arg=code)
        assert p.is_visible('#earlier'), version
    p.goto(base+hub)
    p.fill('#find','zavisnost razlike')
    p.locator('#results a').first.click()
    p.go_back()
    p.wait_for_selector('#find')
    assert p.input_value('#find')=='zavisnost razlike'
    if base.startswith('http://127.0.0.1'):
        urls=p.evaluate("async()=>[...new DOMParser().parseFromString(await (await fetch('/sitemap.xml')).text(),'text/xml').querySelectorAll('loc')].map(n=>new URL(n.textContent).pathname)")
        for path in urls:
            p.goto(base+path)
            for width in (320,375,768,1280):
                p.set_viewport_size({'width':width,'height':820})
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), (path,width)
    p.close()
    off=browser.new_page(java_script_enabled=False)
    off.goto(base+topic)
    assert off.locator('.test-card .important:visible').count()==2
    off.close()
    assert not errors, errors
    print('Pretraga, pisma, PDF, deljenje, verzije 1–4, povratak, rad bez skripti i širine ekrana OK',base)


with sync_playwright() as pw, TemporaryDirectory() as temp:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    check(browser,temp)
    browser.close()
