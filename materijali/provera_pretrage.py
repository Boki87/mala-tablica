"""Provera samostalne biblioteke kroz Chromium, sa lokalnog diska ili probnog servera."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from katalog import OUT, catalog
base=sys.argv[1] if len(sys.argv)>1 else (OUT/'index.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto(base)
    first=lambda: page.locator('article').first.get_attribute('data-id')
    for w in [320,360,390,768,1280]:
        page.set_viewport_size({'width':w,'height':850})
        for script in ['lat','cyr']:
            page.click('[data-s='+script+']')
            page.evaluate('limit=200;render()')
            assert page.locator('article').count()==len(catalog())
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert 'undefined' not in page.locator('body').inner_text()
    missing=page.evaluate("""()=>records.flatMap(r=>['lat','cyr'].filter(lang=>{
        $('#q').value=r[lang][0];limit=12;render();
        return !document.querySelector('article[data-id="'+r.id+'"]')
    }).map(lang=>r[lang][0]))""")
    assert not missing, missing
    for q,uid in [('stalnost zbira','3-31'),('сталност разлике','3-32'),('tablica mnozenja sa 7','2-34'),
                   ('povrsina kvadra','4-38'),('površina kvadrata','4-27'),('3. razred nejednacine','3-5'),
                   ('deljenje s ostatkom','3-3'),('ugao','3-40'),('sabiranje sa prelazom','2-25'),('1-17','1-17')]:
        page.fill('#q',q)
        assert first()==uid,(q,first())
    page.fill('#q','зависност сабирака и разлике')
    assert page.locator('article').count()==4
    page.fill('#q','123456')
    assert page.locator('#empty').is_visible()
    page.click('#reset')
    page.click('[data-grade="3"]')
    page.select_option('#area',value='Računanje')
    page.fill('#q','Stalnost zbira')
    assert first()=='3-31'
    page.click('article h2 button')
    page.click('#lesson summary')
    hrefs=page.locator('#lesson a').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))')
    assert len(hrefs)==5
    for href in hrefs:
        assert href.startswith('cirilica/3-razred/listovi/3-31') and (OUT/href).is_file()
        if base.startswith('http'):
            response=page.request.get(base+href)
            assert response.ok and response.body()==(OUT/href).read_bytes()
    page.keyboard.press('Escape')
    page.goto(base+'#3-32')
    page.wait_for_selector('dialog[open]')
    assert page.locator('dialog a').first.get_attribute('href').endswith('3-32-01-primeri.pdf')
    assert not errors,errors
    print('Provereni naslovi na oba pisma, filteri, pojedinačni listovi, mali ekrani i direktan link.')
    browser.close()
