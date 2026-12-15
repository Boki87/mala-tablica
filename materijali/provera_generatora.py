"""Provera korisničkog interfejsa, obe azbuke, štampe i izvoza na A4."""
from pathlib import Path
from tempfile import TemporaryDirectory
from sys import argv
from playwright.sync_api import sync_playwright
from pypdf import PdfReader
from zbirka import OUT

def run(browser,base,directory):
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' and '404' not in msg.text else None)
    page.set_default_timeout(4500)
    page.goto(base+'#3-35')
    page.click('.generate')
    page.wait_for_selector('article')
    assert page.locator('#units input:checked').count()==1
    assert page.locator('#units input:checked').first.input_value()=='35'
    assert all('+' in p or 'dodaj' in p or 'osvaja' in p for p in page.locator('.prompt').all_inner_texts())
    page.goto(base+'#oblast-3-nejednacine')
    page.click('.generate')
    page.wait_for_selector('article')
    assert page.locator('article').count()==8
    page.click('[data-cyr="1"]')
    assert 'Генератор' in page.inner_text('h1')
    def prompts():
        return page.locator('.prompt').all_inner_texts()
    def action(i,key):
        page.click(f'article[data-index="{i}"] [data-action="{key}"]')
    before=prompts()
    action(0,'lock')
    page.click('#new')
    assert prompts()[0]==before[0] and prompts()[1]!=before[1]
    action(0,'down')
    assert prompts()[1]==before[0]
    action(1,'unlock')
    action(1,'numbers')
    assert prompts()[1]!=before[0]
    prev=page.locator('.meta').all_inner_texts()
    action(1,'type')
    assert page.locator('.meta').all_inner_texts()[1]!=prev[1]
    action(1,'remove')
    assert len(prompts())==7
    page.click('#add')
    assert len(prompts())==8
    page.select_option('#groups',index=3)
    page.select_option('#count',index=11)
    page.select_option('#level',index=3)
    page.click('#share')
    code=page.input_value('#code')
    prev=prompts()
    page.fill('#restore','MT3-1-test')
    page.click('#open')
    assert page.inner_text('#result') and prompts()==prev
    page.keyboard.press('Escape')
    page.click('#new')
    page.click('#share')
    page.fill('#restore',code)
    page.click('#open')
    assert prompts()==prev
    page.click('[data-group="3"]')
    assert len(prompts())==12 and all(a!=b for a,b in zip(prev,prompts()))
    page.click('[data-group="0"]')
    for width in [320,375,768,920,1280]:
        page.set_viewport_size({'width':width,'height':850})
        for v in [0,1,2]:
            page.click(f'[data-view="{v}"]')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
    for script in [0,1]:
        page.click(f'[data-cyr="{script}"]')
        for v,title in enumerate(['Prilagođena','Rešenja','Ključ'] if not script else ['Прилагођена','Решења','Кључ']):
            page.click(f'[data-view="{v}"]')
            page.click('#export')
            assert page.locator('#content').evaluate('el=>el.selectedIndex')==v
            with page.expect_download() as dl: page.click('#download')
            path=directory/dl.value.suggested_filename
            dl.value.save_as(path)
            doc=PdfReader(path)
            assert len(doc.pages)==[12,12,4][v]
            for n,p in enumerate(doc.pages):
                text=p.extract_text()
                assert title in text and 'ABCD'[n//[3,3,1][v]] in text,text
                assert ('ime' in text.lower() or 'име и презиме' in text.lower())==(v==0)
                assert abs(float(p.mediabox.width)-595.28)<0.1
                assert not any(token in text for token in ['undefined','NaN','�'])
    page.click('[data-view="0"]')
    page.select_option('#space',index=1)
    page.uncheck('#score')
    page.click('#export')
    page.select_option('#scope',value='2')
    page.evaluate('window.print=()=>window.printRequested=true')
    page.click('#print')
    assert page.evaluate('window.printRequested')
    page.pdf(path=directory/'stampanje.pdf',prefer_css_page_size=True)
    doc=PdfReader(directory/'stampanje.pdf')
    assert len(doc.pages)==4,len(doc.pages)
    assert all('Група C' in p.extract_text() and 'Бодови' not in p.extract_text() for p in doc.pages)
    # Verify selection, script-aware search, mixed topics, all 45 areas and v1 links.
    page.select_option('#grade','1')
    page.select_option('#topic','oblast-1-linije')
    page.locator('#units .unitChoice button').first.click()
    assert page.locator('#units input:checked').count()==1
    page.select_option('#topic','mix')
    page.fill('#filter','ПАРНИ')
    assert page.locator('#units label:visible').count()==1
    page.locator('#units label:visible').click()
    assert page.locator('#units input:checked').count()==2
    page.click('#share')
    mix=page.input_value('#code')
    assert mix.startswith('MT1-4-')
    page.keyboard.press('Escape')
    page.select_option('#grade','2')
    page.select_option('#topic','oblast-2-podaci')
    assert page.locator('.diagram').count()>0
    page.select_option('#grade','4')
    page.select_option('#topic','oblast-4-razlomci')
    page.click('#share')
    page.fill('#restore',mix)
    page.click('#open')
    assert page.input_value('#grade')=='1' and page.input_value('#topic')=='mix'
    page.click('#share')
    page.fill('#restore','MT3-1-BwQAAQEAAAJ9LGUaE3mdwMUmu5xoXzco3kyrFJ6idY4lqGuKsxpHNP-nOL9UJSGHQA')
    page.click('#open')
    assert page.input_value('#grade')=='3' and len(prompts())==8
    page.wait_for_selector('#earlier')
    archived=prompts()
    page.click('#updateSheet')
    page.wait_for_selector('#earlier',state='hidden')
    assert '#MT3-4-' in page.url
    reviewed=prompts()
    page.reload()
    assert prompts()==reviewed
    page.go_back()
    page.wait_for_selector('#earlier')
    assert prompts()==archived
    page.go_forward()
    page.wait_for_selector('#earlier',state='hidden')
    assert prompts()==reviewed
    page.set_viewport_size({'width':320,'height':820})
    assert page.evaluate('''()=>{
        for(const area of SchoolBook.topics){
          for(const [id,value] of [['grade',area.grade],['topic',area.id]]){
            const el=document.getElementById(id);
            el.value=value;
            el.dispatchEvent(new Event('change',{bubbles:true}));
          }
          if(document.querySelectorAll('#units input:checked').length!==area.pages.length||
            document.documentElement.scrollWidth>innerWidth)return false;
        }
        return true;
    }''')
    assert not errors,errors
    page.close()
    print('Generator, podešavanja, čuvanje, štampa i izvoz OK',base)

with sync_playwright() as pw, TemporaryDirectory() as tmp:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for base in [(OUT/'index.html').as_uri(),*argv[1:]]:
        run(browser,base,Path(tmp))
    browser.close()
