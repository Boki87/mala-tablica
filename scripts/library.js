// Bundled with the same Serbian search functions as the offline edition.
const find = id => document.getElementById(id);
const input=find('find'), grade=find('school-grade'), kind=find('material');
const saved=history.state?.library;
let limit=saved?.limit || 12;
if(saved) {
  input.value=saved.query;
  grade.value=saved.grade;
  kind.value=saved.kind;
}
for(const entry of entries) {
  entry.words=entry.keywords.map(v=>tokens(v).map(stem));
  entry.title=fold(entry.title);
}
function update() {
  const q=fold(input.value);
  const gradePattern=/\b([1-4])\s*razred[a]?\b/;
  const chosen=grade.value||q.match(gradePattern)?.[1];
  const phrase=q.replace(gradePattern,'').trim();
  const words=tokens(phrase).map(stem);
  const list=find('results');
  list.replaceChildren();
  const visible=!!(q||kind.value||(!grade.hidden && chosen));
  find('matches').hidden=!visible;
  history.replaceState({...history.state,library:{query:input.value,grade:grade.value,kind:kind.value,limit}},'');
  if(!visible)return;
  const matches=entries.filter(e=>(!chosen||e.grade===+chosen)&&(!kind.value||e.area===(kind.value==='area')))
    .map(e=>({e,points:score({...e,lat:e.keywords},words,phrase)}))
    .filter(r=>r.points>=0).sort((a,b)=>b.points-a.points||Number(b.e.area)-Number(a.e.area));
  document.querySelector('#matches strong').textContent=matches.length?'Broj rezultata · '+matches.length:'Nema rezultata. Probaj kraći naziv ili obriši filtere.';
  for(const {e} of matches.slice(0,limit)) {
    const link=document.createElement('a'), category=document.createElement('small');
    link.href=e.href;
    if(kind.value && !e.area)link.dataset.focus=kind.value;
    category.textContent=e.grade+'. razred · '+(e.area?'Cela oblast':({sheet:'Radni list',test:'Kratka kontrolna',example:'Rešeni primer'}[kind.value]||'Lekcija'));
    link.append(category,e.keywords[0]);
    list.append(link);
  }
  find('more').hidden=limit>=matches.length;
}
find('clear').onclick=()=>{
  input.value=kind.value='';
  if(!grade.hidden)grade.value='';
  limit=12;update();input.focus();
};
find('more').onclick=()=>{limit+=12;update()};
input.oninput=kind.onchange=grade.onchange=()=>{limit=12;update()};
document.querySelector('.finder').hidden=false;
update();
