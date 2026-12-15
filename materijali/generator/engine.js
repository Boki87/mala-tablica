// Version 1. A row stores the template, operation, seed and lock for all four groups.
(function (root) {
  'use strict';
  const names = ['Provera broja', 'Skup rešenja', 'Granični broj', 'Izbor između dva broja',
    'Sva rešenja u intervalu', 'Pronađi grešku', 'Prebroj rešenja', 'Najmanje ili najveće rešenje',
    'Školska biblioteka', 'Sportski dan', 'Dva uslova', 'Dopuni spisak'];
  const kinds = ['Brza vežba', 'Radni list', 'Pripremna kontrolna', 'Kontrolna vežba', 'Prilagođena vežba'];
  const levels = ['Mešovita', 'Osnovni nivo', 'Srednji nivo', 'Napredni nivo'];
  const defaults = {units:7, kind:2, level:0, groups:2, score:true, space:0, cyr:true};
  const ord = [0,1,4,5,6,7,8,10,2,3,9,11];
  const range = (a,b) => Array.from({length:b-a+1}, (_,i)=>a+i);
  const set = xs => '{' + xs.join(', ') + '}';
  const rnd = () => crypto.getRandomValues(new Uint32Array(1))[0];
  function random(seed) {
    return n => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ seed >>> 15, seed | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return Math.floor(((t ^ t >>> 14) >>> 0) * n / 4294967296);
    };
  }
  // Equal difficulty within a row: same operations, digit counts, carry and relation.
  // All three arithmetic forms come from the same fact a + b = c.
  function task({type,op,seed}, group) {
    const r = random(seed), points = 1+Math.floor(type/4);
    const carry = r(2), tens = r(4), hundreds = r(3), units = r(4);
    const maxTens=points===1?8:4;
    const i=(group+r(maxTens))%maxTens, j=(group+r(4))%4;
    const firstDigit=3+r(4);
    const aUnits=carry ? 10-firstDigit+units%firstDigit : units%(7-firstDigit);
    const a=(points===1 ? 0 : (hundreds+1)*100)+(1+i)*10+aUnits;
    const b=(points===3 ? (1+r(3))*100 : 0)+(points===1 ? 0 : (1+tens)*10)+firstDigit+j;
    const c=a+b;
    const bound=op===3 ? c : op===0 ? [0,10,110,410][points]+10*i+firstDigit+j : b;
    const swap=!!r(2);
    const less = !!r(2), sign = less !== (op===2) ? '<' : '>';
    const rhs = [bound,c,a,b][op];
    const expr = x => [String(x), swap ? x+' + '+a : a+' + '+x, c+' − '+x, x+' − '+a][op];
    const value = x => [x, a+x, c-x, x-a][op];
    const eq = expr('x')+' '+sign+' '+rhs;
    const ok = x => sign==='<' ? value(x)<rhs : value(x)>rhs;
    const edge = bound+(less ? -1 : 1);
    const check = x => expr(x)+(op ? ' = '+value(x) : '')+' '+sign+' '+rhs;
    const inverse = [String(bound), c+' − '+a+' = '+bound, c+' − '+a+' = '+bound, b+' + '+a+' = '+bound][op];
    const trend = ['', 'Veći sabirak daje veći zbir. ', 'Što više oduzimaš, manje ostaje. ', 'Kada x raste, raste i razlika. '][op];
    const rule = (op ? 'Granicu dobijamo računanjem '+inverse+'. ' : '')+trend+'Važi x '+(less?'<':'>')+' '+bound+'.';
    const equality = expr(bound)+' = '+rhs;
    const boundary = op ? equality+'.' : 'Jednakost nije dozvoljena.';
    const lo = bound-2-r(2), hi = lo+5;
    let candidates = range(lo,hi), prompt, answer, why;
    let solutions = candidates.filter(ok);
    const label = less ? 'najveće' : 'najmanje';

    const test = check(edge)+'. '+boundary;
    switch(type) {
      case 0: {
        const x = bound+r(3)-1;
        prompt = 'Da li je broj '+x+' rešenje nejednačine '+eq+'? Proveri uvrštavanjem.';
        answer = ok(x) ? 'Da' : 'Ne';
        why = (op?expr(x)+' = '+value(x)+'. ':'')+'Broj '+value(x)+(ok(x)?' je ':' nije ')+(sign==='<'?'manji':'veći')+' od '+rhs+'.';
        candidates = [x];
        break;
      }
      case 1:
        prompt = 'Zaokruži sve brojeve iz skupa '+set(candidates)+' koji su rešenja nejednačine '+eq+'.';
        answer = set(solutions);
        why = rule+' '+test;
        break;
      case 2:
        prompt = 'Među prirodnim brojevima od 0 do 1 000, uključujući nulu, nađi '+label+' rešenje nejednačine '+eq+'. Proveri i susedni broj koji nije rešenje.';
        answer = 'x = '+edge;
        why = rule+' '+test;
        break;
      case 3:
        candidates = [bound,edge].sort((x,y)=>x-y);
        prompt = 'Koji broj je rešenje nejednačine '+eq+', '+candidates[0]+' ili '+candidates[1]+'? Proveri oba.';
        answer = 'x = '+edge;
        why = rule+' '+test;
        break;
      case 4:
        prompt = 'Napiši sva rešenja nejednačine '+eq+' u skupu '+set(candidates)+'.';
        answer = set(solutions);
        why = rule+' U datom rasponu uzmi samo brojeve '+(less?'manje':'veće')+' od '+bound+'.';
        break;
      case 5:
        prompt = 'Lena tvrdi da su svi brojevi iz skupa '+set(solutions.concat(bound).sort((x,y)=>x-y))+' rešenja nejednačine '+eq+'. Koji broj je pogrešno navela? Objasni.';
        answer = 'Broj '+bound;
        why = boundary+' Znak '+sign+' isključuje jednakost. '+rule;
        break;
      case 6:
        prompt = 'Koliko brojeva iz skupa '+set(candidates)+' zadovoljava nejednačinu '+eq+'? Napiši ih.';
        answer = solutions.length+' '+(solutions.length===1?'rešenje':'rešenja')+' · '+set(solutions);
        why = rule+' '+test;
        break;
      case 7:
        prompt = 'Iz skupa '+set(candidates)+' izdvoj najmanje i najveće rešenje nejednačine '+eq+'.';
        answer = 'Najmanje je '+solutions[0]+', najveće je '+solutions.at(-1)+'.';
        why = rule+' Skup rešenja je '+set(solutions)+'.';
        break;
      case 8:
      case 9: {
        const books = type===8;
        const count = n => {
          const forms = books ? [op===3?'knjigu':'knjiga','knjige','knjiga'] : ['poen','poena','poena'];
          const index = n%100>=11&&n%100<=14 ? 2 : n%10===1 ? 0 : n%10>=2&&n%10<=4 ? 1 : 2;
          return n+' '+forms[index];
        };
        const start = books?'Na polici ima ':'Ekipa ima ';
        const action = books?'knjiga':'poena';
        const condition = 'Broj '+action+(books?' na polici':' na kraju igre')+' treba da bude '+(sign==='<'?'manji':'veći')+' od '+rhs+'.';
        const intro = [
          '',
          start+count(a)+'. '+(books?'Bibliotekarka dodaje knjige. ':'Ekipa osvaja još poena. '),
          start+count(c)+'. '+(books?'Deca pozajmljuju knjige. ':'Ekipa gubi poene. '),
          (books?'Deca su sa police uzela ':'Ekipa je izgubila ')+count(a)+'. '
        ][op];
        const verb = books ? ['može biti na polici','bibliotekarka može da doda','deca mogu da pozajme','je moglo biti na polici pre pozajmljivanja'][op] :
          ['ekipa može da ima','ekipa može još da osvoji','ekipa može da izgubi','je ekipa mogla da ima na početku'][op];
        const limit=less?'najviše':'najmanje';
        const question=op===3 ? (books?'Koliko je knjiga '+limit+' moglo biti na polici pre pozajmljivanja?':
          'Koliko je poena ekipa '+limit+' mogla da ima pre gubitka poena?'):'Koliko '+action+' '+limit+' '+verb+'?';
        prompt = intro+condition+' '+question+' Zapiši nejednačinu i proveri odgovor.';
        answer = eq+' · x = '+edge;
        why = 'Traženi broj označi sa x. '+rule+' '+test;
        break;
      }
      case 10: {
        const second = bound+(less?-3:3);
        const extra = 'x '+(less?'>':'<')+' '+second;
        prompt = 'Nađi sve prirodne brojeve do 1 000 koji ispunjavaju oba uslova. Prvi je '+eq+', a drugi '+extra+'. Objasni izbor.';
        solutions = range(bound-2,bound+2).filter(x=>ok(x)&&(less?x>second:x<second));
        answer = set(solutions);
        why = rule+' Važi i '+extra+'. Uzmi samo brojeve između '+Math.min(bound,second)+' i '+Math.max(bound,second)+', bez krajeva.';
        break;
      }
      case 11: {
        const missing = solutions[r(solutions.length)];
        prompt = 'Iz skupa '+set(candidates)+' Petar je za '+eq+' izdvojio rešenja '+set(solutions.filter(x=>x!==missing))+'. Koje je rešenje izostavio? Proveri i napiši ceo skup rešenja.';
        answer = 'Nedostaje '+missing+' · '+set(solutions);
        why = rule+' Provera za '+missing+' daje '+check(missing)+'.';
        break;
      }
    }
    return {prompt,answer,why,points,eq,candidates,bound,edge};
  }

  function operations(mask) {
    return [mask&1 ? 0 : null, mask&2 ? 1 : null, ...(mask&4 ? [2,3] : [])].filter(x=>x!==null);
  }
  function numbersOf(t) {
    return t.eq.match(/\d+/g).join(',');
  }
  function nextRow(state, index, mode='fresh') {
    const old=state.rows[index], ops=operations(state.units);
    const slot=mode!=='fresh' ? old.type : state.level ? (state.level-1)*4+index%4 :
      (state.rows.length===5 ? [0,1,4,5,8] : ord)[index];
    const type=mode==='type' ? slot-slot%4+(slot+1)%4 : slot;
    const cycle=ops.length===4 ? [0,1,2,3,1,2,1,3] : ops;
    const op=mode==='fresh' ? cycle[index%cycle.length] : old.op;
    const used=Array.from({length:4},(_,g)=>new Set(state.rows.filter(Boolean).map(row=>task(row,g).prompt)));
    const before=mode==='numbers' ? used.map((_,g)=>numbersOf(task(old,g))) : null;
    for(let attempt=0;attempt<500;attempt++) {
      const row={type,op,seed:rnd(),locked:false};
      if(used.every((set,g)=>{
        const candidate=task(row,g);
        return !set.has(candidate.prompt) && (!before || before[g]!==numbersOf(candidate));
      })) return row;
    }
    throw Error('Nije pronađena druga varijanta.');
  }
  function generate(settings,count,previous=[],rotate=false) {
    const s={...defaults,...settings,rows:Array.from({length:count},(_,i)=>previous[i]?.locked ? previous[i] : null)};
    const shift=1+rnd()%3;
    s.rows.forEach((row,i)=>{
      if(row) return;
      if(rotate && previous[i]) {
        const old=previous[i];
        s.rows[i]={...old,type:old.type-old.type%4+(old.type+shift)%4};
        s.rows[i]=nextRow(s,i,'numbers');
      } else s.rows[i]=nextRow(s,i);
    });
    return s;
  }
  // Portable recipe with version and error detection. No browser storage needed.
  function checksum(bytes) {
    return bytes.reduce((sum,b)=>(sum*31+b)&65535,1);
  }
  function encode(s) {
    const data=[s.units,s.kind,s.level,s.groups,Number(s.score),s.space,Number(s.cyr)];
    for(const {op,type,locked,seed} of s.rows)
      data.push(type+16*op+64*Number(locked),seed>>>24,seed>>>16&255,seed>>>8&255,seed&255);
    const sum=checksum(data);
    return 'MT3-1-'+btoa(String.fromCharCode(...data,sum>>>8,sum&255)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function decode(code) {
    if(!/^MT3-1-[\w-]{19,92}$/.test(code)) throw Error('code');
    const data=[...atob(code.slice(6).replaceAll('-','+').replaceAll('_','/'))].map(c=>c.charCodeAt(0));
    const sum=data.pop()+256*data.pop();
    const [units,kind,level,groups,score,space,cyr]=data;
    if(sum!==checksum(data)||!units||units>7||kind>4||level>3||groups<1||groups>4||score>1||space>1||cyr>1||
      (data.length-7)%5||data.length<12||data.length>67) throw Error('settings');
    const rows=[];
    for(let i=7;i<data.length;i+=5){
      const flags=data[i], type=flags&15, op=(flags>>4)&3;
      if(flags>127||type>=names.length||!operations(units).includes(op)) throw Error('row');
      const seed=(((data[i+1]*256+data[i+2])*256+data[i+3])*256+data[i+4]);
      rows.push({type,op,locked:!!(flags&64),seed});
    }
    const s={units,kind,level,groups,score:!!score,space,cyr:!!cyr,rows};
    if(encode(s)!==code) throw Error('format');
    return s;
  }
  // Keep an inequality on one line, especially when x precedes a minus sign.
  function typeset(text) {
    return text.replace(/(?:x|\d+)(?: [+=−<>] (?:x|\d+))+/g,expr=>expr.replaceAll(' ','\u00a0'))
               .replaceAll('1 000','1\u00a0000');
  }
  // Printed identifier pairs a key with its handout, independent of script or spacing.
  function sheetId(state) {
    let hash=2166136261;
    for(const {type,op,seed} of state.rows)
      for(const n of [type,op,seed]) hash=Math.imul(hash^n,16777619);
    return 'MT3-'+(hash>>>0).toString(36).toUpperCase().padStart(7,'0');
  }
  const api={task,typeset,sheetId,names,kinds,levels,defaults,generate,nextRow,encode,decode,operations};
  if(typeof module==='object') module.exports=api;
  else root.Exercises=api;
})(globalThis);
