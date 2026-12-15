// node materijali/provera_generatora.cjs
'use strict';
const assert=require('node:assert/strict');
const E=require('./generator/engine.js');
const numbers=text=>[...text.matchAll(/\d+/g)].map(m=>+m[0]);
const set=xs=>'{'+xs.join(', ')+'}';
function verify(t,type,op) {
  assert.ok(t.prompt && t.answer && t.why && !/undefined|NaN/.test(JSON.stringify(t)));
  assert.ok(numbers([t.prompt,t.answer,t.why].join(' ')).every(n=>n<=1000));
  const [left,sign,rhs]=t.eq.split(/ ([<>]) /);
  const [first,operator,second]=left.split(' ');
  const val=(token,x)=>token==='x'?x:+token;
  const value=x=>operator==='+'?val(first,x)+val(second,x):operator==='−'?val(first,x)-val(second,x):x;
  const ok=x=>value(x)>=0&&value(x)<=1000&&(sign==='<'?value(x)<+rhs:value(x)>+rhs);
  const less=ok(t.bound-1);
  assert.equal(value(t.bound),+rhs);
  assert.equal(ok(t.bound),false);
  assert.equal(ok(t.bound+1),!less);
  assert.equal(t.edge,t.bound+(less?-1:1));
  assert.ok(ok(t.edge));
  const xs=t.candidates.filter(ok);
  assert.ok(t.candidates.every(x=>x>=0 && value(x)>=0 && value(x)<=1000));
  if(type!==8&&type!==9) assert.ok(t.prompt.includes(t.eq));
  switch(type){
    case 0: assert.equal(t.answer,xs.length?'Da':'Ne'); break;
    case 1: case 4: assert.equal(t.answer,set(xs));break;
    case 2: case 3: assert.equal(t.answer,'x = '+t.edge);break;
    case 5: {
      const proposed=numbers(t.prompt.match(/\{[^}]+\}/)[0]);
      assert.deepEqual(proposed.filter(x=>!ok(x)),[t.bound]);
      assert.equal(t.answer,'Broj '+t.bound);
      break;
    }
    case 6: assert.deepEqual(numbers(t.answer),[xs.length,...xs]);break;
    case 7: assert.deepEqual(numbers(t.answer),[Math.min(...xs),Math.max(...xs)]);break;
    case 8: case 9:
      assert.ok(t.prompt.includes((sign==='<'?'manji':'veći')+' od '+rhs+'.'));
      assert.ok(t.prompt.includes(less?'najviše':'najmanje'));
      assert.deepEqual(numbers(t.prompt),op?[numbers(left)[0],+rhs]:[+rhs]);
      assert.equal(t.answer,t.eq+' · x = '+t.edge);
      break;
    case 10: {
      const [,rel,lim]=t.prompt.match(/drugi x ([<>]) (\d+)/);
      const expected=[];
      for(let x=0;x<=1000;x++) if(ok(x)&&(rel==='<'?x<+lim:x>+lim)) expected.push(x);
      assert.equal(t.answer,set(expected));assert.equal(expected.length,2);
      break;
    }
    case 11: {
      const listed=numbers(t.prompt.match(/\{[^}]+\}/g)[1]);
      const omitted=xs.filter(x=>!listed.includes(x));
      assert.equal(omitted.length,1);
      assert.deepEqual(numbers(t.answer),[...omitted,...xs]);
    }
  }
  assert.equal(t.points,1+Math.floor(type/4));
  if(type!==0)assert.ok(t.why.includes('x '+(less?'<':'>')+' '+t.bound));
  const carry=operator==='+'?val(first,t.bound)%10+val(second,t.bound)%10>=10:
    operator==='−'?val(first,t.bound)%10<val(second,t.bound)%10:false;
  return [operator,sign,carry,xs.length,t.points,String(t.bound).length,String(rhs).length];
}
for(let type=0;type<E.names.length;type++) {
  const unique=new Set();
  for(let seed=0;seed<1200;seed++) {
    const op=seed%4, prompts=new Set();
    let baseline;
    for(let g=0;g<4;g++){
      const t=E.task({type,op,seed},g);
      const signature=verify(t,type,op);
      if(g) assert.deepEqual(signature,baseline);
      else baseline=signature;
      prompts.add(t.prompt);unique.add(t.prompt);
    }
    assert.equal(prompts.size,4);
  }
  assert.ok(unique.size>=1000);
  console.log(E.names[type],unique.size);
}
for(let units=1;units<=7;units++) for(let level=0;level<=3;level++) for(let count=1;count<=12;count++) {
  const state=E.generate({units,level,groups:4},count);
  state.rows[0].locked=true;
  state.rows.reverse();
  const next=E.generate(state,count,state.rows,true);
  assert.deepEqual(next.rows.at(-1),state.rows.at(-1));
  assert.deepEqual(E.decode(E.encode(next)),next);
  for(let group=0;group<4;group++){
    assert.equal(new Set(next.rows.map(r=>E.task(r,group).prompt)).size,count);
    for(const r of next.rows) {
      assert.ok(E.operations(units).includes(r.op));
      if(level) assert.equal(E.task(r,group).points,level);
    }
  }
}
const sheet=E.generate({},8);
assert.equal(sheet.rows.reduce((s,r)=>s+E.task(r,0).points,0),16);
assert.throws(()=>E.decode(E.encode(sheet).replace('MT3-1-','MT3-2-')));
assert.throws(()=>E.decode(E.encode(sheet).slice(0,-2)));
console.log('57 600 zadataka i 336 kombinacija podešavanja OK');
