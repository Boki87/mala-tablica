// Run after katalog.py --html so that the generated and validated lesson index exists.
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
const names=Object.keys(SchoolBook.names);
assert.deepEqual([1,2,3,4].map(g=>names.filter(id=>id.startsWith(g+'-')).length),[34,43,50,45]);
assert.equal(SchoolBook.topics.length,45);
const legacy='MT3-1-BwQAAQEAAAJ9LGUaE3mdwMUmu5xoXzco3kyrFJ6idY4lqGuKsxpHNP-nOL9UJSGHQA';
const old=Exercises.decode(legacy), current=E.decode(legacy);
for(let g=0;g<4;g++)assert.deepEqual(old.rows.map(r=>Originals.inequality(r,g)),current.rows.map(r=>E.task(r,g)));
const val=str=>Number(str.replaceAll(' ','').replace(',','.'));
const numeric=str=>val(str.replace(/^(?:Tačno|Netačno)\. /,'').split(/ [a-z]/)[0]);
let generated=0,checked=0;
function math(row,t){
  assert.ok(t.prompt&&t.why&&t.answer&&!/undefined|NaN|Infinity|null/.test(JSON.stringify(t)));
  assert.equal(t.points,1+Math.floor(row.type/4));
  if(t.fig)for(const line of t.fig){
    assert.ok(line.every(Number.isFinite));
    assert.ok(line[1]>=-1&&line[1]<=53&&line[3]>=-1&&line[3]<=53);
  }
  const basic=t.prompt.match(/^(?:Izračunaj|Saberi pismeno|Oduzmi pismeno)\. ([0-9 ]+) ([+−·:]) ([0-9 ]+) = ___/);
  if(basic){
    const x=val(basic[1]),y=val(basic[3]);
    const n={'+':x+y,'−':x-y,'·':x*y,':':x/y}[basic[2]];
    assert.equal(n,numeric(t.answer),t.prompt);
    assert.ok(n>=0&&Number.isInteger(n));
    assert.ok(n<=[0,100,100,1000,Infinity][row.grade]);
    if(t.prompt.includes('Izaberi rezultat')){
      const choices=t.prompt.match(/rezultat \(([^)]+)\)/)[1].split(', ').map(val);
      assert.equal(new Set(choices).size,3);
      assert.ok(choices.includes(n)&&choices.every(i=>i>=0),t.prompt);
    }
    checked++;
  }
  const id=row.grade*100+row.lesson;
  const numbers=t.prompt.match(/\d+/g)?.map(Number)||[];
  if(id===303){
    const [x,y]=numbers;
    assert.deepEqual(t.answer.match(/\d+/g).map(Number),[Math.floor(x/y),x%y]);
    checked++;
  }
  if(id===434||id===435){
    const [u,v]=t.prompt.match(/\d+,\d+/g).map(val);
    assert.equal(Math.round((u+(id===434?v:-v))*100),Math.round(val(t.answer)*100));
    checked++;
  }
  if([343,344,427,428,436,437,438,439].includes(id)){
    let [x,y,z]=numbers;
    if([343,427,436,437].includes(id))y=z=x;
    assert.equal(numeric(t.answer),id<400?2*(x+y):id<430?x*y:id%2?x*y*z:2*(x*y+x*z+y*z),t.prompt);
    checked++;
  }
  if(id===331||id===332){
    const [x,y,z]=numbers;
    assert.equal(numeric(t.answer),id===331?x+y-z:z-x+y);
    checked++;
  }
}
for(const id of [...names,...SchoolBook.topics.map(t=>t.id)]) {
  const s=E.initial(id);
  assert.deepEqual(new Set(s.rows.map(r=>r.lesson)),new Set(s.units),id);
  for(let level=0;level<=3;level++){
    const sheet=E.generate({...s,level,groups:4},12);
    sheet.rows[0].locked=true;
    const second=E.generate(sheet,12,sheet.rows,true);
    assert.deepEqual(second.rows[0],sheet.rows[0]);
    assert.deepEqual(E.decode(E.encode(second)),second);
    for(let g=0;g<4;g++){
      const used=new Set();
      for(const row of second.rows){
        const t=E.task(row,g);
        if(level)assert.equal(t.points,level);
        assert.ok(s.units.includes(row.lesson));
        used.add(t.prompt+JSON.stringify(t.fig||[]));
      }
      assert.equal(used.size,12,id);
    }
  }
  if(!id.startsWith('oblast-')){
    for(let seed=0;seed<1000;seed++){
      const row={...s.rows[0],variant:undefined,seed:Math.imul(seed,2654435761)>>>0,type:seed%12};
      const t=E.task(row,seed%4);
      math(row,t);generated++;
    }
  }
}
console.log(names.length,'lekcije,',SchoolBook.topics.length,'oblasti,',generated,'primera,',checked,'nezavisnih provera rezultata.');
