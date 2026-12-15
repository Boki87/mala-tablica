(() => {
  'use strict';
  const $=id=>document.getElementById(id), E=Curriculum;
  const params=new URLSearchParams(location.search);
  const web = document.body.dataset.page==='generator';
  const entry = params.get('lekcija');
  let cyr = true;
  if(web) {
    cyr = false;
    try {cyr=(sessionStorage.getItem('mala-tablica.reader')||JSON.parse(localStorage.getItem('mala-tablica.v1'))?.settings?.script)==='cyrl'}catch{}
  }
  if(['lat','cyr'].includes(params.get('pismo'))) cyr=params.get('pismo')==='cyr';
  const valid=Object.hasOwn(SchoolBook.names,entry)||SchoolBook.topics.some(t=>t.id===entry);
  let state=E.initial(valid?entry:null,cyr,params.get('oblast'));
  let choosing=web&&!valid;
  function track(event,extra={}) {
    if(!web)return;
    const context=choosing?{}:{grade:state.grade,area_id:state.topic,
      lesson_id:state.units.length===1?state.grade+'-'+state.units[0]:undefined,group_count:state.groups};
    window.TablicaAnalytics?.capture(event,{source_page:'generator',script:state.cyr?'cyrl':'latn',...context,...extra});
  }
  const pages=g=>Object.keys(SchoolBook.names).filter(k=>k.startsWith(g+'-')).map(k=>Number(k.split('-')[1]));
  function fold(value){
    const latin='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
    const cy='абвгдђежзијклљмнњопрстћуфхцчџш';
    return value.toLowerCase().replace(/[а-яђјљњћџ]/g,c=>latin[cy.indexOf(c)]||c)
      .replaceAll('đ','dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  }
  function filter(){
    const q=fold($('filter').value);
    for(const el of $('units').children) el.hidden=!fold(el.firstChild.textContent).includes(q);
  }
  $('filter').oninput=filter;
  let lastArea;
  function renderUnits() {
    const {grade,topic,units}=state;
    const choices=E.topics(grade);
    const section=choices.find(t=>t.id===topic);
    const list=section?.pages||pages(grade);
    if(lastArea!==grade+topic){
      $('grade').replaceChildren(...[1,2,3,4].map(g=>new Option(g+'. razred',g)));
      $('topic').replaceChildren(...choices.map(t=>new Option(t.name,t.id)),new Option('Kombinuj oblasti','mix'));
      $('filter').hidden=list.length<=6;
      $('filter').value='';
      $('units').replaceChildren(...list.map(l=>{
        const label=node('label',''), box=node('input','');
        box.type='checkbox';box.value=l;
        label.append(box,E.lessonName(grade,l));
        const li=node('div','unitChoice'), only=node('button','','Samo ova');
        only.type='button';
        only.title='Izaberi samo ovu lekciju';
        only.onclick=()=>changeUnits(grade,topic,[l]);
        li.append(label,only);
        return li;
      }));
      lastArea=grade+topic;
    }
    $('grade').value=grade;
    $('topic').value=topic;
    document.querySelector('.overline').textContent=grade+'. razred  /  '+E.title(state);
    const back=document.querySelector('.back');
    if(web) {
      const path='/matematika/'+grade+'-razred'+(section?'/'+section.slug:'');
      const origin=history.state?.back;
      back.href=origin||path+(units.length===1?'#'+grade+'-'+units[0]:'');
      if(!origin && entry && !location.hash){
        const fromGrade=valid&&Object.hasOwn(SchoolBook.names,entry)&&!params.has('oblast');
        back.href=fromGrade?'/matematika/'+grade+'-razred#'+entry:back.href;
        history.replaceState({back:back.getAttribute('href')},'');
      }
    }else back.href='../index.html#'+(units.length===1?grade+'-'+units[0]:section?topic:'oblasti');
    for(const el of $('units').querySelectorAll('input')) el.checked=units.includes(+el.value);
    for(const item of $('units').children) item.lastChild.hidden=units.length===1&&item.firstChild.firstChild.checked;
    $('selected').textContent='Izabrano '+units.length+' / '+list.length;
    $('all').textContent='Izaberi sve';
    $('all').hidden=list.length>12||units.length===list.length;
  }
  function changeUnits(grade,topic,units,level=state.level) {
    const locked=state.rows.filter(r=>r.locked);
    const required=locked.length+units.filter(l=>!locked.some(r=>r.lesson===l)).length;
    if(!units.length) notice('Izaberi bar jednu nastavnu jedinicu.');
    else if(required>12)notice('Vežba ima najviše 12 zadataka. Smanji broj izabranih lekcija ili otključaj zadatke.');
    else if(locked.some(r=>r.grade!==grade||r.topic!==topic||!units.includes(r.lesson)||(level&&Math.floor(r.type/4)+1!==level)))
      notice('Prvo otključaj zadatke koji ne odgovaraju novom izboru.');
    else {
      const count=Math.max(state.rows.length,required);
      state=E.generate({...state,grade,topic,units,level,kind:count>state.rows.length?4:state.kind},count,state.rows);
    }
    render();
  }
  $('all').onclick=()=>changeUnits(state.grade,state.topic,E.topics(state.grade).find(t=>t.id===state.topic).pages);
  function figure(lines) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    const w=Math.max(...lines.map(([x,y,X])=>Math.max(x,X)))+6;
    svg.setAttribute('viewBox','-3 -3 '+w+' 58');
    svg.setAttribute('width',2*w);
    svg.setAttribute('class','diagram');
    svg.setAttribute('stroke','currentColor');
    for(const [x1,y1,x2,y2,width] of lines) {
      const line=document.createElementNS(ns,'line');
      for(const [k,v] of Object.entries({x1,y1,x2,y2,'stroke-width':width}))line.setAttribute(k,v);
      svg.append(line);
    }
    return svg;
  }

  let group=0, view=0, timer;
  const tr=str=>state.cyr ? TablicaText.toCyrillic(str) : str;
  const label=g=>tr('Grupa ')+'ABCD'[g];
  const groups=()=>Array.from({length:state.groups},(_,g)=>g);
  const options=(id,items)=>$(id).replaceChildren(...items.map((text,i)=>new Option(text,i)));
  options('kind',E.kinds);
  options('level',E.levels);
  options('groups',['A','A, B','A, B, C','A, B, C, D']);
  $('groups').setAttribute('data-script-fixed','');
  options('count',Array.from({length:12},(_,i)=>String(i+1)));
  if(matchMedia('(max-width:850px)').matches) $('settings').open=false;
  function notice(str) {
    $('notice').textContent=str;
    $('notice').hidden=false;
    clearTimeout(timer);
    timer=setTimeout(()=>$('notice').hidden=true,3600);
  }
  function node(tag,cls,text='') {
    const el=document.createElement(tag);
    el.className=cls;
    el.textContent=text;
    return el;
  }
  function setURL() {
    const hash='#'+E.encode(state);
    if(location.protocol.startsWith('http'))history.replaceState(history.state,'',location.pathname+hash);
    else if(location.protocol==='file:'&&location.hash!==hash){
      // On disk only the fragment may change. Some viewers disallow history updates.
      try{history.replaceState(null,'',hash)}catch{}
    }
  }
  const icons={
    numbers:'M2 10a8 8 0 0 1 14-5l3 3M19 3v5h-5M20 12a8 8 0 0 1-14 5l-3-3M3 19v-5h5',
    type:'M3 6h16l-4-4m4 4-4 4M19 16H3l4 4m-4-4 4-4',
    lock:'M5 10h12v9H5zM7 10V7a4 4 0 0 1 8 0v3',
    unlock:'M5 10h12v9H5zM7 10V7a4 4 0 0 1 8 0',
    up:'M11 19V3m-6 6 6-6 6 6',down:'M11 3v16m-6-6 6 6 6-6',
    remove:'M3 6h16M9 3h4M5 6l1 13h10l1-13M9 10v5m4-5v5'
  };
  function controls(row,i) {
    const tools=node('div','tools');
    function action(key,title,disabled,caption='') {
      const b=node('button',caption?'':'icon '+key+(key==='up'?' move':''));
      b.title=title;
      b.setAttribute('aria-label',title);
      b.dataset.action=key;
      b.disabled=disabled;
      b.innerHTML='<svg width="16" height="16" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
      b.append(caption);
      tools.append(b);
      return b;
    }
    action('numbers','Promeni brojeve',row.locked,'Promeni brojeve');
    action('type','Promeni tip zadatka',row.locked,'Promeni tip');
    action(row.locked?'unlock':'lock',row.locked?'Otključaj zadatak':'Zaključaj zadatak',false,row.locked?'Otključaj':'Zaključaj').setAttribute('aria-pressed',row.locked);
    action('up','Pomeri nagore',i===0);
    action('down','Pomeri nadole',i===state.rows.length-1);
    action('remove','Ukloni zadatak',row.locked||state.rows.length===1);
    return tools;
  }
  function render() {
    if(web){
      $('start').hidden=!choosing;
      document.querySelector('.layout').hidden=choosing;
      document.querySelector('.intro .actions').hidden=choosing;
      if(choosing){
        for(const el of $('scripts').children)el.setAttribute('aria-pressed',Boolean(+el.dataset.cyr)===state.cyr);
        TablicaText.apply(state.cyr?'cyrl':'latn');
        return;
      }
    }
    $('paper').replaceChildren();
    const rows=state.rows, n=rows.length;
    $('earlier').hidden=!rows.some(r=>r.original);
    renderUnits();
    for(const id of ['kind','level','space']) $(id).selectedIndex=state[id];
    $('count').selectedIndex=n-1;
    $('groups').selectedIndex=state.groups-1;
    $('score').checked=state.score;
    $('add').hidden=n===12;
    $('new').disabled=rows.every(r=>r.locked);
    for(const el of $('scripts').children) el.setAttribute('aria-pressed',Boolean(+el.dataset.cyr)===state.cyr);
    for(const el of $('views').children) el.setAttribute('aria-pressed',+el.dataset.view===view);
    $('groupTabs').setAttribute('data-script-fixed','');
    $('groupTabs').replaceChildren(...groups().map(g=>{
      const b=node('button','',label(g));
      b.dataset.group=g;
      b.setAttribute('aria-pressed',group===g);
      return b;
    }));
    const items=rows.map(r=>E.task(r,group));
    const total=items.reduce((s,r)=>s+r.points,0);
    $('total').textContent=n+(n===1?' zadatak':n<5?' zadatka':' zadataka')+(state.score?'   ·   '+total+' '+points(total):'');
    const container=$('tasks');
    container.replaceChildren();
    container.className=view===2?'key':'';
    items.forEach(({prompt,points:p,answer,why,fig},i)=>{
      const row=rows[i], num=node('span','num',String(i+1));
      const score=node('span','points',state.score?p+' '+points(p):'');
      if(view===2) {
        const line=node('div','row');
        line.append(num,node('strong','',answer),score);
        container.append(line);
        return;
      }
      const article=node('article',row.locked?'locked':'');
      article.dataset.index=i;
      const head=node('div','row'), meta=node('div','meta');
      const activity=items[i].name;
      const caption=activity&&state.units.length>1?E.taskName(row)+' · '+activity:activity||E.taskName(row);
      meta.append(num,node('span','',caption));
      head.append(meta,score);
      article.append(head,node('p','prompt',E.typeset(prompt)));
      if(fig?.length)article.append(figure(fig));
      if(view===1) {
        const solution=node('div','solution');
        solution.append(node('strong','',E.typeset(answer)),E.typeset(why));
        article.append(solution);
      }
      article.append(controls(row,i));
      container.append(article);
    });
    TablicaText.apply(state.cyr?'cyrl':'latn');
    setURL();
  }
  function points(n) {
    return n>=11&&n<=14 ? 'bodova' : n%10===1?'bod':n%10>=2&&n%10<=4?'boda':'bodova';
  }
  $('scripts').onclick=e=>{
    if(!e.target.matches('button')) return;
    state.cyr=!!Number(e.target.dataset.cyr);
    if(web)try{sessionStorage.setItem('mala-tablica.reader',state.cyr?'cyrl':'latn')}catch{}
    render();
  };
  $('groupTabs').onclick=e=>{
    if(!e.target.matches('button')) return;
    group=+e.target.dataset.group;
    render();
  };
  $('views').onclick=e=>{
    if(!e.target.matches('button')) return;
    view=+e.target.dataset.view;
    render();
  };
  function resize(n) {
    if(state.rows.slice(n).some(r=>r.locked)) {
      notice('Prvo otključaj zadatke koji bi bili uklonjeni.');
      return false;
    }
    if(n<state.units.length){
      notice('Za sve izabrane lekcije potrebno je bar '+state.units.length+' zadataka.');
      return false;
    }
    const start=state.rows.length;
    if(n<start&&state.units.some(l=>!state.rows.slice(0,n).some(r=>r.lesson===l))){
      if(state.rows.some(r=>r.locked)){notice('Prvo otključaj zadatke da bi se sačuvale sve lekcije.');return false}
      state=E.generate(state,n);return true;
    }
    state.rows.length=n;
    for(let i=start;i<n;i++) state.rows[i]=E.nextRow(state,i);
    return true;
  }
  $('settings').onchange=e=>{
    const el=e.target;
    if(el.id==='grade'||el.id==='topic'){
      const g=+$('grade').value;
      const area=el.id==='grade'?E.topics(g)[0]:E.topics(g).find(t=>t.id===el.value);
      return changeUnits(g,area?.id||'mix',area?.pages||state.units);
    }
    if(el.id==='filter')return;
    if(el.closest('fieldset')||el.id==='level') {
      const units=[...$('units').querySelectorAll('input:checked')].map(cb=>+cb.value);
      return changeUnits(state.grade,state.topic,units,$('level').selectedIndex);
    } else if(el.id==='kind') {
      const k=el.selectedIndex;
      const count=[5,10,8,10,state.rows.length][k];
      if(resize(count)){
        state.kind=k;
        if(k!==4) state=E.generate(state,count,state.rows);
      }
    } else if(el.id==='count') {
      if(resize(el.selectedIndex+1)) state.kind=4;
    } else if(el.id==='groups') {
      state.groups=el.selectedIndex+1;
      group=Math.min(group,state.groups-1);
    } else if(el.id==='score') state.score=el.checked;
    else state.space=el.selectedIndex;
    render();
  };
  $('tasks').onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn) return;
    let index=+btn.closest('article').dataset.index;
    const key=btn.dataset.action, rows=state.rows, current=rows[index];
    if(key==='up'||key==='down'){
      const other=index+(key==='up'?-1:1);
      [rows[other],rows[index]]=[current,rows[other]];
      index=other;
    } else if(key==='remove'){
      rows.splice(index,1);state.kind=4;
      if(!rows.some(r=>r.lesson===current.lesson))state.units=state.units.filter(l=>l!==current.lesson);
    }
    else if(key==='lock'||key==='unlock') current.locked=!current.locked;
    else {
      const next=E.nextRow(state,index,key);
      if(key==='numbers'&&(next.type!==current.type||next.variant!==current.variant)) {
        notice('Sve varijante sa drugim brojevima su već na listu. Probaj drugi tip.');
        return;
      }
      rows[index]=next;
    }
    render();
    const b=document.querySelector('article[data-index="'+index+'"] [data-action="'+key+'"]');
    if(b&&!b.disabled)b.focus({preventScroll:true});
  };
  $('add').onclick=()=>{
    if(resize(state.rows.length+1)) state.kind=4;
    render();
    $('tasks').lastElementChild.scrollIntoView({block:'nearest'});
  };
  $('updateSheet').onclick=()=>{
    location.hash=E.encode(E.update(state));
  };
  $('new').onclick=()=>{
    state=E.generate(state,state.rows.length,state.rows,true);
    if(matchMedia('(max-width:850px)').matches) $('settings').open=false;
    render();
    document.querySelector('.preview').scrollIntoView({block:'nearest'});
    track('exercise_generated');
    notice('Nova varijanta je spremna za sve grupe.');
  };

  function plan(){
    const v=$('content').selectedIndex, g=Number($('scope').value);
    const {groups,pages}=Sheet.plan(state,v,g);
    $('pages').textContent='A4 · '+groups.length+' × '+pages+(pages===1?' strana':' strane')+(v?' · Sadrži odgovore.':' · Bez rešenja.');
    return [v,g];
  }
  $('export').onclick=()=>{
    $('content').selectedIndex=view;
    $('scope').replaceChildren(...groups().map(g=>new Option(label(g),g)));
    if(state.groups>1) $('scope').prepend(new Option(tr('Sve grupe'),-1));
    $('scope').value=state.groups>1?'-1':'0';
    plan();
    $('fileDialog').showModal();
  };
  $('content').onchange=$('scope').onchange=plan;
  for(const id of ['print','download']) $(id).onclick=()=>{
    const args=plan();
    $('fileDialog').close();
    try {
      Sheet.render(state,...args,id==='print');
      track(id==='print'?'exercise_print_clicked':'exercise_pdf_exported',
        {file_type:['sheet','solution','key'][args[0]],group_count:args[1]<0?state.groups:1});
      if(id==='print') window.print();
    }
    catch(error) { console.error(error); notice('Dokument nije napravljen. Proveri da li su sve datoteke učitane.') }
  };
  window.addEventListener('beforeprint',()=>{
    if(!choosing&&!$('paper').childElementCount) Sheet.render(state,view,group,true);
  });
  window.addEventListener('afterprint',()=>$('paper').replaceChildren());
  $('share').onclick=()=>{
    $('code').value=E.encode(state);
    $('restore').value=$('result').textContent='';
    $('codeDialog').showModal();
  };
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      $('result').textContent='Kopirano.';
    } catch {
      $('code').value=value;
      $('code').select();
      $('result').textContent='Kopiraj označeni tekst.';
    }
  }
  $('copy').onclick=()=>copy(E.encode(state));
  $('link').onclick=()=>copy(location.href.split('#')[0]+'#'+E.encode(state));
  function restore(value) {
    try {state=E.decode(value.trim().split('#').at(-1))}
    catch {return false}
    choosing=false;
    group=view=0;
    render();
    return true;
  }
  $('open').onclick=()=>{
    if(restore($('restore').value)) $('codeDialog').close();
    else $('result').textContent='Proveri oznaku. Trenutna vežba je sačuvana.';
  };
  window.addEventListener('hashchange',()=>{if(!restore(location.hash)) notice('Oznaka vežbe nije ispravna.')});
  if(web) {
    let grade;
    const area=$('pick-area'),unit=$('pick-unit');
    function choose(g) {
      grade=g;
      for(const btn of $('pick-grade').children)btn.setAttribute('aria-pressed',+btn.dataset.grade===g);
      $('pick-subject').hidden=false;
      area.replaceChildren(new Option('Izaberi oblast',''),...E.topics(g).map(t=>new Option(t.name,t.id)),new Option('Kombinuj oblasti','mix'));
      area.onchange();
    }
    area.onchange=()=>{
      const selected=E.topics(grade).find(t=>t.id===area.value);
      $('begin').disabled=!area.value;
      $('pick-label').hidden=!area.value;
      $('pick-label').firstChild.textContent=selected?'Lekcija':'Početna lekcija';
      unit.replaceChildren(...(selected?[new Option('Cela oblast','')]:[]),
        ...(selected?.pages||pages(grade)).map(n=>new Option(E.lessonName(grade,n),n)));
    };
    $('pick-grade').onclick=e=>{if(e.target.dataset.grade)choose(+e.target.dataset.grade)};
    $('begin').onclick=()=>{
      if(!area.value)return;
      const id=unit.value?grade+'-'+unit.value:area.value;
      state=area.value==='mix'?E.generate({grade,topic:'mix',units:[+unit.value],cyr:state.cyr},8):E.initial(id,state.cyr,area.value);
      choosing=false;
      render();
      track('exercise_generated');
    };
    $('load-code').onclick=()=>{if(!restore($('saved-code').value)) notice('Proveri oznaku vežbe.')};
    if([1,2,3,4].includes(+params.get('razred'))) choose(+params.get('razred'));
    if(entry&&!valid&&!location.hash)notice('Lekcija nije pronađena. Izaberi oblast.');
  }
  if(location.hash&&!restore(location.hash)){
    choosing=web;
    notice('Oznaka vežbe nije ispravna.');
  }
  render();
  track('generator_opened');
})();
