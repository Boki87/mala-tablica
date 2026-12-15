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
    const {count,form,boxes,rows,books,squares,steps}=SerbianMath;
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
      return {prompt,answer:String(answer),why,points:level,fig};
    }
    function num(prompt,n,why,unit='',step=1) {
      const suffix=unit?' '+unit:'';
      const correct=fmt(n)+suffix;
      const max=[122,425].includes(id)?9:
        topic==='oblast-1-brojanje'||g===1&&[109,110,123].includes(id)?10:
        topic==='oblast-1-do-20'||g===1&&[102,111].includes(id)?20:[0,100,100,1000,Infinity][g];
      const candidates=[n-step,n+step,n-2*step,n+2*step].filter(x=>x>=0&&x<=max);
      const context=n=>fmt(n)+suffix;
      const unitsPrompt=/___$/.test(prompt)?'. ':' ';
      if((mode===1 && level<3) || (mode===0 && level===1)) {
        const opts=[n,...candidates.slice(0,2)];
        const k=pick(0,2);
        prompt+=unitsPrompt+'Izaberi rezultat ('+opts.slice(k).concat(opts.slice(0,k)).map(context).join(', ')+').';
      }
      if(mode===2 || (mode===0 && level===3)) {
        const right=pick(0,1,0)===1;
        const guess=right?n:candidates[d%2];
        prompt+=unitsPrompt+`Proveri odgovor „${context(guess)}“. Ako je pogrešan, ispravi ga.`;
        return result(prompt,(right?'Tačno. ':'Netačno. ')+correct,why);
      }
      if(mode===3&&!/objasni|obrazloži|prikaži|proveri|napiši jednačinu|zašto/i.test(prompt))
        prompt+=unitsPrompt+(g===1?'Reci kako znaš.':'Objasni postupak.');
      return result(prompt,correct,why);
    }
    function calc(x,op,y,lead='Izračunaj',unit='') {
      const n={'+':x+y,'−':x-y,'·':x*y,':':x/y}[op];
      if(n<0||!Number.isInteger(n)) throw Error('Arithmetic '+id);
      const expr=`${fmt(x)} ${op} ${fmt(y)}`;
      const check={'+':`${fmt(n)} − ${fmt(y)} = ${fmt(x)}`,'−':`${fmt(n)} + ${fmt(y)} = ${fmt(x)}`,
        '·':`${fmt(y)} · ${fmt(x)} = ${fmt(n)}`,':':`${fmt(n)} · ${fmt(y)} = ${fmt(x)}`}[op];
      let solution=expr+' = '+fmt(n)+'. Provera je '+check+'.';
      if(op==='·'&&y>0)solution=`${expr} = ${fmt(n)}. Proveri deljenjem. ${fmt(n)} : ${fmt(y)} = ${fmt(x)}.`;
      if(op==='·'&&y===0)solution='Kada je jedan činilac nula, proizvod je nula.';
      if([102,111,201,225,226].includes(id)){
        const first=op==='+'?10-x%10:x%10;
        const ten=op==='+'?x+first:x-first;
        solution=`Prvo do desetice. ${x} ${op} ${first} = ${ten}. Preostaje ${y-first}. Zatim ${ten} ${op} ${y-first} = ${n}.`;
      }
      return num(`${lead}. ${expr} = ___`,n,solution,unit);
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
      const why=`${inverse} = ${n}. Provera je ${expr.replace(name,n)}.`;
      if(k===5){
        const prompt=`Odredi nepoznati delilac. ${expr}.`;
        if(mode===2){
          const guess=pick(0,1,0)?n:1;
          return result(prompt+` Proveri da li je x = ${guess}. Ako nije, nađi rešenje.`,
            (guess===n?'Tačno. ':'Netačno. ')+n,`Deljenik podeli količnikom. `+why);
        }
        return result(prompt,n,'Deljenik podeli količnikom. '+why);
      }
      return num(`Odredi nepoznati broj. ${expr}.`,n,why);
    }
    function numberLine(step,limit){
      const x=pick(0,Math.floor(limit/step)-6)*step;
      const index=mode+2;
      line(5,24,155,24);
      for(let i=0;i<=6;i++)line(5+25*i,19,5+25*i,29);
      circle(5+25*index,24,3,2.4);
      const n=x+step*index;
      return num(`Na prvoj crtici je ${fmt(x)}, a na drugoj ${fmt(x+step)}. Koji broj je zaokružen?`,n,
        `Korak je ${fmt(step)}. Od prve crtice napravi ${steps(index)} udesno. Stižeš do broja ${fmt(n)}.`,'',step);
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
      const why=`1 ${u} = ${fmt(rate)} ${v}. ${x} · ${fmt(rate)}${y?' + '+y:''} = ${fmt(whole)}. Dakle, ${mixed} = ${fmt(whole)} ${v}.`;
      if(odd) return result(`Dopuni tako da poslednji broj bude manji od ${fmt(rate)}. ${fmt(whole)} ${v} = ___ ${u} i ___ ${v}.`,x+' '+u+' '+y+' '+v,why);
      return num(`Izrazi u traženoj jedinici. ${mixed} = ___ ${v}.`,whole,why,v);
    }
    function rounding(unit,max) {
      const x=pick(1,Math.floor(max/unit)-1)*unit+pick(1,unit-1);
      const n=Math.round(x/unit)*unit;
      return num(`Zaokruži ${fmt(x)} na najbližu ${unit===10?'deseticu':unit===100?'stotinu':'hiljadu'}.`,n,
        `Pogledaj cifru ${unit===10?'jedinica':unit===100?'desetica':'stotina'}. To je ${Math.floor(x/(unit/10))%10}. ${x%unit>=unit/2?'Od 5 naviše zaokružujemo na veći broj.':'Manja je od 5, pa zaokružujemo naniže.'} Dobijaš ${fmt(n)}.`,'',unit);
    }
    function bars(scale) {
      const vals=[a,b,c];
      vals.forEach((h,i)=>rect(8+i*23,49-h*5,14,h*5,1.6));
      line(0,49,80,49);
      for(let k=1;k<=9;k++)line(0,49-5*k,80,49-5*k,.4);
      const sum=level===1?a:level===2?a+b:a+b+c;
      const what=['prvog dana','prva dva dana ukupno','sva tri dana ukupno'][level-1];
      return num(`Stubići prikazuju glasove tokom tri dana, redom sleva nadesno. Jedno polje predstavlja ${count(scale,'glas','glasa','glasova')}. Koliko je glasova bilo ${what}?`,sum*scale,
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
      return result(extra?`Sada je pre podne. Pogledaj sat. Koliko će sati biti za ${extra} minuta?`:'Koliko sati pokazuje časovnik pre podne?',
        (h+Math.floor((m+extra)/60))+' h '+(m+extra)%60+' min',`Mala kazaljka pokazuje sate, velika minute. Sada je ${h} h ${m} min.`+(extra?` Dodaj ${extra} min.`:''));
    }
    switch(id) {
      case 441: {
        const x=pick(100,99999);
        if(mode===0)return result(`Dati su brojevi 0, 1 i ${fmt(x)}. Koji su od njih prirodni brojevi? Koji pripadaju skupu prirodnih brojeva sa nulom?`,`1 i ${fmt(x)}. U drugom skupu su sva tri broja.`,`Prirodni brojevi počinju od 1. Kada im dodamo 0, dobijamo skup prirodnih brojeva sa nulom.`);
        if(odd)return result(`Iva kaže da je ${fmt(x)} najveći prirodan broj. Da li je u pravu? Napiši sledeći broj.`,`Ne. ${fmt(x+1)}`,`Svaki prirodan broj ima sledbenika. ${fmt(x)} + 1 = ${fmt(x+1)}.`);
        return result(`Koliko prirodnih brojeva ima između ${fmt(x)} i ${fmt(x+a)}, bez krajeva?`,a-1,`Razlika je ${a}. Kada isključimo krajeve, ostaje ${a} − 1 = ${a-1}.`);
      }
      case 101: case 120: case 301: case 401: case 424: {
        const x=g===1?pick(11,98):g===3?pick(101,998):pick(10001,9999999);
        if(id===424&&mode===0)return result(`Napiši najmanji broj iz skupa prirodnih brojeva sa nulom i prethodnika broja ${fmt(x)}.`,`0 i ${fmt(x-1)}`,`Skup počinje nulom. Prethodnik je ${fmt(x)} − 1 = ${fmt(x-1)}.`);
        if(id===401&&odd){
          const m=pick(1,9),z=pick(1,999),u=pick(10,999);
          return result(`Napiši broj ciframa. Ima ${count(m,'milion','miliona','miliona')}, ${count(z,'hiljadu','hiljade','hiljada')} i ${count(u,'jedinicu','jedinice','jedinica')}.`,fmt(1000000*m+1000*z+u),'Iza klase miliona napiši po tri cifre za klasu hiljada i klasu jedinica. Dopuni nulama sleva.');
        }
        if(mode===0||mode===3) {
          const y=x+pick(1,g===1?100-x: g===3?1000-x:10000);
          const xs=d%2?[x,y]:[y,x];
          return result(`Koji broj je ${odd?'manji':'veći'}, ${fmt(xs[0])} ili ${fmt(xs[1])}?`,fmt(odd?x:y),`${fmt(x)} < ${fmt(y)}. Uporedi cifre od najvišeg mesta.`);
        }
        if(level===3)return result(`Napiši prethodnika i sledbenika broja ${fmt(x)}. Zaokruži veći od ta dva broja.`,`${fmt(x-1)} i ${fmt(x+1)}. Zaokruži ${fmt(x+1)}.`,`${fmt(x)} − 1 = ${fmt(x-1)}. ${fmt(x)} + 1 = ${fmt(x+1)}. Sledbenik je veći.`);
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
        if(id===106&&topic==='oblast-1-linije')return num(`Za celu traku treba nam ${count(a+c,'kockica','kockice','kockica')}. Već imamo ${a}. Koliko nam još treba?`,c,`${a+c} − ${a} = ${c}.`);
        const price=pick(1,8)*10, more=g===1?d:pick(1,19), total=price+more;
        if(g===1&&l===32&&odd)return num(`Olovka košta ${price} dinara. Imaš ${count(total,'dinar','dinara','dinara')}. Koliko ti ostaje posle kupovine?`,more,`${total} − ${price} = ${more}.`,'din.');
        if(l===32&&!odd||id===106) return num(`U kasici je ${price} din. Dodaješ još ${more} din. Koliko je to ukupno?`,total,`Saberi iznose. ${price} + ${more} = ${total}.`,'din.');
        return num(`Cena olovke je ${total} din. Plaćaš novčanicom od 100 dinara. Koliki je kusur?`,100-total,`Od datog iznosa oduzmi cenu. 100 − ${total} = ${100-total}.`,'din.');
      }
      case 107: case 109: case 110: case 123: case 133: {
        const x=pick(1,8), y=pick(1,(topic==='oblast-1-racun-do-100'?9:10)-x);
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
        if(topic==='oblast-1-novac-i-podaci')return num(`Imaš ${a*10+y} din. Za gumicu daješ ${y} din. Koliko ti ostaje?`,10*a,`Od novca koji imaš oduzmi cenu gumice. ${a*10+y} − ${y} = ${10*a}.`,'din.');
        const base=topic==='oblast-1-racun-do-100'?10*a:topic==='oblast-1-do-20'?10:0;
        const u=base+x+y;
        return num(`U kutiji ima ${count(u,'perla','perle','perli')}. Ana uzima ${y}. Koliko perli ostaje?`,u-y,`Oduzmi ono što je uzela. ${u} − ${y} = ${u-y}.`);
      }
      case 119: case 337: case 423:
        return numberLine(g===1?[1,2,5,10][mode]:g===3?5*a:1000*a,g===1?100:g===3?1000:1000000);
      case 108: case 212: case 348:
        if(id===108&&topic==='oblast-1-novac-i-podaci')return num(`U kasici je bilo ${a*10} din. Dodato je još ${b} din. Koliko sada ima dinara?`,a*10+b,`${a*10} + ${b} = ${a*10+b}.`,'din.');
        if(id===212&&odd) return rounding(10,100);
        return series(g===4?1000*a:g===3?[2,5,10,20][mode]:[1,2,5,10][mode],g===4?1000000:g===3?1000:100);
      case 112: {
        const n=pick(2,9);
        return result(odd?`U redu je desetoro dece. Mila je na ${n}. mestu. Koliko dece je iza nje?`:`Mila je na ${n}. mestu u redu. Koliko dece je ispred nje?`,odd?10-n:n-1,
          odd?`Od desetoro dece oduzmi sve do Mile, uključujući i nju. 10 − ${n} = ${10-n}.`:`Milu ne brojimo. ${n} − 1 = ${n-1}.`);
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
        return num(`Koja je cifra na mestu ${place} u broju ${fmt(x)}?`,digit,`Počni od cifre jedinica i broji mesta zdesna nalevo. Tražena cifra je na ${pos+1}. mestu i vredi ${fmt(digit*unit)}.`);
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
        const y=g===2?pick(1,10-a):g===3?pick(1,10-a)*10:c*10;
        if(odd) return num(`Izračunaj (${x} + ${y}) · ${b}.`,(x+y)*b,`Prvo zagrada. ${x} + ${y} = ${x+y}. Zatim ${x+y} · ${b} = ${(x+y)*b}.`);
        return num(`Izračunaj ${x} + ${y} · ${b}.`,x+y*b,`Prvo množi. ${y} · ${b} = ${y*b}. Zatim saberi ${x} + ${y*b} = ${x+y*b}.`);
      }
      case 204: case 307: {
        if(topic==='oblast-3-mere'){
          const part=pick(120,480);
          return num(`U prvoj kesi je ${part} g brašna. Koliko grama treba da bude u drugoj kesi da zajedno imaju 1 kg?`,1000-part,`1 kg = 1 000 g. Oduzmi masu prve kese. 1 000 − ${part} = ${1000-part} g.`,'g');
        }
        const den=g===2?[2,4,8,10][mode]:a;
        const x=pick(2,10), n=den*x;
        return num(`Na traci je ukupno ${boxes(n)} iste veličine. Koliko polja čini 1/${den} trake?`,x,`Podeli ${n} na ${den} jednakih delova. ${n} : ${den} = ${x}.`);
      }
      case 206: case 215: case 227: case 325: {
        if(id===215&&mode===2){
          const weeks=pick(1,7), days=pick(1,6);
          return num(`Raspust traje ${count(weeks,'sedmicu','sedmice','sedmica')} i još ${count(days,'dan','dana','dana')}. Koliko je to dana?`,7*weeks+days,
            `Sedmica ima 7 dana. ${weeks} · 7 + ${days} = ${weeks*7+days}.`);
        }
        if(id===215||id===206&&topic==='oblast-2-vreme-novac')return lengthClock();
        const limit=g===2?100:1000;
        const n=pick(1,level===3?limit-1:limit);
        const pieces=roman(n).match(/CM|CD|XC|XL|IX|IV|./g);
        const why=`${roman(n)} = ${pieces.map(t=>({M:1000,CM:900,D:500,CD:400,C:100,XC:90,L:50,XL:40,X:10,IX:9,V:5,IV:4,I:1})[t]).join(' + ')}${pieces.length>1?' = '+n:''}.${pieces.some(t=>t.length===2)?' Kada manja cifra stoji ispred veće, oduzmi je od veće.':''}`;
        if(level===3)return result(`Napiši broj ${roman(n)} arapskim ciframa, a njegovog sledbenika rimskim ciframa.`,
          `${n} i ${roman(n+1)}`,why+` Sledbenik je ${n} + 1 = ${n+1} = ${roman(n+1)}.`);
        return result(odd?`Napiši broj ${n} rimskim ciframa.`:`Napiši broj ${roman(n)} arapskim ciframa.`,odd?roman(n):n,why);
      }
      case 207: case 306: case 408: case 416: {
        if(topic==='oblast-2-prelazak'){
          const x=a*10-2,y=pick(3,9);
          return num(`U albumu ima ${count(x,'sličica','sličice','sličica')}. Lena dodaje još ${count(y,'sličicu','sličice','sličica')}, pa poklanja 2. Koliko sličica ostaje u albumu?`,x+y-2,
            `Prvo dodaj 2 do pune desetice. ${x} + 2 = ${x+2}. Dodaj još ${y-2} i dobijaš ${x+y}. Ostaje ${x+y} − 2 = ${x+y-2}.`);
        }
        if(topic==='oblast-2-delovi') return num(`Koliko je polovina polovine broja ${4*a}?`,a,`${4*a} : 2 = ${2*a}, a ${2*a} : 2 = ${a}.`);
        if(topic==='oblast-2-vreme-novac')return num(`Kupiš dve olovke po ${a*5} dinara. Koliki je kusur od 100 dinara?`,100-10*a,`2 · ${a*5} = ${10*a}. Zatim 100 − ${10*a} = ${100-10*a}.`,'din.');
        if(g===2)return num(`Ana ima ${count(a,'kutiju','kutije','kutija')}. U svakoj je po ${count(b,'olovka','olovke','olovaka')}. Dobila je još ${count(c,'olovku','olovke','olovaka')}. Koliko sada ima olovaka?`,a*b+c,`U kutijama je ${a} · ${b} = ${a*b}. Dodaj ${c} i dobijaš ${a*b+c}.`);
        if(g===3){
          const per=pick(12,48), n=per*a-d;
          return num(`Predstava traje ${b*10} minuta. Sala ima ${rows(a)} sa po ${count(per,'mesto','mesta','mesta')}. Publika je zauzela ${count(n,'mesto','mesta','mesta')}. Koliko je mesta slobodno?`,d,
            `Trajanje nije potrebno. Mesta ima ${a} · ${per} = ${a*per}. Oduzmi broj gledalaca. ${a*per} − ${n} = ${d}.`);
        }
        if(id===408){
          const tickets=10+a, fare=b*100, price=c*50, n=fare+tickets*price;
          return num(`Ulaznica košta ${price} dinara. Prevoz za celu grupu je ${fmt(fare)} dinara. Koliko novca ukupno treba za ${tickets} ulaznica i prevoz?`,n,
            `Ulaznice koštaju ${tickets} · ${price} = ${fmt(tickets*price)} dinara. Dodaj prevoz od ${fmt(fare)} dinara. Ukupno ${fmt(n)} dinara.`,'din.');
        }
        const pack=10*a,n=pack*b+c;
        return num(`Škola kupuje ${count(n,'svesku','sveske','svezaka')}. U paketu je ${pack} svezaka. Koliko najmanje celih paketa treba kupiti?`,b+1,
          `${b} · ${pack} = ${b*pack}. Za ostatak od ${c} treba još jedan paket. Ukupno ${b+1}.`);
      }
      case 208: case 243: case 314: case 414: {
        if((id===414||id===243)&&odd){
          const step=g===2?2:pick(3,10);
          grid(7,9,5);
          return result(`Nacrtaj stubiće za tri tima. Brojevi glasova su ${a*step}, ${b*step} i ${c*step}. Vrednost jednog polja je ${step}.`,`Visine redom iznose ${boxes(a)}, ${boxes(b)} i ${boxes(c)}.`,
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
        const equation=odd?`x + ${y} = ${x+y}`:`x − ${y} = ${x}`;
        const n=odd?x:x+y;
        return result(odd?`Biblioteka je dobila još ${count(y,'knjigu','knjige','knjiga')}. Sada ima ${count(x+y,'knjigu','knjige','knjiga')}. Koliko ih je bilo na početku? Napiši jednačinu.`:
          `Đaci su pozajmili ${count(y,'knjigu','knjige','knjiga')} iz biblioteke. U biblioteci ${form(x,'je ostala','su ostale','je ostalo')} još ${books(x)}. Koliko ih je bilo na početku? Napiši jednačinu.`,
          `${equation}, x = ${n}`,`Broj knjiga na početku označi sa x. ${odd?`${x+y} − ${y} = ${x}`:`${x} + ${y} = ${x+y}`}. Proveri. ${equation.replace('x',n)}.`);
      }
      case 313: {
        if(mode===1) return num(`Koliko je godina prošlo za ${count(a,'vek','veka','vekova')} i još ${count(b,'deceniju','decenije','decenija')}?`,a*100+b*10,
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
        return num(l===27?`U kesu treba dodati ${rest} g brašna da bi u njoj bio 1 kg brašna. Koliko grama brašna već ima u kesi?`:`U bokal treba doliti ${rest} ml vode da bi u njemu bio 1 l vode. Koliko mililitara vode već ima u bokalu?`,1000-rest,`1 ${u} = 1 000 ${v}. Oduzmi ${rest} i dobijaš ${1000-rest} ${v}.`,v);
      }
      case 311: case 329: case 330: case 331: case 332: case 333: case 334: {
        const k=l===11?(topic==='oblast-3-proizvod-kolicnik'?33+odd:29+odd):l;
        if(k>=33){
          const x=a*2,y=pick(2,5)*2, div=k===34, start=div?x*y/2:x;
          const op=div?':':'·', value=div?x:x*y;
          const firstY=div?y/2:y;
          const after=odd?(div?y:y/2):firstY;
          return num(`Ako je ${start} ${op} ${firstY} = ${value}, koliko je ${2*start} ${op} ${after}? Iskoristi promenu brojeva.`,odd?value:2*value,
            odd?(div?'Deljenik i delilac su udvostručeni. Količnik ostaje isti.':'Jedan činilac je udvostručen, a drugi prepolovljen. Proizvod ostaje isti.'):
            `Prvi broj je udvostručen, a drugi je isti. Zato je rezultat ${value} · 2 = ${2*value}.`);
        }
        const x=pick(241,510),y=pick(90,190),t=pick(11,55);
        const sub=k%2===0, op=sub?'−':'+', n=sub?x-y:x+y;
        if(k>=31) {
          const change=odd?-t:t, ans=sub?y+change:y-change;
          return num(`Dopuni jednakost tako da ${sub?'razlika ostane ista':'zbir ostane isti'}. ${x} ${op} ${y} = ${x+change} ${op} ___.`,ans,
            `Prvi broj je ${odd?'smanjen':'povećan'} za ${t}. Drugi treba ${sub===!!odd?'smanjiti':'povećati'} za ${t}. Provera je ${x+change} ${op} ${ans} = ${n}.`);
        }
        const change=odd&&sub?-t:t;
        const reason=sub?(odd?'Kada povećaš umanjilac, razlika se za toliko smanji.':'Kada povećaš umanjenik, razlika se za toliko poveća.'):
          'Kada jedan sabirak povećaš, a drugi ne menjaš, zbir se poveća za isti iznos.';
        return num(`Ako je ${x} ${op} ${y} = ${n}, koliko je ${odd?x:x+t} ${op} ${odd?y+t:y}? Objasni promenu.`,n+change,
          reason+' '+`${n} ${change<0?'−':'+'} ${t} = ${n+change}.`);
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
          `Imenilac je pomnožen sa ${a}. Brojilac množimo istim brojem. ${k} · ${a} = ${k*a}.`);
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
        const right=mode>=2,side=right?'desno':'levo',amount=right?n-1-pos:pos;
        if(id===117&&odd)return result('Na kom mestu sleva je najviša figura?',`${pos+1}. mesto`,`Najviši je krug. Levo od njega ima ${count(pos,'figura','figure','figura')}.`);
        if(id===134&&mode===2)return result('Imenuj figure i prebroj ih po vrstama.',`Krug 1, trouglovi ${n-1}.`,`Krug nema stranice. Svaki trougao ima tri stranice.`);
        if(l===18||l===34) return result(`Koliko na slici ima ${odd?'kvadrata':'trouglova'}?`,n-1,
          `Od svih figura izostavi krug. Ostaje ${n} − 1 = ${n-1}.`);
        return result(`Koliko figura vidiš ${side} od kruga?`,amount,`Broj od ${right?'desne':'leve'} ivice do kruga. Krug se ne broji. Dobijaš ${amount}.`);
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
        return num(`Svaka duž na skici duga je ${b} cm. Kolika je dužina cele linije?`,n*b,`Broj jednakih duži je ${n}. Ukupna dužina je ${n} · ${b} = ${n*b} cm.`,'cm');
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
            `Mreža ima ${rows(ny)}, a u svakom po ${squares(nx)}. U svakom kvadratu su dva trougla. Ukupno 2 · ${ny} · ${nx} = ${2*nx*ny}.`);
        }
        if(id===239){
          const x=pick(1,nx-1), y=pick(1,ny-1);
          return result(`Nacrtaj pravougaonik. Širina mu je ${boxes(x)}, a visina ${boxes(y)}. Koliki je obim ako stranica polja vredi jednu jedinicu dužine?`,2*(x+y),`Svaku od dve dimenzije računaj dvaput. ${x} + ${y} + ${x} + ${y} = ${2*(x+y)}.`);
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
            `Tačka je ${boxes(k)} levo od ose. Njena slika je na istoj visini, ${boxes(k)} desno od ose.`);
        }
        return num('Koliko jediničnih kvadrata ima u mreži?',nx*ny,`Mreža ima ${rows(ny)} sa po ${boxes(nx)}. Ukupno ${ny} · ${nx} = ${nx*ny}.`);
      }
      case 131: case 440: {
        const n=pick(2,9),name=['temena','ivica','strana','temena'][mode], part=[8,12,6,8][mode];
        if(g===1) {
          interval(n).forEach(i=>{
            const x=22*i;
            if(i===a%n) circle(x+8,18,8);
            else {
              rect(x,14,12,12);path([[x,14],[x+5,9],[x+17,9],[x+17,21],[x+12,26]]);
              line(x+12,14,x+17,9);
            }
          });
          return result('Koliko kocaka vidiš na slici?',n-1,`Izostavi loptu. Ostaje ${n} − 1 = ${n-1}.`);
        }
        return num(`Koliko ukupno ${name} imaju sve kocke ako ih je ${n} i međusobno se ne dodiruju?`,n*part,`Jedna kocka ima ${part} ${name}. Ukupno ${n} · ${part} = ${n*part}.`);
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
        if((l===41||l===42)&&topic==='oblast-3-konstrukcije'){
          const side=pick(26,49),base=side-(l===41&&odd?0:a);
          const kind=base===side?'jednakostranični':'jednakokraki';
          return result(`U svesci nacrtaj trougao čije su stranice ${base} mm, ${side} mm i ${side} mm. `+(l===41?'Odredi vrstu trougla prema stranicama.':'Izračunaj obim.'),
            l===41?kind:`${base+side*2} mm`,`Nacrtaj duž od ${base} mm. Iz oba kraja opiši lukove poluprečnika ${side} mm. Spoji njihov presek sa krajevima duži. `+
            (l===41?(base===side?'Sve tri stranice su jednake.':'Dve stranice su jednake.'):`${base} + ${side} + ${side} = ${base+2*side} mm.`));
        }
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
        if(l===50)return num(`Stranice pravougaonika duge su ${x} cm i ${y} cm. Koliko je duga stranica naspram stranice duge ${odd?x:y} cm?`,odd?x:y,'Naspramne stranice pravougaonika jednake su dužine.','cm');
        return num(shape+' Koliki je obim?',2*(x+h),`Saberi sve četiri stranice. ${x} + ${h} + ${x} + ${h} = ${2*(x+h)} cm.`,'cm');
      }
      case 409: {
        const x=pick(1,8),y=pick(1,9);
        for(let j=0;j<x;j++)rect(0,45-5*j,5,5);
        for(let j=0;j<y;j++)rect(14,45-5*j,5,5);
        return result(`Na crtežu gledaš dva stuba sa strane. Spreda je jedan tačno iza drugog. Koliko kockica u visinu vidiš spreda?`,Math.max(x,y),
          `Stubovi se preklapaju u pogledu spreda. Visine su ${x} i ${y}. Spreda se vidi viši stub ili jedan ceo stub ako su jednaki. Zato vidiš ${count(Math.max(x,y),'kockicu','kockice','kockica')}.`);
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
