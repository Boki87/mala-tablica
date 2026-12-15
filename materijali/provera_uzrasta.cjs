// Run after katalog.py --html. Exercise templates in each teaching context.
'use strict';
const assert=require('node:assert/strict');
global.Exercises=require('./generator/engine.js');
for(const f of ['language','lessons','variations','originals'])require('./generator/'+f+'.js');
require('../output/pdf/po-lekcijama/generator/book.js');
require('../output/pdf/po-lekcijama/generator/text.js');
require('./generator/curriculum.js');
const E=Curriculum;
const cy=TablicaText.toCyrillic;
assert.equal(cy('1 ha = 100 a, a 5 cm < 1 m. IX i XI.'),'1 ha = 100 a, а 5 cm < 1 m. IX и XI.');
for(const [form,ns] of [['sedmica',[0,1,5,11,12,13,14,21,25,101,111,114,121]],['sedmice',[2,3,4,22,23,24,122]]]){
  for(const n of ns)assert.equal(SerbianMath.count(n,'sedmica','sedmice','sedmica'),n+' '+form);
}
for(const [expected,ns] of [['red',[1,21,101]],['reda',[2,3,4,22]],['redova',[0,5,11,12,13,14,111,112,114]]]){
  for(const n of ns)assert.equal(SerbianMath.rows(n),n+' '+expected);
}
const legacy='MT3-3-AwIDAQEAAQUBGSUmMBBvYmxhc3QtMy1icm9qZXZpAYgl5IbvGQrRa1yNJbsDXhS5Jgk3TBzHMKoUtZhMAQmw5nsCGapi5qOkJQiw8P_n-wI';
const old=E.decode(legacy);
assert.equal(E.encode(old),legacy);
old.rows[0].locked=true;
const reviewed=E.update(old);
assert.ok(old.rows.every(r=>r.original));
assert.ok(reviewed.rows.every(r=>!r.original));
assert.ok(reviewed.rows[0].locked);
assert.deepEqual(E.decode(E.encode(reviewed)),reviewed);
assert.notEqual(E.sheetId(old),E.sheetId(reviewed));
const mixed={...reviewed,rows:[old.rows[0],...reviewed.rows.slice(1)]};
assert.deepEqual(E.decode(E.encode(mixed)),mixed);
assert.equal(E.task(reviewed.rows[0],0).answer,'841 = 800 + 40 + 1');
assert.equal(E.task(reviewed.rows[2],0).answer,'Oduzmi 30. 450, 420');
let examples=0;
const lessons=new Set();
for(const area of SchoolBook.topics)for(const lesson of area.pages){
  const grade=area.grade,id=grade*100+lesson,topic=area.id;
  lessons.add(id);
  for(let type=0;type<12;type++)for(const variant of [0,1+type%4]){
    if(variant&&[305,335,336].includes(id))continue;
    for(let i=0;i<=100;i++){
      const op=id===335?1:id===336?2+i%2:id===305?i%4:0;
      const seed=i===100?878:Math.imul(i,0x9e3779b9)>>>0;
      const t=E.task({grade,lesson,topic,op,variant,seed,type},i%4);
      const msg=[t.prompt,t.answer,t.why].join(' | ');
      const context=topic+' '+id+' '+type+' '+variant+' '+seed+' '+msg;
      const all=msg.match(/\d{1,3}(?: \d{3})+|\d+/g)?.map(v=>+v.replaceAll(' ',''))||[];
      const limit=topic==='oblast-1-brojanje'?10:topic==='oblast-1-do-20'?20:[0,100,100,1000,Infinity][grade];
      assert.ok(Math.max(...all)<=limit,context);
      assert.doesNotMatch(msg,/\.\.|undefined|NaN|\?\.|!\.|\. ·| (\.|,)/,context);
      assert.ok((t.prompt.match(/(?:objasni|obrazloži)/gi)||[]).length<=1,context);
      if(grade===1)assert.doesNotMatch(t.prompt,/[·:×]/,context);
      if(grade===3)assert.doesNotMatch(msg.replace(/ : 10\b/g,''),/ : [1-9][0-9]+\b/,context);
      if(topic==='oblast-1-racun-do-100'){
        for(const [,x,op,y] of t.why.matchAll(/(\d+) ([+−]) (\d+)/g))
          assert.ok(op==='+'?x%10+y%10<10:x%10>=y%10,context);
      }
      if(!variant&&[122,425].includes(id)){
        const tail=t.prompt.split(/Izaberi rezultat|Proveri odgovor/)[1];
        if(tail)assert.doesNotMatch(tail,/\d\d/,context);
      }
      if(!variant&&[242,339].includes(id)&&type%2){
        const [,a,b,c]=t.prompt.match(/\((\d+) \+ (\d+)\) · (\d+)/);
        const n=(+a + +b)*c;
        assert.ok(n<=limit&&n===Number(t.answer),context);
      }
      if(i===0)assert.doesNotMatch(cy(msg),/[а-яђјљњћџ][a-zA-Z]|[a-zA-Z][а-яђјљњћџ]/i,context);
      examples++;
    }
  }
}
assert.equal(lessons.size,172);
console.log(lessons.size,'lekcije,',SchoolBook.topics.length,'oblasti,',examples,'primera za proveru uzrasta i jezika.');
