// Frozen question renderers for existing MT*-1 / MT*-2 / MT*-3 links.
// Never use these to create new rows.
globalThis.Originals=((globalThis)=>{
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
        prompt = 'Među brojevima od 0 do 1 000 nađi '+label+' rešenje nejednačine '+eq+'. Proveri i susedni broj koji nije rešenje.';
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
        prompt = 'Napiši sva rešenja nejednačine '+eq+' među brojevima od '+lo+' do '+hi+', uključujući oba kraja.';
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
          const forms = books ? ['knjiga','knjige','knjiga'] : ['poen','poena','poena'];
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
        const verb = books ? ['može biti na polici','bibliotekarka može da doda','deca mogu da pozajme','je moglo biti na polici na početku'][op] :
          ['ekipa može da ima','ekipa može još da osvoji','ekipa može da izgubi','je ekipa mogla da ima na početku'][op];
        prompt = intro+condition+' Koliko '+action+' '+(less?'najviše':'najmanje')+' '+verb+'? Zapiši nejednačinu i proveri.';
        answer = eq+' · x = '+edge;
        why = 'Traženi broj označi sa x. '+rule+' '+test;
        break;
      }
      case 10: {
        const second = bound+(less?-3:3);
        const extra = 'x '+(less?'>':'<')+' '+second;
        prompt = 'Nađi sve brojeve od 0 do 1 000 koji ispunjavaju oba uslova. Prvi je '+eq+', a drugi '+extra+'. Objasni izbor.';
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

// Mathematical templates for the catalogue. Work with integers, including scaled lengths.
globalThis.Lessons = (() => {
  const interval=n=>Array.from({length:n},(_,i)=>i);
  const dec=(n,k=2)=>(n/10**k).toFixed(k).replace('.',',');
  const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const roman=n=>{
    let s='';
    for(const [v,t] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])
      while(n>=v){s+=t;n-=v}
    return s;
  };
  function build(row,group) {
    const {grade:g,lesson:l,type,seed,topic}=row;
    const id=g*100+l, level=Math.floor(type/4)+1, mode=type%4, odd=mode%2;
    let z=seed;
    // Use a common offset for all groups and cycle the values in the allowed interval.
    const pick=(min,max,offset=group)=>{
      z=(Math.imul(z,1664525)+1013904223)>>>0;
      const size=max-min+1;
      if(size<1) throw Error('Invalid range '+id);
      return min+(Math.floor(z/4294967296*size)+offset)%size;
    };
    const a=pick(2,8), b=pick(2,9), c=pick(1,6), d=pick(1,9);
    const fig=[];
    const line=(x,y,X,Y,w=1.2)=>fig.push([x,y,X,Y,w]);
    const path=(pts,w)=>pts.slice(1).forEach(([x,y],i)=>line(...pts[i],x,y,w));
    function rect(x,y,w,h,pen){path([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],pen)}
    function circle(x,y,r,w){
      path(interval(33).map(i=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16)]),w);
    }
    const grid=(nx,ny,sz=8)=>{
      for(let i=0;i<=nx;i++) line(i*sz,0,i*sz,ny*sz,.45);
      for(let i=0;i<=ny;i++) line(0,i*sz,nx*sz,i*sz,.45);
    };
    function result(prompt,answer,why){
      if(level===3 && !/Objasni|obrazloži|Proveri|Napiši jednačinu/.test(prompt)) {
        prompt+=(/[.?!]$/.test(prompt)?' ':'. ')+'Objasni kako znaš.';
      }
      return {prompt,answer:String(answer),why,points:level,fig};
    }
    function num(prompt,n,why,unit='',step=1) {
      const suffix=unit?' '+unit:'';
      const correct=fmt(n)+suffix;
      const max=g===1&&[109,110,123].includes(id)?10:g===1&&[102,111].includes(id)?20:[0,100,100,1000,Infinity][g];
      if(mode===1 || (mode===0 && level===1)) {
        const opts=[n,n+step<=max?n+step:n-2*step,n>=step?n-step:n+2*step];
        const k=pick(0,2);
        prompt+=' Izaberi rezultat ('+opts.slice(k).concat(opts.slice(0,k)).map(fmt).join(', ')+').';
      }
      if(mode===2 || (mode===0 && level===3)) {
        const right=pick(0,1)===1;
        const guess=right?n:n+(n>=step&&(d%2||n+step>max)?-step:step);
        prompt+=` Proveri odgovor „${fmt(guess)}${suffix}“.`;
        return result(prompt,(right?'Tačno. ':'Netačno. ')+correct,why);
      }
      if(mode===3) prompt+=' Objasni postupak.';
      return result(prompt,correct,why);
    }
    function calc(x,op,y,lead='Izračunaj',unit='') {
      const n={'+':x+y,'−':x-y,'·':x*y,':':x/y}[op];
      if(n<0||!Number.isInteger(n)) throw Error('Arithmetic '+id);
      const expr=`${fmt(x)} ${op} ${fmt(y)}`;
      const check={'+':`${fmt(n)} − ${fmt(y)} = ${fmt(x)}`,'−':`${fmt(n)} + ${fmt(y)} = ${fmt(x)}`,
        '·':`${fmt(y)} · ${fmt(x)} = ${fmt(n)}`,':':`${fmt(n)} · ${fmt(y)} = ${fmt(x)}`}[op];
      return num(`${lead}. ${expr} = ___`,n,expr+' = '+fmt(n)+'. Provera je '+check+'.',unit);
    }
    function unknown(k) {
      const x=g===1?pick(2,9):g===2||k>=3?a:pick(110,430);
      const y=g===1?pick(1,9):g===2||k>=3?b:pick(105,390);
      const name=g===1?'___':'x', s=x+y,p=x*y;
      const [expr,n,inverse]=[
        [odd?`${y} + ${name} = ${s}`:`${name} + ${y} = ${s}`,x,`${s} − ${y}`],
        [`${name} − ${y} = ${x}`,s,`${x} + ${y}`],
        [`${s} − ${name} = ${x}`,y,`${s} − ${x}`],
        [odd?`${y} · x = ${p}`:`x · ${y} = ${p}`,x,`${p} : ${y}`],
        [`x : ${y} = ${x}`,p,`${x} · ${y}`],
        [`${p} : x = ${x}`,y,`${p} : ${x}`]
      ][k];
      return num(`Odredi nepoznati broj. ${expr}.`,n,`${inverse} = ${n}. Provera je ${expr.replace(name,n)}.`);
    }
    function numberLine(step,limit){
      const x=pick(0,Math.floor(limit/step)-6)*step;
      const index=mode+2;
      line(5,24,155,24);
      for(let i=0;i<=6;i++)line(5+25*i,19,5+25*i,29);
      circle(5+25*index,24,3,2.4);
      const n=x+step*index;
      return num(`Na prvoj crtici je ${fmt(x)}, a na drugoj ${fmt(x+step)}. Koji broj je zaokružen?`,n,
        `Korak je ${step}. Od prve crtice pređi ${index} razmaka udesno. Stižeš do broja ${fmt(n)}.`,'',step);
    }
    function series(step,limit){
      const start=pick(0,Math.floor(limit/step)-4)*step;
      const xs=interval(5).map(i=>start+i*step);
      if(odd) xs.reverse();
      const index=[4,3,1,2][mode], n=xs[index];
      xs[index]='___';
      return result('Pronađi pravilo i dopuni niz. '+xs.join(', '),n,`Svaki sledeći broj je za ${step} ${odd?'manji':'veći'} od prethodnog.`);
    }
    function measure(u,v,rate,limit=8) {
      const x=pick(1,limit), y=level===1 && mode<2 ? 0 : pick(1,rate-1);
      const whole=x*rate+y, mixed=x+' '+u+(y?' '+y+' '+v:'');
      const why=`${x} · ${fmt(rate)}${y?' + '+y:''} = ${fmt(whole)}. Zato je ${mixed} = ${fmt(whole)} ${v}.`;
      if(odd) return result(`Izrazi ${fmt(whole)} ${v} u ${u} i ${v}.`,x+' '+u+' '+y+' '+v,why);
      return num(`Koliko ${v} ima u ${mixed}?`,whole,why,v);
    }
    function rounding(unit,max) {
      const x=pick(1,Math.floor(max/unit)-1)*unit+pick(1,unit-1);
      const n=Math.round(x/unit)*unit;
      return num(`Zaokruži ${fmt(x)} na najbližu ${unit===10?'deseticu':unit===100?'stotinu':'hiljadu'}.`,n,
        `Ostatak pri deljenju sa ${fmt(unit)} je ${x%unit}. ${x%unit>=unit/2?'Zaokruži naviše.':'Zaokruži naniže.'} Dobijaš ${fmt(n)}.`,'',unit);
    }
    function bars(scale) {
      const vals=[a,b,c];
      vals.forEach((h,i)=>rect(8+i*23,49-h*5,14,h*5,1.6));
      line(0,49,80,49);
      for(let k=1;k<=9;k++)line(0,49-5*k,80,49-5*k,.4);
      const sum=level===1?a:level===2?a+b:a+b+c;
      const what=['prvog dana','prva dva dana ukupno','sva tri dana ukupno'][level-1];
      return num(`Stubići sleva nadesno prikazuju tri dana. Vrednost jednog polja je ${scale}. Koliko je glasova bilo ${what}?`,sum*scale,
        `Broj polja sleva nadesno je ${vals.join(', ')}. Za traženi period ima ih ${sum}. ${sum} · ${scale} = ${sum*scale}.`);
    }
    function lengthClock() {
      const h=pick(1,11), m=pick(0,level===1?1:3)*(level===1?30:15);
      circle(30,26,24);
      const hand=(t,len,w,r=0)=>{
        const sn=Math.sin(t*2*Math.PI),cs=-Math.cos(t*2*Math.PI);
        line(30+r*sn,26+r*cs,30+len*sn,26+len*cs,w);
      };
      for(let i=0;i<12;i++) hand(i/12,24,1,21);
      hand((h+m/60)/12,13,2.8);hand(m/60,20,1.3);
      const extra=mode*5;
      return result(extra?`Na satu je prepodne. Koliko će sati biti za ${extra} minuta?`:'Koliko sati pokazuje časovnik pre podne?',
        (h+Math.floor((m+extra)/60))+' h '+(m+extra)%60+' min',`Mala kazaljka pokazuje sate, velika minute. Sada je ${h} h ${m} min.`+(extra?` Dodaj ${extra} min.`:''));
    }
    switch(id) {
      case 441: {
        const x=pick(100,99999);
        if(odd)return result(`Iva kaže da je ${fmt(x)} najveći prirodan broj. Da li je u pravu? Napiši sledeći broj.`,`Ne. ${fmt(x+1)}`,`Svaki prirodan broj ima sledbenika. ${fmt(x)} + 1 = ${fmt(x+1)}.`);
        return result(`Koliko prirodnih brojeva ima između ${fmt(x)} i ${fmt(x+a)}, bez krajeva?`,a-1,`Razlika je ${a}. Kada isključimo krajeve, ostaje ${a} − 1 = ${a-1}.`);
      }
      case 101: case 120: case 301: case 401: case 424: {
        const x=g===1?pick(11,98):g===3?pick(101,998):pick(10001,9999999);
        if(id===424&&mode===0)return result(`Napiši najmanji broj iz skupa prirodnih brojeva sa nulom i prethodnika broja ${fmt(x)}.`,`0 i ${fmt(x-1)}`,`Skup počinje nulom. Prethodnik je ${fmt(x)} − 1 = ${fmt(x-1)}.`);
        if(id===401&&odd){
          const m=pick(1,9),z=pick(1,999),u=pick(10,999);
          return result(`Napiši ciframa broj koji ima ${m} miliona, ${z} hiljada i još ${u} jedinica.`,fmt(1000000*m+1000*z+u),'Iza klase miliona napiši po tri cifre za klasu hiljada i klasu jedinica. Dopuni nulama sleva.');
        }
        if(mode===0||mode===3) {
          const y=x+pick(1,g===1?100-x: g===3?1000-x:10000);
          const xs=d%2?[x,y]:[y,x];
          return result(`Koji broj je ${odd?'manji':'veći'}, ${fmt(xs[0])} ili ${fmt(xs[1])}?`,fmt(odd?x:y),`${fmt(x)} < ${fmt(y)}. Uporedi cifre od najvišeg mesta.`);
        }
        return result(`Napiši ${odd?'prethodnika':'sledbenika'} broja ${fmt(x)}.`,fmt(odd?x-1:x+1),`${fmt(x)} ${odd?'−':'+'} 1 = ${fmt(odd?x-1:x+1)}.`);
      }
      case 102: case 111: case 201: case 225: case 226: {
        const x=g===1?pick(5,9):pick(1,8)*10+pick(5,9);
        const y=pick(11-x%10,9);
        return id===111||id===226||id===201&&odd?calc(x+y,'−',y):calc(x,'+',y);
      }
      case 103: case 129: case 130: {
        const x=pick(1,5)*10+pick(1,5), y=pick(1,3)*10+pick(1,4);
        return id===130||id===103&&odd?calc(x+y,'−',y):calc(x,'+',y);
      }
      case 104: case 126: case 127: case 128:
        return unknown(id===104?mode%3:l-26);
      case 106: case 132: case 216: {
        if(id===106&&topic==='oblast-1-linije')return num(`Dužina trake u kockicama je ${a+c}. Postavljeno ih je ${a}. Koliko još treba?`,c,`${a+c} − ${a} = ${c}.`);
        const price=pick(1,8)*10, more=g===1?d:pick(1,19), total=price+more;
        if(l===32&&!odd||id===106) return num(`U kasici je ${price} din. Dodaješ još ${more} din. Koliko je to ukupno?`,total,`Saberi iznose. ${price} + ${more} = ${total}.`,'din.');
        return num(`Cena olovke je ${total} din. Plaćaš novčanicom od 100 dinara. Koliki je kusur?`,100-total,`Od datog iznosa oduzmi cenu. 100 − ${total} = ${100-total}.`,'din.');
      }
      case 107: case 109: case 110: case 123: case 133: {
        const x=pick(1,8), y=pick(1,10-x);
        if(id===133) return odd?calc(10,'+',x):calc(10+x,'−',x);
        if(id===123) return odd?calc(10,'−',x):num(`Dopuni do 10. ${x} + ___ = 10.`,10-x,`10 − ${x} = ${10-x}.`);
        if(id===110) return odd?calc(x+y,'−',y):calc(x,'+',y);
        if(id===109){
          const n=pick(1,10);
          interval(n).forEach(i=>circle(6+13*i,13,4));
          if(mode===2)return result('Koliko još kružića treba da nacrtaš da ih bude 10?',10-n,
            `Na slici ih ima ${n}. Do deset nedostaje 10 − ${n} = ${10-n}.`);
          const extra=odd?pick(1,n):0;
          return result('Prebroj kružiće.'+(extra?` Precrtaj ${extra}. Koliko ostaje?`:''),n-extra,
            `Ukupno ih ima ${n}.`+(extra?` ${n} − ${extra} = ${n-extra}.`:''));
        }
        const base=topic==='oblast-1-racun-do-100'?10*a:topic==='oblast-1-do-20'?10:0;
        const u=base+x+y;
        return num(`Broj perli u kutiji je ${u}. Ana uzima ${y}. Koliko perli ostaje?`,u-y,`Oduzmi ono što je uzela. ${u} − ${y} = ${u-y}.`);
      }
      case 119: case 337: case 423:
        return numberLine(g===1?[1,2,5,10][mode]:g===3?5*a:1000*a,g===1?100:g===3?1000:1000000);
      case 108: case 212: case 348:
        if(id===108&&topic==='oblast-1-novac-i-podaci')return num(`U kasici je bilo ${a*10} din. Dodato je još ${b} din. Koliko sada ima dinara?`,a*10+b,`${a*10} + ${b} = ${a*10+b}.`,'din.');
        if(id===212&&odd) return rounding(10,100);
        return series(g===4?1000*a:g===3?[2,5,10,20][mode]:[1,2,5,10][mode],g===4?1000000:g===3?1000:100);
      case 112: {
        const n=pick(2,18);
        return result(`Mila je ${n}. u redu. Koliko dece stoji ${odd?'iza nje ako je u redu 20 dece':'ispred nje'}?`,odd?20-n:n-1,
          odd?`Posle njenog mesta ostaje još 20 − ${n} = ${20-n} mesta.`:`Milu ne brojimo. ${n} − 1 = ${n-1}.`);
      }
      case 113: return num(`Dužinu merimo jednakim štapićima. Potrebno ih je ${a+c}, a imamo ${c}. Koliko nedostaje?`,a,`${a+c} − ${c} = ${a}.`);
      case 121: {
        const x=pick(1,99), even=x%2===0;
        return result(`Da li je broj ${x} paran ili neparan?`+(odd?' Napiši i sledeći paran broj.':''),
          (even?'Paran':'Neparan')+(odd?' · '+(x+(even?2:1)):''),
          `Poslednja cifra je ${x%10}. Parni brojevi se završavaju cifrom 0, 2, 4, 6 ili 8.`);
      }
      case 122: case 425: {
        const x=g===1?pick(11,99):pick(10001,9999999);
        const pos=g===1?mode%2:mode+1, unit=10**pos, digit=Math.floor(x/unit)%10;
        const place=['jedinica','desetica','stotina','hiljada','desetica hiljada'][pos];
        return num(`Koja je cifra na mestu ${place} u broju ${fmt(x)}?`,digit,`Broj mesta zdesna je ${pos+1}. Vrednost te cifre je ${fmt(digit*unit)}.`);
      }
      case 124: case 217: {
        const x=g===1?a:a*10+d, y=10-x%10, z=g===1?c:b;
        return result(`Združi sabirke da lakše izračunaš ${x} + ${z} + ${y}.`,x+y+z,`(${x} + ${y}) + ${z} = ${x+y} + ${z} = ${x+y+z}.`);
      }
      case 125: case 218: {
        const x=g===1?a:10*a, y=d;
        return result(`Ako je ${x} + ${y} = ${x+y}, dopuni ${x+y} − ${odd?x:y} = ___.`,odd?y:x,'Kada od zbira oduzmeš jedan sabirak, dobijaš drugi.');
      }

      case 202: case 228: case 229: case 230: case 231: case 232: case 233: case 234: case 235: case 236: {
        const x=l===2?a:[2,5,10,3,4,6,7,8,9][l-28],y=pick(1,10);
        if(topic==='oblast-2-delovi') return num(`Koliko iznosi 1/${x} broja ${x*y}?`,y,`Podeli celinu na ${x} jednakih delova. ${x*y} : ${x} = ${y}.`);
        return odd?calc(x*y,':',x):calc(y,'·',x);
      }
      case 203: case 242: case 339: case 443: {
        if(l===3&&topic==='oblast-2-jednacine') return unknown(mode);
        const x=g===2?a:g===3?a*10:a*100;
        const y=g===2?c:c*10;
        if(odd) return num(`Izračunaj (${x} + ${y}) · ${b}.`,(x+y)*b,`Prvo zagrada. ${x} + ${y} = ${x+y}. Zatim ${x+y} · ${b} = ${(x+y)*b}.`);
        return num(`Izračunaj ${x} + ${y} · ${b}.`,x+y*b,`Prvo množi. ${y} · ${b} = ${y*b}. Zatim saberi ${x} + ${y*b} = ${x+y*b}.`);
      }
      case 204: case 307: {
        if(topic==='oblast-3-mere')return measure('kg','g',1000);
        const den=g===2?[2,4,8,10][mode]:a;
        const x=pick(2,10), n=den*x;
        return num(`Celina ima ${n} jednakih polja. Koliko polja čini 1/${den} celine?`,x,`Podeli ${n} na ${den} jednakih delova. ${n} : ${den} = ${x}.`);
      }
      case 206: case 215: case 227: case 325: {
        if(id===215&&mode===2){
          const weeks=pick(1,7), days=pick(1,6);
          return num(`Koliko dana traje izlet koji obuhvata ${weeks} punih sedmica i još ${days} dana?`,7*weeks+days,
            `Sedmica ima 7 dana. ${weeks} · 7 + ${days} = ${weeks*7+days}.`);
        }
        if(id===215||id===206&&topic==='oblast-2-vreme-novac')return lengthClock();
        const n=pick(1,g===2?100:1000);
        const pieces=roman(n).match(/CM|CD|XC|XL|IX|IV|./g);
        return result(odd?`Napiši broj ${n} rimskim ciframa.`:`Napiši broj ${roman(n)} arapskim ciframa.`,
          odd?roman(n):n,`Čitaj sleva nadesno. ${pieces.join(' + ')} predstavlja broj ${n}. Manja cifra ispred veće oduzima se od nje.`);
      }
      case 207: case 306: case 408: case 416: {
        if(topic==='oblast-2-delovi') return num(`Koliko je polovina polovine broja ${4*a}?`,a,`${4*a} : 2 = ${2*a}, a ${2*a} : 2 = ${a}.`);
        if(topic==='oblast-2-vreme-novac')return num(`Kupiš dve olovke po ${a*5} dinara. Koliki je kusur od 100 dinara?`,100-10*a,`2 · ${a*5} = ${10*a}. Zatim 100 − ${10*a} = ${100-10*a}.`,'din.');
        if(g===2)return num(`Broj kutija je ${a}. U svakoj je po ${b} olovaka. Ana dodaje još ${c}. Koliko ih sada ima?`,a*b+c,`U kutijama je ${a} · ${b} = ${a*b}. Dodaj ${c} i dobijaš ${a*b+c}.`);
        if(g===3){
          const per=pick(12,48), n=per*a-d;
          return num(`Predstava traje ${b*10} minuta. U sali ima ${a} redova sa po ${per} mesta. Došlo je ${n} gledalaca. Koliko je mesta slobodno?`,d,
            `Trajanje nije potrebno. Mesta ima ${a} · ${per} = ${a*per}. Oduzmi broj gledalaca. ${a*per} − ${n} = ${d}.`);
        }
        if(id===408){
          const tickets=10+a, fare=b*100, price=c*50, n=fare+tickets*price;
          return num(`Ulaznica košta ${price} dinara. Prevoz za celu grupu je ${fmt(fare)} dinara. Koliko novca ukupno treba za ${tickets} ulaznica i prevoz?`,n,
            `Ulaznice koštaju ${tickets} · ${price} = ${fmt(tickets*price)} dinara. Dodaj prevoz od ${fmt(fare)} dinara. Ukupno ${fmt(n)} dinara.`,'din.');
        }
        const pack=10*a,n=pack*b+c;
        return num(`Školi treba ${n} svezaka. Prodaju se u paketima od po ${pack}. Koliko najmanje paketa mora da kupi?`,b+1,
          `${b} · ${pack} = ${b*pack}. Za ostatak od ${c} treba još jedan paket. Ukupno ${b+1}.`);
      }
      case 208: case 243: case 314: case 414: {
        if((id===414||id===243)&&odd){
          const step=g===2?2:pick(3,10);
          grid(7,9,5);
          return result(`Nacrtaj stubiće za tri tima. Brojevi glasova su ${a*step}, ${b*step} i ${c*step}. Vrednost jednog polja je ${step}.`,`Visine su ${a}, ${b} i ${c} polja.`,
            `Svaki broj glasova podeli sa ${step}. Nacrtaj tri stubića od donje linije mreže.`);
        }
        return bars(g===2?2:g===3?5:10);
      }
      case 209: return odd?calc(mode===1?0:a,':',mode===1?a:1):calc(a,'·',mode===0?0:1);
      case 210: case 241: case 413: case 445: {
        const x=g===2?a:a*100+d,y=pick(2,5),z=pick(1,4);
        if(id===241&&odd)return result(`Podeli svaki sabirak. (${x*y} + ${x*z}) : ${x} = ___`,y+z,`${x*y} : ${x} + ${x*z} : ${x} = ${y} + ${z} = ${y+z}.`);
        return result(`Izračunaj na dva načina. ${x} · (${y} + ${z}) = ___`,fmt(x*(y+z)),`Prvo saberi. ${x} · ${y+z} = ${x*(y+z)}. Ili pomnoži svaki sabirak. ${x*y} + ${x*z} = ${x*(y+z)}.`);
      }
      case 211: return unknown(odd?4:5);
      case 219: case 220: case 221: case 222: case 223: case 224: return unknown(l-19);
      case 237: {
        const x=pick(2,10),y=pick(1,8), s=x*y;
        return result(`Izdvoj sve sadržaoce broja ${x} iz skupa {${s-1}, ${s}, ${s+1}, ${s+x}}.`,`${s}, ${s+x}`,`${s} = ${x} · ${y}, a ${s+x} = ${x} · ${y+1}. Ostali se ne dele bez ostatka.`);
      }
      case 240: return odd?measure('dm','cm',10):measure('m','dm',10);
      case 302: case 321: case 322: case 402: case 417: case 418: {
        const x=g===3?pick(135,490):pick(10814,480981), y=g===3?pick(111,495):pick(13754,505980);
        const sub=l===22||id===418||l===2&&odd;
        return sub?calc(x+y,'−',y,'Oduzmi pismeno'):calc(x,'+',y,'Saberi pismeno');
      }
      case 303: {
        const r=pick(1,b-1),q=pick(11,99),n=q*b+r;
        return result(`Podeli ${n} sa ${b}. Napiši količnik i ostatak.`,`Količnik ${q}, ostatak ${r}`,`${n} = ${q} · ${b} + ${r}. Ostatak ${r} je manji od delioca ${b}.`);
      }
      case 304: {
        const x=pick(85,342),y=pick(75,310);
        return num(odd?`U biblioteku je stiglo još ${y} knjiga. Sada ih je ${x+y}. Koliko je bilo na početku? Napiši jednačinu.`:
          `Iz biblioteke je pozajmljeno ${y} knjiga. Ostalo je ${x}. Koliko ih je bilo na početku? Napiši jednačinu.`,
          odd?x:x+y,odd?`x + ${y} = ${x+y}. Zato je x = ${x+y} − ${y} = ${x}.`:`x − ${y} = ${x}. Zato je x = ${x} + ${y} = ${x+y}.`);
      }
      case 313: {
        if(mode===1) return num(`Vekova ima ${a}, a dodatnih decenija ${b}. Koliko je to godina?`,a*100+b*10,
          `Vek ima 100 godina, a decenija 10. Zato je ${a*100} + ${b*10} = ${a*100+b*10}.`);
        if(mode===2) return measure('min','s',60);
        const h=pick(7,18), m=pick(35,58), n=pick(5,25);
        return num(`Polazak je u ${h} h ${m} min, a dolazak u ${h+1} h ${n} min. Koliko minuta traje put?`,60-m+n,`Do punog sata ima 60 − ${m} = ${60-m} min, pa još ${n} min. Ukupno ${60-m+n} min.`,'min');
      }
      case 315: {
        if(mode===2){
          const rest=pick(12,989);
          return num(`Staza je duga 1 km. Pređeno je ${rest} m. Koliko metara ostaje?`,1000-rest,
            `Jedan kilometar ima 1 000 m. Zato ostaje 1 000 − ${rest} = ${1000-rest} m.`,'m');
        }
        return odd?measure('m','cm',100,9):measure('dm','mm',100);
      }
      case 317: case 318: case 319: case 320: return unknown(l-17);
      case 323: case 324: case 347: case 419: case 420: {
        const x=g===4?pick(125,985):pick(11,98);
        const y=g===4?pick(12,85):id===347?10:b;
        return id===324||id===420||id===347&&odd?calc(x*y,':',y):calc(x,'·',y);
      }
      case 327: case 328: {
        const u=l===27?'kg':'l',v=l===27?'g':'ml',rest=pick(42,946);
        return num(`Do punog ${u} nedostaje ${rest} ${v}. Koliko ${v} već ima?`,1000-rest,`1 ${u} = 1 000 ${v}. Oduzmi ${rest} i dobijaš ${1000-rest} ${v}.`,v);
      }
      case 311: case 329: case 330: case 331: case 332: case 333: case 334: {
        const k=l===11?(topic==='oblast-3-proizvod-kolicnik'?33+odd:29+odd):l;
        if(k>=33){
          const x=a*2,y=b*2, div=k===34, start=div?x*y:x;
          const op=div?':':'·', value=div?x:x*y;
          const after=odd?(div?2*y:y/2):y;
          return num(`Ako je ${start} ${op} ${y} = ${value}, koliko je ${2*start} ${op} ${after}? Iskoristi promenu brojeva.`,odd?value:2*value,
            odd?(div?'Deljenik i delilac su udvostručeni. Količnik ostaje isti.':'Jedan činilac je udvostručen, a drugi prepolovljen. Proizvod ostaje isti.'):
            `Prvi broj je udvostručen, a drugi je isti. Zato je rezultat ${value} · 2 = ${2*value}.`);
        }
        const x=pick(241,510),y=pick(90,190),t=pick(11,55);
        const sub=k%2===0, op=sub?'−':'+', n=sub?x-y:x+y;
        if(k>=31) {
          const change=odd?-t:t, ans=sub?y+change:y-change;
          return num(`Popuni tako da ${sub?'razlika':'zbir'} ostane isti. ${x} ${op} ${y} = ${x+change} ${op} ___.`,ans,
            `Prvi broj je ${odd?'smanjen':'povećan'} za ${t}. Drugi treba ${sub===!!odd?'smanjiti':'povećati'} za ${t}. Provera je ${x+change} ${op} ${ans} = ${n}.`);
        }
        const change=odd&&sub?-t:t;
        return num(`Ako je ${x} ${op} ${y} = ${n}, koliko je ${odd?x:x+t} ${op} ${odd?y+t:y}? Objasni promenu.`,n+change,
          (change<0?'Veći umanjilac smanjuje razliku. ':'Rezultat se povećava za isti broj. ')+`${n} ${change<0?'−':'+'} ${t} = ${n+change}.`);
      }
      case 338: case 426: return rounding(g===3?(odd?100:10):(odd?1000:100),g===3?1000:1000000);
      case 403: case 422: case 442: case 444: {
        if(id===442||id===403&&topic!=='oblast-4-nejednacine'){
          const x=pick(20,200), k=pick(3,17);
          return num(`Reši jednačinu ${a} · (x ${odd?'+':'−'} ${k}) = ${a*x}.`,odd?x-k:x+k,
            `Najpre ${a*x} : ${a} = ${x}. Zatim x = ${x} ${odd?'−':'+'} ${k} = ${odd?x-k:x+k}.`);
        }
        const div=id===444, sign=odd?'>':'<', x=pick(4,12);
        if(div&&mode>=2){
          const n=24*x, candidates=[0,2,3,4,6,8],rhs=n/4;
          const valid=candidates.filter(v=>v!==0&&(odd?n/v>rhs:n/v<rhs));
          return result(`Iz skupa {${candidates.join(', ')}} izdvoj rešenja nejednačine ${n} : x ${sign} ${rhs}.`,`{${valid.join(', ')}}`,
            `Nulom se ne deli. Za 2, 3, 4, 6 i 8 količnici su redom ${candidates.slice(1).map(v=>n/v).join(', ')}. Tražimo vrednosti strogo ${odd?'veće':'manje'} od ${rhs}.`);
        }
        const list=interval(5).map(j=>div?(x+j-2)*a:x+j-2);
        const ys=list.map(n=>div?n/a:n*a),target=ys[2];
        const valid=list.filter((n,i)=>odd?ys[i]>target:ys[i]<target);
        return result(`Iz skupa {${list.join(', ')}} izdvoj rešenja nejednačine x ${div?':':'·'} ${a} ${sign} ${target}.`,
          '{'+valid.join(', ')+'}',`Redom se dobijaju vrednosti ${ys.join(', ')}. Izaberi one koje su strogo ${odd?'veće':'manje'} od ${target} i napiši odgovarajuće vrednosti x.`);
      }
      case 411: return measure('dm³','cm³',1000);
      case 412: return mode===3?measure('km²','ha',100):odd?measure('ha','a',100):measure('a','m²',100);
      case 415: {
        const price=pick(2,16)*10;
        return num(`Vrednost izraza ${price} · x + ${a*10} predstavlja cenu izleta u dinarima. Izračunaj cenu za x = ${b}.`,price*b+a*10,
          `Zameni x brojem ${b}. Prvo množi, pa saberi. ${price*b} + ${a*10} = ${price*b+a*10}.`,'din.');
      }
      case 421: return odd?measure('m²','dm²',100):measure('dm²','cm²',100);

      case 316: case 404: case 429: case 430: case 431: case 432: {
        const n=pick(3,9), k=pick(1,n-1), m=pick(1,n-k);
        if(id===429||id===430){
          const sub=id===430,x=sub?k+m:k;
          return result(`Izračunaj ${x}/${n} ${sub?'−':'+'} ${m}/${n}.`,
            (sub?k:k+m)+'/'+n,`Imenilac ostaje ${n}. Brojioce ${sub?'oduzmi':'saberi'}. ${x} ${sub?'−':'+'} ${m} = ${sub?k:k+m}.`);
        }
        if(id===431)return num(`Dopuni jednakost razlomaka. ${k}/${n} = ___/${n*a}.`,k*a,
          `Imenilac je pomnožen sa ${a}. I brojilac množimo istim brojem. ${k} · ${a} = ${k*a}.`);
        const sameNum=id===432||id===404&&odd;
        const p=k+'/'+n, q=sameNum?k+'/'+(n+a):(k+m)+'/'+n;
        const greater=sameNum?p:q,smaller=sameNum?q:p;
        return result(`Koji deo iste trake je ${odd?'kraći':'duži'}, ${p} ili ${q}?`,odd?smaller:greater,
          (sameNum?'Za isti brojilac manji imenilac daje veći razlomak. ':'Za isti imenilac veći brojilac daje veći razlomak. ')+greater+' > '+smaller+'.');
      }
      case 345: case 405: case 433: case 434: case 435: {
        const digits=g===3?1:2,unit=g===3?'dm':'cm',factor=10**digits;
        const x=pick(1,factor-1),n=a*factor+x;
        if(l===34||l===35){
          const y=pick(11,160), sub=l===35, v=sub?n-y:n+y;
          return result(`Izračunaj ${dec(n)} ${sub?'−':'+'} ${dec(y)}.`,dec(v),
            `Poravnaj zareze. U stotim delovima račun je ${n} ${sub?'−':'+'} ${y} = ${v}. Zatim upiši dve decimale.`);
        }
        return result(odd?`Pretvori ${dec(n,digits)} m u ${unit}.`:`Zapiši ${a} m i ${x} ${unit} samo u metrima, decimalnim zapisom.`,
          odd?`${n} ${unit}`:`${dec(n,digits)} m`,`1 m = ${factor} ${unit}. Ukupno je ${a} · ${factor} + ${x} = ${n} ${unit}, odnosno ${dec(n,digits)} m.`);
      }
      case 105: case 117: case 118: case 134: {
        const n=pick(4,9), pos=pick(0,n-1);
        interval(n).forEach(i=>{
          const x=i*17+8;
          if(i===pos) circle(x,14,id===117?9:6);
          else if(odd) rect(x-6,8,12,12);
          else path([[x-6,20],[x+6,20],[x,7],[x-6,20]]);
        });
        const right=mode>=2,side=right?'desno':'levo',count=right?n-1-pos:pos;
        if(id===117&&odd)return result('Na kom mestu sleva je najviša figura?',`${pos+1}. mesto`,`Krug je najviši. Ispred njega sleva ima ${pos} figura.`);
        if(id===134&&mode===2)return result('Imenuj figure i prebroj ih po vrstama.',`Krug 1, trouglovi ${n-1}.`,`Jedna figura nema stranice. Preostalih ${n-1} imaju po tri stranice.`);
        if(l===18||l===34) return result(`Koliko na slici ima ${odd?'kvadrata':'trouglova'}?`,n-1,
          `Broj figura je ${n}. Samo jedna je krug, pa je odgovor ${n} − 1 = ${n-1}.`);
        return result(`Koliko figura vidiš ${side} od kruga?`,count,`Broj od ${right?'desne':'leve'} ivice do kruga. Krug se ne broji. Dobijaš ${count}.`);
      }
      case 114: case 213: case 238: {
        if(id===213){
          const n=pick(3,9), ray=odd?0:1;
          interval(n).forEach(i=>{
            const x=i*22, segment=i!==a%n;
            line(x,20,x+16,20);
            if(segment||!ray)circle(x,20,1.6);
            if(segment)circle(x+16,20,1.6);
          });
          return result('Kružići označavaju krajnje tačke. Koliko je duži na slici?',n-1,
            `Duž ima dva kraja. Izostavi prikaz ${odd?'poluprave sa jednim krajem':'prave bez krajeva'}. Preostalih duži ima ${n-1}.`);
        }
        const n=pick(3,9);
        path(interval(n+1).map(i=>[i*16,i%2?10:28]));
        if(id===114)return result(`Koliko duži čini ovu izlomljenu liniju?`+(odd?' Da li je zatvorena?':''),n+(odd?' · Ne':''),`Broj prave delove od jednog do drugog kraja. Ima ih ${n}. Krajevi nisu spojeni.`);
        return num(`Svaka duž na skici duga je ${b} cm. Kolika je dužina cele linije?`,n*b,`Ima ${n} duži. ${n} · ${b} = ${n*b} cm.`,'cm');
      }
      case 115: {
        const n=pick(2,8);
        for(let i=0;i<n;i++){rect(i*16,8,16,16);if(odd)line(i*16,8,i*16+16,24)}
        if(odd)return result('Koliko malih trouglova čini ovu figuru?',n+n,`Svaki kvadrat sadrži dva trougla. Broj po dva, do ${2*n}.`);
        return result('Koliko kvadrata treba spojiti u jedan red da nastane ovaj pravougaonik?',n,`Prebroj jednaka polja od leve do desne ivice. Ima ih ${n}.`);
      }
      case 116: case 214: case 239: case 312: case 326: case 349: {
        const nx=pick(2,9), ny=pick(2,5);
        grid(nx,ny);
        if(id===349) {
          for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)line(8*x,8*y,8*x+8,8*y+8,.7);
          return num('Koliko malih trouglova pokriva ceo pravougaonik?',nx*ny*2,
            `Redova ima ${ny}, a u svakom po ${nx} kvadrata. Svaki kvadrat daje dva trougla. Ukupno ${2*nx*ny}.`);
        }
        if(id===239){
          const x=pick(1,nx-1), y=pick(1,ny-1);
          return result(`Nacrtaj pravougaonik širine ${x} i visine ${y} polja. Koliki mu je obim u dužinama stranice jednog polja?`,2*(x+y),`Svaku od dve dimenzije računaj dvaput. ${x} + ${y} + ${x} + ${y} = ${2*(x+y)}.`);
        }
        if(id===116) {
          const x=pick(1,nx),y=pick(1,ny);
          path([[0,ny*8],[8*x,8*ny],[8*x,8*(ny-y)]],2.4);
          return result('Kreni iz donjeg levog ugla duž podebljane linije. Koliko polja ideš desno, a koliko gore?',`${x} desno, ${y} gore`,`Prebroj razmake do skretanja (${x}), pa do kraja (${y}).`);
        }
        if(id===214||id===326) {
          grid(2*nx,ny);line(nx*8,0,nx*8,ny*8,2);
          const k=pick(1,nx);
          circle((nx-k)*8,8,2.4,2);
          return result('Preslikaj tačku preko podebljane ose. Koliko polja desno od ose treba da bude?',k,
            `Tačka je ${k} polja levo od ose. Njena slika je na istoj visini, ${k} polja desno od ose.`);
        }
        return num('Koliko jediničnih kvadrata ima u mreži?',nx*ny,`U svakom od ${ny} redova ima po ${nx} polja. Ukupno ${nx*ny}.`);
      }
      case 131: case 440: {
        const n=pick(2,9),name=['temena','ivica','strana','temena'][mode], count=[8,12,6,8][mode];
        if(g===1) {
          interval(n).forEach(i=>{
            const x=22*i;
            if(i===a%n) circle(x+8,18,8);
            else {
              rect(x,14,12,12);path([[x,14],[x+5,9],[x+17,9],[x+17,21],[x+12,26]]);
              line(x+12,14,x+17,9);
            }
          });
          return result('Koliko je kocki prikazano pored lopte?',n-1,`Od ukupno ${n} tela izostavi loptu. Ostaje ${n-1}.`);
        }
        return num(`Koliko ukupno ${name} ima ${n} odvojenih kocki?`,n*count,`Jedna kocka ima ${count} ${name}. Ukupno ${n} · ${count} = ${n*count}.`);
      }
      case 309: case 340: {
        const n=pick(3,8),idx=pick(0,n-1);
        interval(n).forEach(i=>{
          const x=i*28;
          if(l===9) {
            line(x,32,x+20,32);
            if(i===idx)line(x+10,17,x+10,43);
            else line(x,22,x+20,22);
          } else {
            line(x+10,32,x+24,32);
            line(x+10,32,x+(i===idx?10:odd?1:19),13);
          }
        });
        return result(`Na kom mestu sleva je ${l===9?'par normalnih pravih':'prav ugao'}?`,`${idx+1}. mesto`,
          `Prav ugao izgleda kao ugao lista papira. Takav ugao je na mestu broj ${idx+1}.`);
      }
      case 310: case 346: {
        if(id===310&&topic==='oblast-3-konstrukcije'){
          const side=pick(3,8),arm=side+pick(1,3);
          if(odd){
            const radius=pick(12,45);
            return result(`U svesci nacrtaj kružnicu poluprečnika ${radius} mm. Obeleži centar i nacrtaj jedan prečnik. Koliko je dug?`,`${2*radius} mm`,
              `Otvori šestar na ${radius} mm. Spoji dve tačke kružnice kroz centar. Prečnik je ${radius} + ${radius} = ${2*radius} mm.`);
          }
          return result(`U svesci nacrtaj jednakokraki trougao čija je osnovica ${side} cm, a kraci su po ${arm} cm. Koliki je obim?`,`${side+2*arm} cm`,
            `Nacrtaj osnovicu. Iz oba kraja opiši lukove poluprečnika ${arm} cm. Spoji presek sa krajevima. Obim je ${side} + ${arm} + ${arm} = ${side+2*arm} cm.`);
        }
        const r=pick(2,12),delta=pick(1,r-1);
        if(l===10||!odd) return num(`Poluprečnik je ${r} cm. Koliki je prečnik kružnice?`,2*r,`Prečnik je dvostruki poluprečnik. 2 · ${r} = ${2*r} cm.`,'cm');
        const dist=mode===1?r-delta:r+delta;
        return result(`Poluprečnik kruga je ${r} cm. Tačka je ${dist} cm od centra. Da li pripada krugu?`,dist<r?'Da':'Ne',
          `Rastojanje je ${dist<r?'manje':'veće'} od poluprečnika jer je ${dist} ${dist<r?'<':'>'} ${r}.`);
      }
      case 205: case 308: case 341: case 342: case 343: case 344: case 350: case 406: case 427: case 428: {
        const x=pick(4,g===2?10:24), y=pick(2,x-1);
        if(id===406&&odd)return result(`Dužina pravougaonika je ${x} cm, širina ${y} cm. Izračunaj obim i površinu.`,`Obim ${2*(x+y)} cm, površina ${x*y} cm²`,
          `Obim je 2 · (${x} + ${y}) = ${2*(x+y)} cm. Površina je ${x} · ${y} = ${x*y} cm².`);
        if(l===41||l===42){
          const sides=[[x,x,x],[x,x,y],[x,x+1,x+2],[x,y,x]][mode];
          const [u,v,w]=sides;
          const name=['jednakostranični','jednakokraki','raznostranični','jednakokraki'][mode];
          const intro=`Stranice trougla su ${u} cm, ${v} cm i ${w} cm. `;
          if(l===41)return result(intro+'Odredi vrstu prema stranicama.',name,['Sve tri su jednake.','Dve su jednake.','Sve su različite.','Dve su jednake.'][mode]);
          return num(intro+'Koliki je obim?',u+v+w,`${u} + ${v} + ${w} = ${u+v+w} cm.`,'cm');
        }
        const square=l===43||l===27||l===8&&odd;
        const h=square?x:y;
        const shape=square?`Kvadrat ima stranicu ${x} cm.`:`Stranice pravougaonika su ${x} cm i ${h} cm.`;
        if(g===4)return num(shape+' Kolika je površina?',x*h,`Pomnoži dužine stranica. ${x} · ${h} = ${x*h} cm².`,'cm²');
        if(l===50)return num(`Jedna stranica pravougaonika je ${x} cm, a susedna je ${y} cm. Kolika je stranica naspram ${odd?x:y} cm?`,odd?x:y,'Naspramne stranice pravougaonika jednake su dužine.','cm');
        return num(shape+' Koliki je obim?',2*(x+h),`Saberi sve četiri stranice. ${x} + ${h} + ${x} + ${h} = ${2*(x+h)} cm.`,'cm');
      }
      case 409: {
        const x=pick(1,8),y=pick(1,9);
        for(let j=0;j<x;j++)rect(0,45-5*j,5,5);
        for(let j=0;j<y;j++)rect(14,45-5*j,5,5);
        return result(`Na slici je pogled sa strane. Stubovi visine ${x} i ${y} kockica stoje jedan iza drugog. Koliko kockica po visini vidiš spreda?`,Math.max(x,y),
          `Stubovi se preklapaju u pogledu spreda. Vidi se visina višeg stuba. Ako su jednaki, vidi se visina jednog stuba. Dobijamo ${Math.max(x,y)}.`);
      }
      case 410: {
        const x=pick(6,14),y=pick(2,5),z=pick(15,20);
        return result(`Napiši dimenzije sva tri para pravougaonika u mreži kvadra ivica ${x} cm, ${y} cm i ${z} cm.`,
          `${x} × ${y}, ${x} × ${z}, ${y} × ${z} (cm)`,'Svake dve različite dužine ivica određuju po jedan par naspramnih strana.');
      }
      case 407: case 436: case 437: case 438: case 439: {
        const cube=l===36||l===37||l===7&&odd;
        const x=pick(3,18),y=cube?x:b,z=cube?x:c;
        const surface=l===36||l===38||l===7&&mode<2;
        const shape=cube?`Ivica kocke je ${x} cm.`:`Ivice kvadra su ${x} cm, ${y} cm i ${z} cm.`;
        const n=surface?2*(x*y+x*z+y*z):x*y*z;
        return num(shape+' Kolika je '+(surface?'površina':'zapremina')+'?',n,
          surface?`Saberi površine tri para strana. 2 · (${x*y} + ${x*z} + ${y*z}) = ${n} cm².`:
          `Pomnoži sve tri dimenzije. ${x} · ${y} · ${z} = ${n} cm³.`,surface?'cm²':'cm³');
      }
      default: throw Error('Missing lesson '+id);
    }
  }
  return {build};
})();
// V3. Group members share an activity. Scaled integers keep units and decimals exact.
globalThis.Variations=(()=>{
  const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const seq=n=>Array.from({length:n},(_,i)=>i);
  const sign=(x,y)=>x===y?'=':x<y?'<':'>';
  function build({grade:g,lesson:l,topic,type,seed,variant},group){
    const id=g*100+l,p=Math.floor(type/4)+1,v=variant-1;
    let z=seed;
    const pick=(lo,hi,shift=group)=>{
      if(hi<lo)throw Error('Invalid range '+id);
      z=(Math.imul(z,1664525)+1013904223)>>>0;
      const count=hi-lo+1;
      return lo+(Math.floor(z/4294967296*count)+shift)%count;
    };
    const a=pick(2,8),b=pick(2,9),c=pick(1,7),d=pick(1,9),flip=!!pick(0,1,0);
    const fig=[];
    const line=(x,y,u,w,pen=1)=>fig.push([x,y,u,w,pen]);
    function box(x,y,w,h){
      line(x,y,x+w,y);line(x+w,y,x+w,y+h);line(x+w,y+h,x,y+h);line(x,y+h,x,y);
    }
    function strip(n,k=0,y=2){
      const w=144/n;
      for(let i=0;i<n;i++){
        box(i*w,y,w,15);
        if(i<k)line(i*w+1.6,y+7.5,(i+1)*w-1.6,y+7.5,11);
      }
    }
    const q=(name,prompt,answer,why)=>{
      if(p===3&&!/objasni|obrazloži|proveri|prikaži|postupak/i.test(prompt)){
        prompt+=' Obrazloži odgovor.';
      }
      return {name,prompt,answer:String(answer),why,points:p,fig};
    };
    const error=(expr,bad,ok,why)=>q('Pronađi grešku',`Ispravi zapis ${expr} = ${bad}. Objasni grešku.`,ok,why);
    function compare(left,x,right,y,why){
      const s=sign(x,y);
      return q('Uporedi',`Upiši znak <, > ili =. ${left} ___ ${right}`,s,why+` Zato je ${left} ${s} ${right}.`);
    }
    if(id===204 || id===307&&topic!=='oblast-3-mere' || topic==='oblast-2-delovi'&&(l===2||l>=28)){
      const den=id===307?a:id===204||l===2?[2,4,8,10][pick(0,3,0)]:[2,5,10,3,4,6,7,8,9][l-28];
      const n=pick(p+1,7+p),t=n*den;
      const why=`Dužinu delimo na jednake delove. ${t} : ${den} = ${n} cm.`;
      if(v===0){
        strip(den,1);
        return q('Osenčeni deo',`Cela traka ima ${t} cm. Koliko centimetara je osenčeno?`,n+' cm',why);
      }
      if(v===1)return q('Pronađi celinu',`Jedan od ${den} jednakih delova trake ima ${n} cm. Koliko je duga cela traka?`,t+' cm',`Spoji sve jednake delove. ${den} · ${n} = ${t} cm.`);
      if(v===2)return q('Koliko ostaje',`Od trake duge ${t} cm odsečena je 1/${den} njene dužine. Koliko centimetara ostaje?`,t-n+' cm',why+` Ostaje ${t} − ${n} = ${t-n} cm.`);
      strip(den);
      return q('Oboji deo',`Traka je duga ${t} cm. Oboj deo dug ${n} cm. Kojim razlomkom opisuješ obojeni deo?`,'1/'+den,why+' Oboj jedno polje.');
    }
    if([316,404,432].includes(id)){
      const n=pick(3+p,6+p),k=pick(1,n-2),m=pick(k+1,n-1);
      const same=id===432||id===404&&v%2===0;
      const x=same?k+'/'+(n+2):k+'/'+n, y=(same?k:m)+'/'+n;
      const rule=same?'Kod jednakih brojilaca veći imenilac znači manje delove.':'Kod jednakih imenilaca uporedi brojioce.';
      if(v===0){
        strip(same?n+2:n,k);strip(n,same?k:m,30);
        return q('Pročitaj sliku','Napiši razlomke za osenčene delove obe trake i uporedi ih znakom.',x+' < '+y,`Gornja traka prikazuje ${x}, a donja ${y}. ${rule}`);
      }
      if(v===1){
        const third=same?k+'/'+(n+1):(m+1)+'/'+n;
        return q('Poređaj razlomke',`Poređaj od najmanjeg do najvećeg. ${y}, ${third}, ${x}.`,(same?[x,third,y]:[x,y,third]).join(' < '),rule);
      }
      if(v===2)return q('Razmisli o ostatku',`Ana i Luka imaju jednake čokolade. Ani je ostalo ${x}, a Luki ${y} čokolade. Ko je pojeo više?`,'Ana',`${x} < ${y}. Ani je ostalo manje, pa je pojela više.`);
      return q('Ispravi poređenje',`Lena je napisala ${y} < ${x}. Ispravi njen zapis i objasni grešku.`,y+' > '+x,rule);
    }
    if(id===429||id===430){
      const n=pick(5,10),x=pick(1,n-2),y=pick(1,n-x-1),sub=id===430;
      const left=sub?x+y:x,ans=sub?x:x+y,op=sub?'−':'+';
      const work=`${left}/${n} ${op} ${y}/${n} = ${ans}/${n}. Imenilac ostaje isti.`;
      if(v===0){
        strip(n,left);
        return q('Dovrši crtež',`${sub?'Precrtaj osenčena polja':'Osenči dodatna polja'} tako da se obojeni deo ${sub?'smanji':'poveća'} za ${y}/${n} trake. Koliki je sada?`,ans+'/'+n,work);
      }
      if(v===1)return q('Nepoznati razlomak',`Dopuni. ${left}/${n} ${op} ___/${n} = ${ans}/${n}.`,y+'/'+n,work);
      if(v===2)return error(`${left}/${n} ${op} ${y}/${n}`,ans+'/'+(2*n),ans+'/'+n,work);
      return q('Deo puta',sub?`Do cilja je ostalo ${left}/${n} puta. Prešli smo još ${y}/${n} celog puta. Koliko je ostalo?`:`Ujutro smo prešli ${left}/${n} puta, a popodne još ${y}/${n} istog puta. Koliki deo smo prešli ukupno?`,ans+'/'+n,work);
    }
    if(id===431){
      const n=pick(2,6),k=pick(1,n-1),t=pick(2,5);
      const why=`Brojilac i imenilac množimo istim brojem (${t}). ${k}/${n} = ${k*t}/${n*t}.`;
      if(v===0){strip(n,k);strip(2*n,0,30);return q('Isti deo celine','Oboj isti deo donje trake kao na gornjoj. Napiši jednakost razlomaka.',`${k}/${n} = ${2*k}/${2*n}`,'Svako polje gornje trake odgovara dvama poljima donje.')}
      if(v===1)return q('Nepoznati imenilac',`Koji imenilac nedostaje? ${k}/${n} = ${k*t}/___.`,n*t,why);
      if(v===2)return q('Višak u nizu',`Koji razlomak nije jednak ostalima? ${k*t}/${n*t}, ${k+1}/${n}, ${k}/${n}.`,`${k+1}/${n}`,why);
      return q('Smanji brojeve',`Podeli brojilac i imenilac razlomka ${k*t}/${n*t} brojem ${t}. Koji razlomak dobijaš?`,k+'/'+n,why);
    }
    if([345,405,433,434,435].includes(id)){
      const k=g===3?1:2,scale=10**k,u=g===3?'dm':'cm';
      const x=pick(2,8)*scale+pick(1,scale-1),y=pick(1,x-1);
      const f=n=>(n/scale).toFixed(k).replace('.',','),intro=`${f(x)} m = ${x} ${u}. `;
      if(l===34||l===35){
        const sub=l===35,op=sub?'−':'+',n=sub?x-y:x+y,eq=`${f(x)} ${op} ${f(y)}`;
        const why=`Računaj u stotim delovima. ${x} ${op} ${y} = ${n}, pa je rezultat ${f(n)}.`;
        if(v===0)return q('Dužina trake',`Traka ima ${f(x)} m. ${sub?'Odsečemo':'Dodamo'} ${f(y)} m. Koliko sada ima metara?`,f(n)+' m',why);
        if(v===1)return q('Dopuni jednakost',`${f(x)} ${op} ___ = ${f(n)}. Koji broj nedostaje?`,f(y),`${eq} = ${f(n)}. Proveri uvrštavanjem.`);
        if(v===2)return error(eq,f(n+10),f(n),why);
        return compare(eq,n,f(n+(flip?1:-1)),n+(flip?1:-1),why);
      }
      if(v===0){
        const z=x+(flip?c:-c);
        return compare(f(x)+' m',x,z+' '+u,z,intro+'Uporedi u istoj jedinici.');
      }
      if(v===1)return q('Odsečeni deo',`Kanap ima ${f(x)} m. Odsečeno je ${y} ${u}. Koliko je metara ostalo?`,f(x-y)+' m',intro+`${x} − ${y} = ${x-y} ${u} = ${f(x-y)} m.`);
      if(v===2)return q('Dopuni do cilja',`Potrebna je traka od ${x+c} ${u}. Imamo ${f(x)} m. Koliko ${u} nedostaje?`,c+' '+u,intro+`Razlika je ${x+c} − ${x} = ${c} ${u}.`);
      return q('Poređaj dužine',`Poređaj od najkraće do najduže. ${x+c} ${u}, ${f(x)} m, ${x-d} ${u}.`,`${x-d} ${u} < ${f(x)} m < ${x+c} ${u}`,intro+`${x-d} < ${x} < ${x+c}.`);
    }
    // Number families. Every activity is derived from an exact additive or multiplicative fact.
    function fact(x,y,op,unknown=false){
      const mul=op==='·'||op===':',inverse=op==='−'||op===':';
      const t=mul?x*y:x+y,left=inverse?t:x,n=inverse?x:t;
      const expr=`${fmt(left)} ${op} ${fmt(y)}`,work=expr+' = '+fmt(n)+'.';
      const inv=mul?(inverse?'·':':'):(inverse?'+':'−');
      const check=`${fmt(n)} ${inv} ${fmt(y)} = ${fmt(left)}.`;
      if(unknown){
        const right=[128,211,221,224,319].includes(id);
        const value=right?y:left;
        const open=right?`${fmt(left)} ${op} x = ${fmt(n)}`:`x ${op} ${fmt(y)} = ${fmt(n)}`;
        const story=op==='+'?`Posle dodavanja ${y} klikera, u kutiji ih je ${n}. Koliko ih je bilo?`:
          op==='−'?(right?`Od ${left} klikera ostalo je ${n}. Koliko je izvađeno?`:`Uklonjeno je ${y} klikera, a ostalo je ${n}. Koliko ih je bilo?`):
          op==='·'?`Broj kutija je ${y}. Ukupno je ${n} klikera, u svakoj kutiji jednako. Koliko je u jednoj?`:
          right?`Podeli ${left} klikera u grupe od po ${n}. Koliko grupa dobijaš?`:`U svakoj od ${y} kutija broj klikera je ${n}. Koliko je ukupno?`;
        const equation=g===1?open.replace('x','___'):open;
        if(v===0)return q('Zapiši račun',story,fmt(value),equation+'. Provera je '+work);
        if(v===1)return q('Provera rešenja',`Da li broj ${value+1} odgovara zapisu ${equation}? Ako ne odgovara, nađi tačan broj.`,`Ne. Tačan broj je ${value}.`,work);
        if(v===2){
          const good=open.replace('x','___'),bad=good.split(' =')[0]+' = '+(n+1);
          return q('Izaberi jednakost',`Koji zapis važi kada na crtu upišeš ${value}?  A) ${flip?good:bad}   B) ${flip?bad:good}.`,flip?'Prvi zapis':'Drugi zapis',work);
        }
        return q('Dve nepoznate',`U oba zapisa upiši isti broj. ${open.replace('x','___')} i ___ + 1 = ${value+1}.`,fmt(value),`${value+1} − 1 = ${value}. Proveri. ${work}`);
      }
      if(v===0){
        const question=op==='+'?`Broj knjiga u biblioteci je ${fmt(left)}. Stiže još ${fmt(y)}. Koliko ih sada ima?`:
          op==='−'?`Broj karata za priredbu je ${fmt(left)}. Broj prodatih karata je ${fmt(y)}. Koliko je ostalo?`:
          op==='·'?`Broj popunjenih strana u albumu je ${fmt(y)}. Na svakoj je isti broj sličica, po ${fmt(left)}. Koliko je sličica ukupno?`:
          `Treba rasporediti ${fmt(left)} sličica u grupe od po ${fmt(y)}. Koliko se grupa dobija?`;
        return q('Priča',question,fmt(n),work);
      }
      if(v===1)return error(expr,fmt(n>1?n-1:n+1),fmt(n),work+' Provera je '+check);
      if(v===2){
        const other=flip?n-1:n;
        return compare(expr,n,fmt(other),other,work);
      }
      return q('Dopuni račun',`Koji broj nedostaje? ___ ${op} ${fmt(y)} = ${fmt(n)}.`,fmt(left),check+' Provera je '+work);
    }
    switch(id){
      case 102:case 111:case 201:case 225:case 226: {
        const x=(g===1?0:pick(1,8)*10)+pick(5,9),y=pick(11-x%10,9);
        return fact(x,y,l===11||l===26||id===201&&v%2?'−':'+');
      }
      case 103:case 129:case 130:return fact(10*pick(1,5)+pick(1,5),10*pick(1,3)+pick(1,4),l===30||l===3&&v%2?'−':'+');
      case 104:case 126:case 127:case 128:case 211:case 219:case 220:case 221:case 222:case 223:case 224:
      case 304:case 317:case 318:case 319:case 320:{
        const op=id===211?':':g===1?(l===26||l===4?'+':'−'):l===4?'−':['+','−','−','·',':',':'][l-(g===3?17:19)];
        const x=g===1?a:g===2&&['+','−'].includes(op)?a*10:g===3?pick(15,90):a;
        const y=g===3&&op!=='·'?pick(12,150):b;
        return fact(x,y,op,true);
      }
      case 110:case 123: return fact(a,l===23?10-a:pick(1,10-a),v%2?'−':'+');
      case 124:case 125:case 217:case 218:{
        const x=g===1?a:a*10+1,y=pick(1,9),t=x+y;
        const work=`${x} + ${y} = ${t}. Zamena mesta sabiraka ne menja zbir.`;
        if(v===0)return q('Dopuni bez računanja',`${x} + ${y} = ___ + ${x}. Šta nedostaje?`,y,work);
        if(v===1)return q('Poveži račune',`Od brojeva ${x}, ${y} i ${t} sastavi sabiranje i oduzimanje.`,`${x} + ${y} = ${t}, ${t} − ${x} = ${y}`,work+' Od zbira oduzmi jedan sabirak.');
        if(v===2)return compare(`${x} + ${y}`,t,`${y} + ${x-1}`,t-1,work+' U drugom izrazu jedan sabirak je za 1 manji.');
        return error(`${t} − ${y}`,x+1,x,`Dodaj ${y} broju ${x}. Dobijaš ${t}.`);
      }
      case 202:case 228:case 229:case 230:case 231:case 232:case 233:case 234:case 235:case 236:case 237:case 347:{
        const y=l===2||l===37?a:l===47?10:[2,5,10,3,4,6,7,8,9][l-28],x=pick(2,9),t=x*y;
        if(v===1){
          for(let i=0;i<y;i++)for(let j=0;j<x;j++)box(5*j,5*i,3,3);
          return q('Mreža',`Napiši proizvod koji opisuje mrežu. Koliko malih kvadrata ima ukupno?`,`${y} · ${x} = ${t}`,`Broj redova je ${y}, a u svakom redu ima po ${x} kvadrata.`);
        }
        if(v===2)return q('Višak u nizu',`Koji broj nije deljiv sa ${y}?  ${t-y}, ${t+1}, ${t+y}.`,t+1,`${t} je deljivo sa ${y}. Kada dodaš 1, ostaje 1. Druga dva broja su proizvodi sa ${y}.`);
        return fact(x,y,v?'·':':');
      }
      case 209:{
        const expr=[`${b} · 0 + ${c}`,`${a} : 1 + ${d}`,`0 : ${b} + ${d}`,`${b} · 1 − ${c% b}`][v];
        return q('Nula i jedinica',`Koji deo izraza prvo računaš? Izračunaj ${expr}.`,[c,a+d,d,b-c%b][v],
          'Prvo množi ili deli. '+['Proizvod sa nulom je nula.','Deljenje sa 1 ne menja broj.','Nula podeljena brojem različitim od nule daje nulu.','Množenje sa 1 ne menja broj.'][v]);
      }
      case 302:case 321:case 322:case 402:case 417:case 418:{
        const k=g===3?1:100;
        return fact(pick(180,240+70*p)*k+d,pick(110,210+60*p)*k+c,[322,418].includes(id)||l===2&&v%2?'−':'+');
      }
      case 323:case 324:case 419:case 420:return fact(g===3?pick(13,39+20*p):pick(124,360+200*p),g===3?a:pick(11,20+14*p),[324,420].includes(id)?':':'·');
      case 303:{
        const y=pick(3,9),x=pick(12,88),r=pick(1,y-1),t=y*x+r;
        const why=`${t} = ${x} · ${y} + ${r}. Ostatak je manji od ${y}.`;
        if(v===0)return q('Pakovanje',`U kutiju staje ${y} loptica. Koliko je najmanje kutija potrebno za ${t} loptica?`,x+1,why+' Za ostatak treba još jedna kutija.');
        if(v===1)return q('Nepoznati deljenik',`Delilac je ${y}, količnik ${x}, a ostatak ${r}. Nađi deljenik.`,t,why);
        if(v===2)return q('Ispravi ostatak',`Mila deli ${t} sa ${y}. Dobila je količnik ${x-1} i ostatak ${r+y}. Zašto nije završila deljenje?`,`Količnik ${x}, ostatak ${r}`,why);
        return q('Dopuni do deljivosti',`Koliko najmanje treba dodati broju ${t} da bude deljiv sa ${y}?`,y-r,why+` Dodaj ${y} − ${r} = ${y-r}.`);
      }
      case 311:case 329:case 330:case 331:case 332:case 333:case 334:{
        const k=l===11?(topic==='oblast-3-proizvod-kolicnik'?33:29)+v%2:l;
        const x=k<33?pick(250,520):a*3,y=k<33?pick(90,200):b*2,step=k<33?pick(12,48):2;
        const sub=k===30||k===32,div=k===34;
        const op=k<33?sub?'−':'+':div?':':'·';
        const first=div?x*y:x,second=y;
        const newX=k<33?first+step:first*step;
        const newY=k<33?y+(sub?step:-step):div?y*2:y/2;
        const orig=`${first} ${op} ${second}`,same=`${newX} ${op} ${newY}`;
        const why=['Jedan sabirak raste, drugi se za isti iznos smanjuje.','Oba broja povećaj za isti iznos.','Jedan činilac udvostruči, drugi prepolovi.','Udvostruči i deljenik i delilac.'][k<33?+sub:k-31];
        if(v===0){
          const value=k<33?(sub?x-y:x+y):(div?x:x*y);
          return compare(orig,value,same,value,why);
        }
        if(v===1)return q('Pronađi par',`Koji izraz daje isti rezultat kao ${orig}?  ${same} ili ${newX} ${op} ${y}?`,same,why);
        if(v===2)return q('Ispravi promenu',`Proveri ${orig} = ${newX} ${op} ${y}. Ispravi samo poslednji broj.`,newY,why+` Zato je ${orig} = ${same}.`);
        return q('Dopuni prvi broj',`Bez računanja rezultata dopuni ${orig} = ___ ${op} ${newY}.`,newX,why);
      }
    }
    if([101,120,121,122,133,301,401,424,425,441].includes(id)){
      const x=id===133?pick(12,18):g===1?pick(11,88):g===3?pick(104,985):pick(10531,996531);
      if(id===121){
        const n=2*pick(5,45)+(v%2);
        const matches=[n,n+2,n+4];
        return q('Izdvoji brojeve',`Od broja ${n} do broja ${n+4}, uključujući krajeve, napiši sve ${v%2?'neparne':'parne'} brojeve ${v>=2?'od najvećeg do najmanjeg':'od najmanjeg do najvećeg'}.`,
          (v>=2?matches.reverse():matches).join(', '),'Počni od odgovarajućeg kraja i idi po dva.');
      }
      const units=x%10,tens=(x-units)/10;
      if(v===0)return q('Koji je broj?',`Koji broj je odmah posle ${fmt(x-1)} i odmah pre ${fmt(x+1)}?`,fmt(x),`${fmt(x-1)} + 1 = ${fmt(x)}.`);
      if(v===1)return q('Rastavi broj',`Koliko punih desetica ima broj ${fmt(x)}? Koliko jedinica ostaje?`,`Desetice ${fmt(tens)}, jedinice ${units}`,`${fmt(x-units)} + ${units} = ${fmt(x)}.`);
      if(v===2)return q('Redosled',`Poređaj od najvećeg do najmanjeg. ${fmt(x)}, ${fmt(x+1)}, ${fmt(x-1)}.`,[x+1,x,x-1].map(fmt).join(', '),'Najpre stavi sledbenika datog broja, pa sam broj i na kraju njegovog prethodnika.');
      return error(`${fmt(x-units)} + ${units}`,fmt(x+1),fmt(x),'Na pune desetice dodaj samo zadate jedinice.');
    }
    if([108,119,212,337,348,423].includes(id)){
      const step=g===4?1000*a:g===3?5*c:[2,5,10][pick(0,2,0)],x=pick(0,Math.floor([0,100,100,1000,1000000][g]/step)-5)*step;
      const n=seq(6).map(j=>fmt(x+j*step));
      const why=`Od susednog većeg broja oduzmi manji. Korak je ${fmt(step)}.`;
      if(v===0)return q('Skokovi',`Od broja ${n[4]} napravi tri skoka ulevo, svaki po ${fmt(step)}. Gde stižeš?`,n[1],`Redom stižeš na ${n[3]}, ${n[2]} i ${n[1]}.`);
      if(v===1)return q('Otkrij korak',`Brojevi ${n[0]}, ${n[1]}, ${n[2]} su na susednim crticama. Koliki je razmak?`,fmt(step),why);
      if(v===2)return q('Popravi niz',`U nizu se stalno dodaje ${fmt(step)}. Ispravi jedan broj. ${n[0]}, ${n[1]}, ${n[3]}, ${n[3]}, ${n[4]}.`,n[2],why+` Treći broj je ${n[1]} + ${fmt(step)}.`);
      return q('Nastavi unazad',`Nastavi za još dva jednaka koraka. ${n[5]}, ${n[4]}, ${n[3]}, ___, ___.`,n[2]+', '+n[1],why+' Oduzimaj taj korak.');
    }
    if(id===338||id===426){
      const unit=g===3?10:1000,n=unit*pick(2,90),half=unit/2;
      const why=`Od ${fmt(n-half)} do ${fmt(n+half-1)} svi brojevi se zaokružuju na ${fmt(n)}.`;
      const place=g===3?'deseticu':'hiljadu';
      if(v===0||v===1)return q('Granice zaokruživanja',`Koji je ${v?'najveći':'najmanji'} prirodan broj koji zaokružen na najbližu ${place} daje ${fmt(n)}?`,fmt(v?n+half-1:n-half),why);
      return q('Zaokruživanje',`Koji broj se zaokružuje na ${fmt(n)} kada se traži najbliža ${place}? ${fmt(n-half-v)} ili ${fmt(n+v)}?`,fmt(n+v),why);
    }
    if([106,107,113,132,207,216,306,408,416].includes(id)){
      if(id===207&&topic==='oblast-2-delovi'){
        const t=4*a;
        return q('Podela',`Podeli ${t} kartica na dve jednake gomile. Jednu gomilu podeli na još dva jednaka dela. Koliko kartica ima svaki manji deo?`,a,
          `Prvo ${t} : 2 = ${2*a}, a zatim ${2*a} : 2 = ${a}.`);
      }
      if(id===113||topic==='oblast-1-linije'){
        const x=a+c;
        return q('Merenje',[
          `Jedna traka meri ${x} štapića, a druga ${a}. Kolika je razlika?`,
          `Nadoveži trake dužina ${a} i ${c} štapića. Koliko štapića pokriva obe?`,
          `Od trake duge ${x} štapića odseci deo dug ${a} štapića. Koliko ostaje?`,
          `Traka je za ${c} štapića duža od trake koja meri ${a} štapića. Koliko meri duža traka?`
        ][v],v%2?x:c,v%2?`Saberi dužine. ${a} + ${c} = ${x}.`:`Oduzmi dužine. ${x} − ${a} = ${c}.`);
      }
      if(id===107){
        const x=topic==='oblast-1-racun-do-100'?a*10:topic==='oblast-1-brojanje'?1:8;
        return fact(x,b,v%2?'−':'+');
      }
      if(g<=2&&!(id===207&&topic!=='oblast-2-vreme-novac')){
        const price=10*a;
        const why=`${price} + ${d} = ${price+d} din.`;
        if(!v)return q('Dva proizvoda',`Olovka košta ${price} din, a gumica ${d} din. Koliko koštaju zajedno?`,price+d+' din.',why);
        if(v===1)return q('Skrivena cena',`Račun je ${price+d} din. Gumica košta ${d} din. Koliko košta olovka?`,price+' din.',why);
        if(v===2)return q('Ušteda',`Ana ima ${price} din. Sveska košta ${price+d} din. Koliko joj nedostaje?`,d+' din.',why);
        return q('Kusur',`Daješ ${price+d} din za užinu od ${price} din. Koliko dobijaš nazad?`,d+' din.',why);
      }
      const x=g===4?a*100:g===3?a*10:a,t=x*b,extra=pick(1,Math.min(t-1,9));
      if(v===0)return q('Višak podataka',`U sali ima ${b} redova sa po ${x} mesta. Film traje 80 minuta. Koliko je slobodnih mesta ako je prodato ${fmt(t-extra)} karata?`,extra,`Trajanje nije potrebno. ${x} · ${b} = ${fmt(t)}. Oduzmi broj prodatih karata.`);
      if(v===1)return q('Dva koraka',`U magacinu ima ${b} kutija sa po ${x} bojica i još ${extra} van kutija. Koliko je bojica ukupno?`,fmt(t+extra),`${b} · ${x} + ${extra} = ${fmt(t+extra)}.`);
      if(v===2)return q('Dopuni zalihu',`Cilj je ${fmt(t+extra)} knjiga. Imamo ${b} polica sa po ${x} knjiga. Koliko još treba?`,extra,`Na policama je ${b} · ${x} = ${fmt(t)}. Do cilja nedostaje ${extra}.`);
      return q('Nepoznat broj grupa',`Od ${fmt(t+extra)} klikera izdvojeno je ${extra}. Ostatak delimo u kesice od po ${x}. Koliko je kesica potrebno?`,b,`Preostaje ${fmt(t)}. Zatim ${fmt(t)} : ${x} = ${b}.`);
    }
    if([208,243,314,414].includes(id)){
      const k=g===2?1:g===3?5:50,x=k*a,y=k*(a+c),z=k*b;
      const info=`Broj glasova po danima je ${x} u petak, ${y} u subotu i ${z} u nedelju. `;
      if(!v)return q('Nedostaje podatak',`Ukupno je ${x+y+z} glasova. Petak ${x}, subota ___, nedelja ${z}. Dopuni subotu.`,y,`${x+y+z} − ${x} − ${z} = ${y}.`);
      if(v===1)return q('Razlika',info+'Za koliko je broj glasova porastao od petka do subote?',y-x,`${y} − ${x} = ${y-x}.`);
      if(v===2)return q('Prag',info+`Kojih dana je bilo više od ${x} glasova?`,z>x?'Subota i nedelja':'Subota',`Subota prelazi prag. Za nedelju važi ${z} ${sign(z,x)} ${x}.`);
      return q('Ukupan broj',info+'Koliko je glasova dato za vikend?',y+z,`Saberi samo subotu i nedelju. ${y} + ${z} = ${y+z}.`);
    }
    if(id===215||id===313||id===206&&topic==='oblast-2-vreme-novac'){
      const h=a+5,m=5*c,n=5*b;
      if(!v)return q('Trajanje',`Početak je u ${h} h ${m} min, kraj u ${h+1} h 5 min. Koliko minuta traje aktivnost?`,`${65-m} min`,`Do punog sata ima ${60-m} min, a zatim još 5 min.`);
      if(v===1)return q('Vreme polaska',`Voz stiže u ${h} h ${m} min. Vožnja traje ${m+10} min. Kada je krenuo?`,`${h-1} h 50 min`,`Vrati se prvo do ${h} h, pa još 10 min.`);
      if(v===2)return q('Kalendar',`Danas je ${a}. april. Koji datum će biti za dve sedmice?`,`${a+14}. april`,`Dve sedmice imaju 14 dana. ${a} + 14 = ${a+14}.`);
      return q('Vreme pauze',`Pauza počinje u ${h} h ${60-n} min i traje ${n+5} min. Kada se završava?`,`${h+1} h 5 min`,`Do punog sata ostaje ${n} min, pa još 5 min.`);
    }
    if([240,307,315,327,328,411,412,421].includes(id)){
      const [big,small,base]=({240:['m','cm',100],315:['km','m',1000],328:['l','ml',1000],411:['dm³','cm³',1000],412:['ha','a',100],421:['m²','dm²',100]})[id]||['kg','g',1000];
      const n=pick(12,base-10),why=`1 ${big} = ${fmt(base)} ${small}. `;
      if(v===0)return compare(n+' '+small,n,'1 '+big,base,why);
      if(v===1)return q('Dopuni meru',`${n} ${small} + ___ ${small} = 1 ${big}.`,base-n+' '+small,why+`Oduzmi ${n} od ${fmt(base)}.`);
      if(v===2)return q('Razlika mera',`Za koliko je 1 ${big} veći iznos od ${n} ${small}?`,base-n+' '+small,why+`${fmt(base)} − ${n} = ${base-n}.`);
      return q('Spoji dva dela',`Da li ${n} ${small} i ${base-n-c} ${small} zajedno čine 1 ${big}? Koliko nedostaje?`,`Ne. Nedostaje ${c} ${small}.`,why+`Zbir je ${base-c} ${small}.`);
    }
    if([206,227,325].includes(id)){
      const n=pick(3,g===2?98:998);
      const roman=num=>{
        let r='';
        for(const [unit,text] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])
          while(num>=unit){r+=text;num-=unit}
        return r;
      };
      const work=`${roman(n-1)}, ${roman(n)}, ${roman(n+1)} su redom ${n-1}, ${n}, ${n+1}.`;
      if(!v)return q('Susedi',`Dopuni rimskim ciframa. ${roman(n-1)}, ___, ${roman(n+1)}.`,roman(n),work);
      if(v===1)return q('Pronađi grešku',`Na satu istorije Luka je zapisao ${n} kao ${roman(n+1)}. Ispravi ga.`,roman(n),work);
      if(v===2)return compare(roman(n),n,n+(flip?1:-1),n+(flip?1:-1),work);
      return q('Poređaj',`Poređaj od najvećeg. ${roman(n)}, ${roman(n-1)}, ${roman(n+1)}.`,`${roman(n+1)}, ${roman(n)}, ${roman(n-1)}`,work);
    }
    if([203,210,241,242,339,413,415,443,445].includes(id)){
      if(topic==='oblast-2-jednacine')return fact(a,b,'·',true);
      const x=g===2?a:g===3?a*10:a*100,y=pick(2,5),z=pick(1,4);
      const n=x*(y+z),t=x*y+z;
      if(v===0)return compare(`${x} · (${y} + ${z})`,n,`${x} · ${y} + ${z}`,t,`Sa zagradom dobijaš ${fmt(n)}, a bez nje ${fmt(t)}.`);
      if(v===1)return q('Vrati zagrade',`Dodaj zagrade da jednakost bude tačna. ${x} · ${y} + ${z} = ${fmt(n)}.`,`${x} · (${y} + ${z})`,`Najpre saberi ${y} + ${z} = ${y+z}. Zatim pomnoži sa ${x}.`);
      if(v===2)return error(`${x} · ${y} + ${z}`,fmt(n),fmt(t),`Prvo pomnoži ${x} · ${y} = ${fmt(x*y)}. Tek onda dodaj ${z}.`);
      return q('Isti rezultat',`Dopuni bez računanja celog proizvoda. ${x} · (${y} + ${z}) = ${x} · ${y} + ___ · ${z}.`,x,'Pomnoži oba sabirka istim brojem.');
    }
    if([403,422,442,444].includes(id)){
      const k=pick(4,12),n=pick(12,52);
      if(id===442||id===403&&topic!=='oblast-4-nejednacine'){
        const expr=v%2?`x : ${k} + ${d}`:`${k} · x − ${d}`,rhs=v%2?n+d:k*n-d,ans=v%2?n*k:n;
        const why=v%2?`Oduzmi ${d}, pa pomnoži sa ${k}. Dobijaš ${ans}.`:`Dodaj ${d}, pa podeli sa ${k}. Dobijaš ${ans}.`;
        return v<2?q('Proveri rešenje',`Da li je x = ${ans+1} rešenje jednačine ${expr} = ${rhs}? Ako nije, odredi rešenje.`,`Ne. x = ${ans}`,why):
          q('Izbor rešenja',`Koji broj iz skupa {${ans-1}, ${ans}, ${ans+2}} rešava jednačinu ${expr} = ${rhs}?`,ans,why);
      }
      const div=l===44,less=v%2===0,t=div?n*k:n,step=div?k:1;
      const expr=`x ${div?':':'·'} ${k} ${less?'<':'>'} ${div?n:n*k}`;
      const ans=t+(less?-step:step);
      const work=`Za x = ${t} dobija se jednakost, a ona ne važi za znak ${less?'<':'>'}.`;
      return v<2?q('Nađi granicu',`Nađi ${less?'najveće':'najmanje'} rešenje za ${expr} među prirodnim brojevima${div?' deljivim sa '+k:''}.`,ans,work+` Pomeri se za ${step} ${less?'ulevo':'udesno'}.`):
        q('Izbaci višak',`Koji broj nije rešenje za ${expr}?  ${ans}, ${t}, ${2*ans-t}.`,t,work);
    }
    if([105,109,112,117,118,134].includes(id)){
      const n=pick(5,10),k=pick(1,n-2);
      for(let i=0;i<n;i++){
        const x=i*15;
        if(i===k){line(x,18,x+6,6);line(x+6,6,x+12,18);line(x,18,x+12,18)}
        else box(x,6,12,12);
      }
      if(v===0)return q('Položaj',`Na kom mestu ${flip?'sleva':'zdesna'} je trougao?`,(flip?k+1:n-k)+'. mesto',`Pre trougla ima ${flip?k:n-k-1} kvadrata u smeru brojanja.`);
      if(v===1)return q('Prebroj',`Precrtaj kvadrate levo od trougla. Koliko neprecrtanih kvadrata ostaje?`,n-k-1,`Desno od trougla ima ${n-k-1} kvadrata.`);
      if(v===2)return q('Otkrij figuru',`Koja je figura na mestu broj ${k+1} sleva? Koliko ima stranica?`,'Trougao, 3 stranice',`Preskoči prvih ${k} kvadrata. Sledeća figura ima tri stranice.`);
      return q('Dodaj figuru','Nacrtaj još jedan trougao na desnom kraju reda. Koliko je sada trouglova, a koliko kvadrata?',`Trouglovi 2, kvadrati ${n-1}`,'Dodat je jedan trougao. Broj kvadrata se nije promenio.');
    }
    if([114,213,238,309,340].includes(id)){
      const n=pick(3,7);
      if(id===238){
        const t=n*a;
        if(v===0)return q('Dužina jedne duži',`Izlomljena linija duga je ${t} cm. Sastavljena je od jednakih duži kojih ima ${n}. Kolika je dužina jedne?`,a+' cm',`${t} : ${n} = ${a} cm.`);
        if(v===1)return q('Nedostaje deo',`Linija ima tri dela. Ukupno je duga ${a+b+c} cm. Prva dva dela su ${a} cm i ${b} cm. Koliki je treći?`,c+' cm',`${a+b+c} − ${a} − ${b} = ${c} cm.`);
        return compare(`${n} · ${a} cm`,t,(t+(v===2?1:-1))+' cm',t+(v===2?1:-1),`Dužina izlomljene linije sa ${n} jednakih delova od po ${a} cm je ${t} cm.`);
      }
      for(let i=0;i<n;i++){
        const x=i*18;
        line(x,0,x,32);
      }
      line(0,32,(n-1)*18,32);
      if(g===3){
        if(v===0)return q('Pravi uglovi','Koliko pravih uglova možeš da označiš iznad vodoravne duži?',2*(n-1),`Iznad svakog od ${n-1} razmaka su po dva prava ugla.`);
        if(v===1)return q('Normalne prave','Produži nacrtane duži u prave. Koliko pravih je normalno na vodoravnu pravu?',n,`Svaka od ${n} uspravnih pravih je seče pod pravim uglom.`);
        if(v===2)return q('Promeni crtež','Spoji vrhove jednom duži. Koliko malih pravougaonika dobijaš?',n-1,`Između ${n} paralelnih duži nalazi se ${n-1} razmaka.`);
        return q('Paralelne prave','Koliko preostalih uspravnih duži je paralelno sa krajnjom levom?',n-1,'Izostavi prvu i prebroj ostale.');
      }
      return q('Dopuni crtež',[
        'Spoji vrhove jednom duži. Koliko malih zatvorenih polja dobijaš?',
        'Koliko uspravnih duži dodiruje vodoravnu duž?',
        'Precrtaj krajnju levu i desnu uspravnu duž. Koliko je uspravnih duži ostalo?',
        'Koliko ukupno ima gornjih krajeva uspravnih duži? Obeleži ih tačkama.'
      ][v],[n-1,n,n-2,n][v],`Uspravnih duži ima ${n}. Između njih ima ${n-1} razmaka.`);
    }
    if([115,116,214,239,312,326,349].includes(id)){
      const w=pick(3,8),h=pick(2,5);
      if(id===214||id===326){
        for(let i=0;i<=2*w;i++)line(i*10,0,i*10,50,i===w?2:.45);
        for(let j=0;j<=5;j++)line(0,j*10,w*20,j*10,.45);
        const x=pick(1,w-1);
        box((w-x-1)*10,10,10,(h-1)*10);
        return q('Ogledalo',[
          'Preslikaj figuru preko podebljane ose. Koliko praznih kolona razdvaja figure?',
          'Nacrtaj sliku u ogledalu. Koliko polja zauzimaju obe figure zajedno?',
          'Koliko polja ima od desnog ruba figure do ose? Nacrtaj i njenu sliku.',
          'Preslikaj figuru preko ose. Koliko polja je visoka preslikana figura?'
        ][v],[2*x,2*(h-1),x,h-1][v],`Visina je ${h-1} polja. Sa svake strane ose do bližeg ruba ima ${x} polja.`);
      }
      for(let i=0;i<=w;i++)line(10*i,0,10*i,h*10,.5);
      for(let i=0;i<=h;i++)line(0,10*i,w*10,10*i,.5);
      const tri=id===349||id===115;
      if(tri)for(let i=0;i<w;i++)for(let j=0;j<h;j++)line(10*i,10*j,10*i+10,10*j+10,.6);
      const factor=tri?2:1,what=tri?'malih trouglova':'malih kvadrata';
      return q('Istraži mrežu',[
        `Koliko ${what} ima u jednom redu?`,
        `Oboj prvu kolonu. Koliko ${what} je obojeno?`,
        `Oboj prvi red i prvu kolonu. Koliko ${what} je obojeno?`,
        `Koliko ${what} ima u dve susedne kolone?`
      ][v],[w,h,w+h-1,2*h][v]*factor,`U redu je ${w} kvadrata, u koloni ${h}.`+(v===2?' Zajednički kvadrat broji jednom.':'')+(tri?' Svaki kvadrat daje dva trougla.':''));
    }
    if([205,308,341,342,343,344,350,406,427,428].includes(id)){
      const x=pick(4,g===2?11:22),y=pick(2,x-1);
      if(l===41||l===42){
        const t=2*x+y;
        if(v===0)return q('Treća stranica',`Obim trougla je ${t} cm. Dve stranice su po ${x} cm. Nađi treću stranicu i odredi vrstu trougla.`,y+' cm, jednakokraki',`${t} − ${x} − ${x} = ${y} cm. Dve stranice su jednake.`);
        if(v===1)return q('Jednake stranice',`Jednakostranični trougao ima obim ${3*x} cm. Kolika je stranica?`,x+' cm',`Sve tri stranice su jednake. ${3*x} : 3 = ${x}.`);
        if(v===2)return q('Ispravi opis',`Da li je trougao stranica ${x}, ${x+1} i ${x+2} cm jednakokraki? Odredi obim.`,`Ne. Obim je ${3*x+3} cm.`,'Sve stranice su različite. Saberi njihove dužine.');
        return q('Uporedi obime',`Koji trougao ima veći obim? Prvi ima stranice ${x}, ${x}, ${y} cm, a drugi ${x}, ${x}, ${x} cm.`,'Drugi',`Razlikuje se samo treća stranica. ${x} > ${y}.`);
      }
      const square=l===43||l===27, h=square?x:y,area=g===4, t=area?x*h:2*(x+h);
      const shape=square?'kvadrata':'pravougaonika',what=area?'Površina':'Obim',unit=area?'cm²':'cm';
      const formula=area?`${x} · ${h}`:`${x} + ${h} + ${x} + ${h}`;
      const work=`${formula} = ${t} ${unit}.`;
      if(v===0){
        if(area&&square)return q('Izaberi stranicu',`Površina kvadrata je ${t} cm². Da li je stranica ${x} cm ili ${x+1} cm?`,x+' cm',work);
        return q('Nepoznata stranica',`${what} ${shape} je ${t} ${unit}. ${square?'Kolika je stranica?':`Jedna stranica ima ${x} cm. Kolika je susedna?`}`,h+' cm',work);
      }
      const intro=square?`Stranica kvadrata je ${x} cm.`:`Pravougaonik ima stranice ${x} i ${h} cm.`;
      if(v===1)return q('Proveri tvrdnju',`${intro} Luka kaže da je ${what.toLowerCase()} ${t-2} ${unit}. Proveri i ispravi.`,t+' '+unit,work);
      if(v===2)return q('Izaberi izraz',`${intro} Da li ${what.toLowerCase()} dobijaš izrazom ${x} + ${h} ili izrazom ${formula}?`,formula,work);
      return q('Primena',`${intro} ${area?'Koliko kvadrata od 1 cm² pokriva figuru bez preklapanja?':'Koliko centimetara trake je potrebno da se obrubi ovakva slika?'}`,area?t:t+' cm',work);
    }
    if(id===310||id===346){
      const r=pick(10,38);
      if(v===0)return q('Rad sa šestarom',`U svesci nacrtaj kružnicu prečnika ${2*r} mm. Na koliko milimetara treba otvoriti šestar?`,r+' mm',`Poluprečnik je polovina prečnika. ${2*r} : 2 = ${r}.`);
      if(v===1)return q('Položaj tačke',`Prečnik kruga je ${2*r} mm. Tačka je ${r} mm od centra. Gde se nalazi?`,'Na kružnici','Rastojanje od centra jednako je poluprečniku.');
      if(v===2)return error(`Poluprečnik kruga prečnika ${2*r} mm`,r+1+' mm',r+' mm',`Prečnik deli na pola. ${2*r} : 2 = ${r}.`);
      return compare(`Prečnik kruga poluprečnika ${r} mm`,2*r,(2*r-d)+' mm',2*r-d,`Prečnik je ${2*r} mm.`);
    }
    if(id===131||id===440){
      const n=pick(2,8);
      if(g===1)return q('Prepoznaj telo',[
        `Na stolu su lopte i jedna kocka. Tela ima ${n}. Koliko je lopti?`,
        `U kutiji ima ${n} tela. Samo dva se kotrljaju, a ostalo su kocke. Koliko je kocki?`,
        `Složi u red ${n} kocki. Svaku pritisni jednom na papir. Koliko kvadratnih otisaka dobijaš?`,
        `Nina je složila ${n} kocki i isto toliko lopti. Koliko tela ima ukupno?`
      ][v],[n-1,n-2,n,n+n][v],[`${n} − 1 = ${n-1}.`,`${n} − 2 = ${n-2}.`,'Svaka kocka daje jedan kvadratni otisak.',`${n} + ${n} = ${n+n}.`][v]);
      const part=[8,6,12,8][v],what=['temena','strana','ivica','temena'][v];
      return q('Prebroj tela',`Ukupan broj ${what} na odvojenim ${v===3?'kvadrima':'kockama'} je ${n*part}. Koliko je tela?`,n,`Po telu ih ima ${part}. Zato je ${n*part} : ${part} = ${n}.`);
    }
    if([407,409,410,436,437,438,439].includes(id)){
      const cube=l===36||l===37||l===7, surface=l===36||l===38||l===10;
      const x=pick(3,9),y=cube?x:b,z=cube?x:c;
      const n=surface?2*(x*y+x*z+y*z):x*y*z;
      const unit=surface?'cm²':'cm³',what=surface?'površina':'zapremina';
      const work=surface?`2 · (${x*y} + ${x*z} + ${y*z}) = ${n} cm².`:`${x} · ${y} · ${z} = ${n} cm³.`;
      const intro=cube?`Ivica kocke je ${x} cm.`:`Ivice kvadra su ${x}, ${y} i ${z} cm.`;
      if(id===409){
        const m=pick(2,7);
        return q('Pogled na stubove',`Dva stuba od kockica su jedan iza drugog. Visine su ${x} i ${m} kockica. `+[
          'Koliko se kockica vidi odozgo?','Koliko je kockica ukupno?','Koliko je kockica skriveno kada gledaš spreda?','Koliko treba dodati nižem stubu da budu jednaki?'
        ][v],[2,x+m,Math.min(x,m),Math.abs(x-m)][v],['Odozgo se vidi vrh svakog stuba.',`Saberi visine. ${x} + ${m} = ${x+m}.`,'Broj skrivenih kockica jednak je visini nižeg stuba ili visini jednog ako su jednaki.','Oduzmi manju visinu od veće.'][v]);
      }
      if(v===0)return q('Proveri rezultat',`${intro} Da li je ${what} ${n+1} ${unit}? Ispravi grešku.`,`Ne. ${n} ${unit}`,work);
      if(v===1)return q('Dva tela',`${intro} Kolika je ukupna ${what} dva takva odvojena tela?`,2*n+' '+unit,work+` Za dva tela rezultat pomnoži sa 2.`);
      if(v===2)return q('Izaberi meru',`${intro} Da li ${what} iznosi ${n} ${unit} ili ${n+2} ${unit}? Prikaži postupak.`,n+' '+unit,work);
      return q('Primena',`${intro} ${surface?'Koliko papira treba za celu mrežu bez preklopa?':'Koliko kockica ivice 1 cm staje u telo bez praznina?'}`,surface?n+' '+unit:n,work);
    }
    throw Error('Missing activity for '+id);
  }
  return {build};
})();

return {inequality:task, basic:globalThis.Lessons.build, activity:globalThis.Variations.build};
})({});
