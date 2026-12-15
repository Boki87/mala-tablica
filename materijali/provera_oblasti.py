"""Provera svih PDF-ova i navigacije po oblastima na disku ili lokalnom serveru."""
import sys
from collections import Counter
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from oblasti import OUT, BUNDLE, topics, scripts, relative, review
from provera import check

def files(exams):
    with ZipFile(OUT/BUNDLE) as z, ZipFile(OUT/'biblioteka-sa-pretragom.zip') as full:
        assert len(z.namelist())==len(exams)*4 and z.testzip() is None
        for script,t,entries in scripts(exams):
            for exam in entries:
                for key in (False,True):
                    path=relative(script,exam,key)
                    assert (OUT/path).read_bytes()==z.read(str(path))==full.read(str(path))
                    expected=[]
                    for i in range(2):
                        sheet=[exam['title'],t['scoring' if key else 'student'],t['rubric'+str(i+1) if key else 'score'+str(i+1)]]
                        for r in exam['tasks'][4*i:4*i+4]:
                            sheet.extend([r['answer'],r['why'],review(exam['grade'],r,t)] if key else [r['question']])
                        expected.append(sheet)
                    check(OUT/path,expected)
            print(script,len(entries)*4,'strana',flush=True)

def browser_check(exams,base):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=b.new_page()
        errors=[]
        page.set_default_timeout(3000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base)
        page.click('#topicsMode')
        for width in [320,360,390,768,1280]:
            page.set_viewport_size(dict(width=width,height=860))
            for script in ['cyr','lat']:
                page.click('[data-s='+script+']')
                page.evaluate('limit=100;render()')
                assert page.locator('article').count()==len(exams)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert 'undefined' not in page.locator('body').inner_text()
        for gr,num in Counter(x['grade'] for x in exams).items():
            page.click('[data-grade="'+str(gr)+'"]')
            assert page.locator('#count').inner_text().endswith(str(num))
        page.click('[data-grade="0"]')
        assert not page.evaluate("""()=>checks.flatMap(c=>['lat','cyr'].filter(lang=>{
            $('#q').value=c[lang][0];limit=12;render();
            return !document.querySelector('article[data-id="'+c.id+'"]')
        }).map(lang=>c[lang][0]))""")
        for query in ['nejednacine 3. razred','неједначине за трећи разред','3-35']:
            page.fill('#q',query)
            assert page.locator('article').count()==1,query
            assert page.locator('article').first.get_attribute('data-id')=='oblast-3-nejednacine'
        page.click('article h2 button')
        assert page.locator('#lesson [data-open]').count()==3
        page.click('#lesson [data-open="3-36"]')
        page.click('#lesson [data-open="oblast-3-nejednacine"]')
        page.keyboard.press('Escape')
        page.click('#unitsMode')
        page.fill('#q','3. razred nejednačine')
        page.click('#toTopics')
        assert page.locator('article').count()==1
        page.click('[data-s=cyr]')
        page.click('article h2 button')
        assert page.locator('#caption').inner_text()=='Неједначине'
        for href in page.locator('#lesson a').evaluate_all('(els)=>els.map(a=>a.getAttribute("href"))'):
            assert href.startswith('cirilica/3-razred/oblasti/3-nejednacine') and (OUT/href).is_file()
            if base.startswith('http'): assert page.request.get(base+href).body()==(OUT/href).read_bytes()
        page.keyboard.press('Escape')
        page.goto(base+'#oblast-3-nejednacine')
        page.wait_for_selector('dialog[open]')
        assert page.locator('dialog a').first.get_attribute('href').endswith('3-nejednacine-kontrolna.pdf')
        assert not errors,errors
        b.close()
        print('Pretraga i veze',base,'OK',flush=True)

if __name__=='__main__':
    exams=topics()
    browser_check(exams,(OUT/'index.html').as_uri())
    if len(sys.argv)>1:browser_check(exams,sys.argv[1])
    files(exams)
