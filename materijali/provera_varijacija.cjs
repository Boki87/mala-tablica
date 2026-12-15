// Run with Node after katalog.py --html. Validate V3 activities and compatibility.
'use strict';
const assert=require('node:assert/strict');
global.Exercises=require('./generator/engine.js');
require('../output/pdf/po-lekcijama/generator/book.js');
require('./generator/originals.js');
require('./generator/language.js');
require('./generator/lessons.js');
require('./generator/variations.js');
require('./generator/curriculum.js');
const E=Curriculum;
const saved='MT3-2-AwMDAQEAAAMHEC0Rb2JsYXN0LTMtcmF6bG9tY2kHCD9riYUQCUKdvf4tClAoLF0HC7GhAXkQCHF5Zc0tCdPb0b0HCry8wIoQC2DqVQQtCJvH3rsHCbeGdlNSkA';
const original=E.decode(saved);
assert.equal(E.encode(original),saved);
assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(original.rows.map(r=>E.task(r,0)))).digest('hex'),
  'e6fc2ef749c76766426db35225a077c96eb1d2d08f25409b21af51e6e435534b');
original.rows[0].locked=true;
const update=E.generate(original,10,original.rows,true);
assert.deepEqual(update.rows[0],original.rows[0]);
assert.deepEqual(E.decode(E.encode(update)),update);
assert.ok(E.encode(update).startsWith('MT3-4-'));
assert.throws(()=>E.decode(E.encode(update).replace('MT3-4','MT3-2')));

let total=0,checks=0;
function verify(t,r){
  for(const key of ['prompt','answer','why','name']){
    assert.equal(typeof t[key],'string');
    assert.ok(t[key].length&&!/NaN|undefined|Infinity|null|\$\{/.test(t[key]));
  }
  assert.equal(t.points,1+Math.floor(r.type/4));
  for(const line of t.fig){
    assert.ok(line.every(Number.isFinite));
    assert.ok(line[0]>=0&&line[0]<=235&&line[2]>=0&&line[2]<=235);
    assert.ok(line[1]>=0&&line[1]<=53&&line[3]>=0&&line[3]<=53);
  }
  const id=r.grade*100+r.lesson;
  const numbers=t.prompt.match(/\d+/g)?.map(Number)||[];
  if(id===316||id===432||id===404){
    const xs=t.answer.match(/\d+\/\d+/g)?.map(pair=>pair.split('/').map(Number));
    if(xs){
      const values=xs.map(([n,d])=>n/d);
      assert.ok(values.every(x=>x>0&&x<=1));
      if(t.answer.includes('>'))values.reverse();
      assert.ok(values.slice(1).every((x,i)=>x>values[i]),t.answer);
    }else {
      const [a,b,c,d]=numbers;
      assert.equal(t.answer,a*d<c*b?'Ana':'Luka');
    }
    checks++;
  }
  if(id===307&&r.topic!=='oblast-3-mere'){
    const [a,b,c]=numbers;
    const result=parseInt(t.answer);
    if(r.variant===1)assert.equal(result,a/((t.fig.length-1)/4));
    if(r.variant===2)assert.equal(result,a*b);
    if(r.variant===3)assert.equal(result,a-a/c);
    if(r.variant===4)assert.equal(t.answer,'1/'+a/b);
    checks++;
  }
  if([102,111,129,130,225,226,321,322,323,324,417,418,419,420].includes(id)){
    const sub=[111,130,226,322,418].includes(id),mul=[323,419].includes(id),div=[324,420].includes(id);
    const [x,y,z]=t.prompt.replace(/(\d) (?=\d{3}\b)/g,'$1').match(/\d+/g).map(Number);
    const n=mul?x*y:div?x/y:sub?x-y:x+y;
    const expected=r.variant===4?(mul?y/x:div?y*x:sub?y+x:y-x):n;
    if(r.variant===3)assert.equal(t.answer,n===z?'=':n>z?'>':'<');
    else assert.equal(Number(t.answer.replaceAll(' ','')),expected,t.prompt);
    checks++;
  }
}
for(const id of Object.keys(SchoolBook.names)){
  if(['3-5','3-35','3-36'].includes(id))continue;
  const s=E.initial(id);
  assert.deepEqual(s.rows.filter(r=>r.variant).map(r=>r.variant).sort(),[1,2,3,4],id);
  for(let v=1;v<=4;v++)for(let i=0;i<1000;i++){
    const r={...s.rows[0],type:(i%3)*4+v-1,variant:v,seed:Math.imul(i+v,0x9e3779b1)>>>0};
    verify(E.task(r,i%4),r);
    total++;
  }
}
for(const area of SchoolBook.topics)for(const l of area.pages) {
  if(area.id==='oblast-3-nejednacine')continue;
  for(let v=1;v<=4;v++){
    const row={topic:area.id,grade:area.grade,lesson:l,variant:v,seed:19,type:7+v};
    for(let g=0;g<4;g++)verify(E.task(row,g),row);
  }
}
console.log(total,'novih primera.',checks,'nezavisnih provera računa ili poređenja.');
