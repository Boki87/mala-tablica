(() => {
  'use strict';
  const reader = document.getElementById('reader');
  const select = reader.querySelector('select');
  const dialog = document.querySelector('dialog');
  const page = document.body.dataset.page;
  let script = 'latn';
  try {
    const saved = JSON.parse(localStorage.getItem('mala-tablica.v1'));
    script = sessionStorage.getItem('mala-tablica.reader') || saved?.settings?.script || 'latn';
  } catch { /* Reading and downloading work even without storage. */ }

  function apply(value) {
    script = value === 'cyrl' ? 'cyrl' : 'latn';
    select.value = script;
    window.TablicaText.apply(script);
    for (const a of document.querySelectorAll('.pdf-link')) a.hidden = a.dataset.script !== script;
    for (const a of document.querySelectorAll('[data-generator]')) {
      const url = new URL(a.href);
      url.searchParams.set('pismo', script === 'latn' ? 'lat' : 'cyr');
      a.href = url.href;
    }
    for (const a of document.querySelectorAll('.preview,[data-preferred]')) {
      const next = a.getAttribute('href').replace(/-(latinica|cirilica)\./, script === 'latn' ? '-latinica.' : '-cirilica.');
      a.href = next;
      a.dataset.script = script;
      const image = a.querySelector('img');
      if (image) image.src = next;
    }
  }
  reader.hidden = false;
  apply(script);
  select.onchange = () => {
    apply(select.value);
    try { sessionStorage.setItem('mala-tablica.reader', script); } catch { /* optional */ }
  };

  function track(event, element) {
    const resource = element?.closest('[data-resource]')?.dataset;
    try {
      window.TablicaAnalytics?.capture(event, {
        source_page: page.startsWith('grade-')?'grade':page.startsWith('oblast-')?'area':page,
        grade: Number(element?.closest('[data-grade]')?.dataset.grade || page.split('-')[1]),
        area_id: page.startsWith('oblast-') ? page : undefined,
        lesson_id: element?.closest('[data-lesson]')?.dataset.lesson, script: element?.dataset.script || script,
        resource_id: resource?.resource, category: resource?.category,
        operation: element?.dataset.operation || resource?.operation,
        placement: element?.dataset.placement, question_count: Number(resource?.count),
        file_type: element?.dataset.file || (element?.hasAttribute('download') ? 'sheet' : undefined)
      });
    } catch { /* The anchor still works if analytics fails. */ }
  }
  document.addEventListener('keydown', event => {
    const menu = document.querySelector('.learn-menu[open]');
    if (event.key === 'Escape' && menu && !dialog?.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  function reveal() {
    const id = location.hash.slice(1);
    const unit = document.getElementById(id);
    if (!unit?.matches('details[data-lesson]')) return;
    unit.open = true;
    let target;
    try {
      const type = sessionStorage.getItem('mala-tablica.focus.'+id);
      sessionStorage.removeItem('mala-tablica.focus.'+id);
      if (['sheet','test','example'].includes(type)) target=unit.querySelector('[data-file="'+type+'"]:not([hidden])');
    } catch {}
    (target || unit).scrollIntoView();
    target?.focus({preventScroll:true});
  }
  window.addEventListener('hashchange',reveal);
  window.addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    try { apply(sessionStorage.getItem('mala-tablica.reader') || script); } catch {}
  });
  if (location.hash) requestAnimationFrame(reveal);
  track('educational_page_viewed');
  document.addEventListener('click', event => {
    const a = event.target.closest('a');
    if (!a) return;
    if (a.dataset.focus) {
      try { sessionStorage.setItem('mala-tablica.focus.'+a.hash.slice(1),a.dataset.focus); } catch {}
    }
    if (a.hash && a.hash === location.hash && a.pathname === location.pathname) requestAnimationFrame(reveal);
    if (a.hasAttribute('download')) track('printable_download_clicked', a);
    if (a.dataset.placement) track('practice_cta_clicked', a);
    if (a.matches('.preview')) {
      track('printable_previewed', a);
      if (!dialog?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const image = dialog.querySelector('img');
      image.src = a.href;
      image.alt = a.querySelector('img').alt;
      dialog.showModal();
      dialog.scrollTop = 0;
      event.preventDefault();
    }
  });
})();
