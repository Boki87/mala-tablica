// V3. Group members share an activity. Scaled integers keep units and decimals exact.
globalThis.Variations=(()=>{
  const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const seq=n=>Array.from({length:n},(_,i)=>i);
  const sign=(x,y)=>x===y?'=':x<y?'<':'>';
  function build({grade:g,lesson:l,topic,type,seed,variant},group){
    const {form,count,boxes,rows,squares,books,marbles}=SerbianMath;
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
      return {name,prompt,answer:String(answer),why,points:p,fig};
    };
    const error=(expr,bad,ok,why)=>q('Pronađi grešku',`Ispravi zapis ${expr} = ${bad}. Objasni grešku.`,ok,why);
    function compare(left,x,right,y,why){
      const s=sign(x,y);
      return q('Uporedi',`Upiši znak <, > ili = na crtu. ${left} ___ ${right}`,s,why+` Zato je ${left} ${s} ${right}.`);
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
      if(v===2)return q('Koliko ostaje',`Traka je duga ${t} cm. Odseci 1/${den} njene dužine. Koliko centimetara ostaje?`,t-n+' cm',why+` Ostaje ${t} − ${n} = ${t-n} cm.`);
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
      if(v===1)return q('Nepoznati razlomak',`Koji brojilac nedostaje? ${left}/${n} ${op} ___/${n} = ${ans}/${n}.`,y,work);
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
        if(v===1)return q('Dopuni jednakost',`${f(x)} ${op} ___ = ${f(n)}. Koji broj nedostaje?`,f(y),`${sub?f(x):f(n)} − ${sub?f(n):f(x)} = ${f(y)}. Provera je ${eq} = ${f(n)}.`);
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
      const expr=`${fmt(left)} ${op} ${fmt(y)}`;
      let work=expr+' = '+fmt(n)+'.';
      if([102,111,201,225,226].includes(id)||id===207&&topic==='oblast-2-prelazak'){
        const k=inverse?left%10:10-left%10,ten=inverse?left-k:left+k;
        work=`${left} ${op} ${k} = ${ten}. Zatim ${ten} ${op} ${y-k} = ${n}.`;
      }
      const inv=mul?(inverse?'·':':'):(inverse?'+':'−');
      const check=`${fmt(n)} ${inv} ${fmt(y)} = ${fmt(left)}.`;
      if(unknown){
        const right=[128,211,221,224,319].includes(id);
        const value=right?y:left;
        const open=right?`${fmt(left)} ${op} x = ${fmt(n)}`:`x ${op} ${fmt(y)} = ${fmt(n)}`;
        const story=op==='+'?`U kutiju smo dodali ${marbles(y)}. Sada u njoj ima ${marbles(n)}. Koliko ih je bilo pre toga?`:
          op==='−'?(right?`U kutiji je bilo ukupno ${marbles(left)}. Sada ih ima ${n}. Koliko smo izvadili?`:`Iz kutije smo izvadili ${marbles(y)}. U kutiji ih ima još ${n}. Koliko ih je bilo na početku?`):
          op==='·'?`Rasporedili smo ${marbles(n)} ravnomerno u ${count(y,'kutiju','kutije','kutija')}. Koliko klikera ima u jednoj kutiji?`:
          right?`Rasporedi ${marbles(left)} u grupe od po ${marbles(n)}. Koliko grupa dobijaš?`:`Imamo ${count(y,'kutiju','kutije','kutija')}. U svakoj je po ${marbles(n)}. Koliko klikera imamo ukupno?`;
        const equation=g===1?open.replace('x','___'):open;
        const solve=right?(op==='−'?`${left} − ${n} = ${value}`:`${left} : ${n} = ${value}`):check.slice(0,-1);
        if(v===0)return q('Zapiši račun',story+(g===1?' Napiši račun.':' Napiši jednačinu.'),g===1?work:equation+', x = '+fmt(value),equation+'. '+solve+'. Provera je '+work);
        if(v===1){
          const guess=flip?value:(op===':'?(right?left:left+y):value+1);
          return q('Provera rešenja',`Da li broj ${guess} odgovara zapisu ${equation}? Ako ne odgovara, nađi tačan broj.`,flip?`Da. Rešenje je ${value}.`:`Ne. Rešenje je ${value}.`,solve+'. Provera je '+work);
        }
        if(v===2){
          const good=open.replace('x','___'),bad=good.split(' =')[0]+' = '+(n+1);
          return q('Izaberi jednakost',`Koji zapis važi kada na crtu upišeš ${value}?  A) ${flip?good:bad}   B) ${flip?bad:good}.`,flip?'Prvi zapis':'Drugi zapis',work);
        }
        return q('Isti broj na dva mesta',`Na obe crte upiši isti broj. ${open.replace('x','___')} i ___ + 1 = ${value+1}.`,fmt(value),`${value+1} − 1 = ${value}. Proveri. ${work}`);
      }
      if(v===0){
        const question=op==='+'?`Biblioteka ima ${count(left,'knjigu','knjige','knjiga')}. Biblioteka dobija još ${count(y,'knjigu','knjige','knjiga')}. Koliko knjiga sada ima u biblioteci?`:
          op==='−'?`Za priredbu imamo ${count(left,'kartu','karte','karata')}. Prodali smo ${count(y,'kartu','karte','karata')}. Koliko je karata ostalo?`:
          op==='·'?`U albumu smo popunili ${count(y,'stranu','strane','strana')}. Na svaku smo zalepili po ${count(left,'sličicu','sličice','sličica')}. Koliko smo sličica zalepili?`:
          `Rasporedi ${count(left,'sličicu','sličice','sličica')} u grupe od po ${count(y,'sličicu','sličice','sličica')}. Koliko grupa dobijaš?`;
        return q('Priča',question,fmt(n),work);
      }
      if(v===1)return error(expr,fmt(n>1?n-1:n+1),fmt(n),work+' Provera je '+check);
      if(v===2){
        const upper=g===1?(id===110||id===123||topic==='oblast-1-brojanje'?10:topic==='oblast-1-do-20'?20:100):g===2?100:g===3?1000:Infinity;
        const other=pick(Math.max(n-1,0),Math.min(n+1,upper),0);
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
        if(v===1)return q('Poveži račune',`Od brojeva ${x}, ${y} i ${t} sastavi jedno sabiranje i jedno oduzimanje.`,`Na primer, ${x} + ${y} = ${t}, ${t} − ${x} = ${y}`,work+' Od zbira oduzmi jedan sabirak.');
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
        return q('Nula i jedinica',`Izračunaj ${expr}.`,[c,a+d,d,b-c%b][v],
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
        if(v===0)return q('Pakovanje',`U jednu kutiju ${form(y,'staje','staju','staje')} ${count(y,'loptica','loptice','loptica')}. Koliko najmanje kutija treba za ${count(t,'lopticu','loptice','loptica')}?`,x+1,why+' Za ostatak treba još jedna kutija.');
        if(v===1)return q('Nepoznati deljenik',`Delilac je ${y}, količnik ${x}, a ostatak ${r}. Nađi deljenik.`,t,why);
        if(v===2)return q('Ispravi ostatak',`Mila deli ${t} sa ${y}. Dobila je količnik ${x-1} i ostatak ${r+y}. Zašto nije završila deljenje?`,`Količnik ${x}, ostatak ${r}`,why);
        return q('Dopuni do deljivosti',`Koliko najmanje treba dodati broju ${t} da bude deljiv sa ${y}?`,y-r,why+` Dodaj ${y} − ${r} = ${y-r}.`);
      }
      case 311:case 329:case 330:case 331:case 332:case 333:case 334:{
        const k=l===11?(topic==='oblast-3-proizvod-kolicnik'?33:29)+v%2:l;
        const x=k<33?pick(250,520):a*3,y=k<33?pick(90,200):k===34?pick(2,5):pick(2,5)*2,step=k<33?pick(12,48):2;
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
        if(v===1){
          const other=`${newX} ${op} ${y}`;
          return q('Pronađi par',`Koji izraz daje isti rezultat kao ${orig}? ${flip?same:other} ili ${flip?other:same}?`,same,why);
        }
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
      if(v===0&&p===3&&[101,120,301,401,425].includes(id)){
        const parts=[...String(x)].map((digit,i,s)=>digit*10**(s.length-i-1)).filter(Boolean);
        if(parts.length>1)return q('Otkrij i rastavi broj',`Koji je broj između ${fmt(x-1)} i ${fmt(x+1)}? Rastavi ga na zbir ${g===1?'desetica i jedinica':g===3?'stotina, desetica i jedinica':'mesnih vrednosti njegovih cifara'}.`,
          `${fmt(x)} = ${parts.map(fmt).join(' + ')}`,`${fmt(x-1)} + 1 = ${fmt(x)}. Vrednost svake cifre zavisi od njenog mesta u broju.`);
      }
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
      if(v===2&&p===3)return q('Ispravi i nastavi',`Svaki sledeći broj je za ${fmt(step)} veći. Ispravi grešku i dopiši sledeći broj. ${n[0]}, ${n[1]}, ${n[3]}, ${n[3]}, ${n[4]}, ___.`,
        `Treći broj je ${n[2]}, a šesti ${n[5]}.`,`${n[1]} + ${fmt(step)} = ${n[2]}. Zatim ${n[4]} + ${fmt(step)} = ${n[5]}.`);
      if(v===2)return q('Popravi niz',`U nizu se stalno dodaje ${fmt(step)}. Ispravi jedan broj. ${n[0]}, ${n[1]}, ${n[3]}, ${n[3]}, ${n[4]}.`,n[2],why+` Treći broj je ${n[1]} + ${fmt(step)}.`);
      return q('Nastavi unazad',`Svaki put oduzmi isti broj. ${p===3?'Koji je to broj? ':''}Dovrši niz. ${n[5]}, ${n[4]}, ${n[3]}, ___, ___.`,
        (p===3?`Oduzmi ${fmt(step)}. `:'')+n[2]+', '+n[1],`${n[5]} − ${n[4]} = ${fmt(step)}. Zatim ${n[3]} − ${fmt(step)} = ${n[2]} i ${n[2]} − ${fmt(step)} = ${n[1]}.`);
    }
    if(id===338||id===426){
      const unit=g===3?10:1000,n=unit*pick(2,90),half=unit/2;
      const why=`Granica je na pola puta između dve susedne ${g===3?'desetice':'hiljade'}. Od ${fmt(n-half)} do ${fmt(n+half-1)} svi brojevi se zaokružuju na ${fmt(n)}.`;

      if(v===0||v===1)return q('Granice zaokruživanja',`Zaokružujemo brojeve na najbližu ${g===3?'deseticu':'hiljadu'}. Koji je ${v?'najveći':'najmanji'} prirodan broj koji se zaokružuje na ${fmt(n)}?`,fmt(v?n+half-1:n-half),why);
      return q('Zaokruživanje',`Koji se broj zaokružuje na ${fmt(n)} kada zaokružujemo na najbližu ${g===3?'deseticu':'hiljadu'}? ${fmt(n-half-v)} ili ${fmt(n+v)}?`,fmt(n+v),why);
    }
    if([106,107,113,132,207,216,306,408,416].includes(id)){
      if(id===207&&topic==='oblast-2-delovi'){
        const t=4*a;
        return q('Podela',`Podeli ${count(t,'karticu','kartice','kartica')} na dve jednake gomile. Jednu gomilu podeli na još dva jednaka dela. Koliko kartica ima svaki manji deo?`,a,
          `Prvo ${t} : 2 = ${2*a}, a zatim ${2*a} : 2 = ${a}.`);
      }
      if(id===113||topic==='oblast-1-linije'){
        const x=a+c;
        return q('Merenje',[
          `Jedna traka meri ${x} štapića, a druga ${a}. Kolika je razlika?`,
          `Za prvu traku treba ${a} štapića, a za drugu ${count(c,'štapić','štapića','štapića')}. Koliko štapića treba za obe?`,
          `Od trake duge ${x} štapića odseci deo dug ${a} štapića. Koliko ostaje?`,
          `Prva traka je duga ${a} štapića. Druga je za ${count(c,'štapić','štapića','štapića')} duža. Koliko je duga druga traka?`
        ][v],v%2?x:c,v%2?`Saberi dužine. ${a} + ${c} = ${x}.`:`Oduzmi dužine. ${x} − ${a} = ${c}.`);
      }
      if(id===207&&topic==='oblast-2-prelazak'){
        const u=10*a-3, k=pick(4,9), total=u+k;
        if(v===0)return q('Dva koraka',`U autobusu je bilo ${u} putnika. Na prvoj stanici ${k===4?'su ušla još 4':'je ušlo još '+k}, a na drugoj su izašla 2. Koliko je putnika ostalo?`,total-2,`${u} + ${k} = ${total}. Zatim ${total} − 2 = ${total-2}.`);
        return fact(u,k,v===1?'−':'+');
      }
      if(id===107&&topic!=='oblast-1-novac-i-podaci'){
        const x=topic==='oblast-1-racun-do-100'?a*10:topic==='oblast-1-brojanje'?1:8;
        return fact(x,b,v%2?'−':'+');
      }
      if(g<=2&&!(id===207&&topic!=='oblast-2-vreme-novac')){
        const price=10*a;
        const why=`${price} + ${d} = ${price+d} din.`;
        if(!v)return q('Zbir cena',`Olovka košta ${price} dinara, a gumica ${count(d,'dinar','dinara','dinara')}. Koliko koštaju zajedno?`,price+d+' din.',why);
        if(v===1)return q('Skrivena cena',`Olovka i gumica zajedno koštaju ${price+d} din. Gumica košta ${d} din. Koliko košta olovka?`,price+' din.',why);
        if(v===2)return q('Ušteda',`Ana ima ${price} din. Sveska košta ${price+d} din. Koliko joj nedostaje?`,d+' din.',why);
        return q('Kusur',`Za užinu od ${price} dinara daješ ${count(price+d,'dinar','dinara','dinara')}. Koliko dobijaš nazad?`,d+' din.',why);
      }
      const x=g===4?a*100:g===3&&v!==3?a*10:a,t=x*b,extra=pick(1,Math.min(t-1,9));
      if(v===0)return q('Višak podataka',`Sala ima ${rows(b)} sa po ${count(x,'mesto','mesta','mesta')}. Film traje 80 minuta. Publika je zauzela ${count(t-extra,'mesto','mesta','mesta')}. Koliko mesta je slobodno?`,extra,`Trajanje nije potrebno. ${x} · ${b} = ${fmt(t)}. Oduzmi broj zauzetih mesta. ${fmt(t)} − ${fmt(t-extra)} = ${extra}.`);
      if(v===1)return q('Dva koraka',`Imamo ${count(b,'kutiju','kutije','kutija')} sa po ${count(x,'bojicom','bojice','bojica')}. Van kutija imamo još ${extra}. Koliko bojica imamo ukupno?`,fmt(t+extra),`${b} · ${x} + ${extra} = ${fmt(t+extra)}.`);
      if(v===2)return q('Dopuni zalihu',`Želimo da sakupimo ${count(t+extra,'knjigu','knjige','knjiga')}. Imamo ${count(b,'policu','police','polica')} sa po ${books(x)}. Koliko nam još treba?`,extra,`Na policama je ${b} · ${x} = ${fmt(t)}. Do cilja nedostaje ${extra}.`);
      return q('Nepoznat broj grupa',`Imamo ${marbles(t+extra)}. Izdvojimo ${extra}, a ostale pakujemo u kesice od po ${marbles(x)}. Koliko je kesica potrebno?`,b,`Preostaje ${fmt(t)}. Zatim ${fmt(t)} : ${x} = ${b}.`);
    }
    if([208,243,314,414].includes(id)){
      const k=g===2?1:g===3?5:50,x=k*a,y=k*(a+c),z=k*b;
      const info=`Broj glasova po danima je ${x} u petak, ${y} u subotu i ${z} u nedelju. `;
      if(!v)return q('Nedostaje podatak',`Ukupno je bilo ${count(x+y+z,'glas','glasa','glasova')}. U petak ih je bilo ${x}, a u nedelju ${z}. Koliko ih je bilo u subotu?`,y,`${x+y+z} − ${x} − ${z} = ${y}.`);
      if(v===1)return q('Razlika',info+'Za koliko je broj glasova porastao od petka do subote?',y-x,`${y} − ${x} = ${y-x}.`);
      if(v===2)return q('Prag',info+`Kojih dana je prikupljeno više glasova nego u petak?`,z>x?'Subota i nedelja':'Subota',`U subotu je bilo više glasova jer je ${y} > ${x}. Za nedelju važi ${z} ${sign(z,x)} ${x}.`);
      return q('Ukupan broj',info+'Koliko je glasova dato za vikend?',y+z,`Saberi samo subotu i nedelju. ${y} + ${z} = ${y+z}.`);
    }
    if(id===215||id===313||id===206&&topic==='oblast-2-vreme-novac'){
      const h=a+5,m=5*c,n=5*b;
      if(!v)return q('Trajanje',`Početak je u ${h} h ${m} min, kraj u ${h+1} h 5 min. Koliko minuta traje aktivnost?`,`${65-m} min`,`Do punog sata ima ${60-m} min, a zatim još 5 min.`);
      if(v===1)return q('Vreme polaska',`Voz stiže u ${h} h ${m} min. Vožnja traje ${m+10} min. Kada je krenuo?`,`${h-1} h 50 min`,`Vrati se prvo do ${h} h, pa još 10 min.`);
      if(v===2)return q('Kalendar',`Danas je ${a}. april. Koji će datum biti za dve sedmice?`,`${a+14}. april`,`Dve sedmice imaju 14 dana. ${a} + 14 = ${a+14}.`);
      return q('Vreme pauze',`Pauza počinje u ${h} h ${60-n} min i traje ${n+5} min. Kada se završava?`,`${h+1} h 5 min`,`Do punog sata ostaje ${n} min, pa još 5 min.`);
    }
    if([240,307,315,327,328,411,412,421].includes(id)){
      const [big,small,base]=({240:['m','cm',100],315:['km','m',1000],328:['l','ml',1000],411:['dm³','cm³',1000],412:['ha','a',100],421:['m²','dm²',100]})[id]||['kg','g',1000];
      const n=pick(12,base-10),why=`1 ${big} = ${fmt(base)} ${small}. `;
      if(v===0)return compare(n+' '+small,n,'1 '+big,base,why);
      if(v===1)return q('Dopuni meru',`${n} ${small} + ___ ${small} = 1 ${big}.`,base-n+' '+small,why+`Oduzmi ${n} od ${fmt(base)}.`);
      if(v===2)return q('Razlika mera',`Izračunaj razliku. 1 ${big} − ${n} ${small} = ___ ${small}.`,base-n+' '+small,why+`${fmt(base)} − ${n} = ${base-n}.`);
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
      if(v===1)return q('Pronađi grešku',`Luka je zapisao broj ${n} kao ${roman(n+1)}. Ispravi ga.`,roman(n),work);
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
        return v<2?q('Proveri rešenje',`Da li je x = ${ans+(v%2?k:1)} rešenje jednačine ${expr} = ${rhs}? Ako nije, odredi rešenje.`,`Ne. x = ${ans}`,why):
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
      const n=pick(5,topic==='oblast-1-brojanje'&&v===3?9:10),k=pick(1,n-2);
      for(let i=0;i<n;i++){
        const x=i*15;
        if(i===k){line(x,18,x+6,6);line(x+6,6,x+12,18);line(x,18,x+12,18)}
        else box(x,6,12,12);
      }
      if(v===0)return q('Položaj',`Na kom mestu ${flip?'sleva':'zdesna'} je trougao?`,(flip?k+1:n-k)+'. mesto',`U tom smeru prvo prebroji ${count(flip?k:n-k-1,'kvadrat','kvadrata','kvadrata')}. Sledeći je trougao.`);
      if(v===1)return q('Prebroj',`Precrtaj kvadrate levo od trougla. Koliko neprecrtanih kvadrata ostaje?`,n-k-1,`Ostaju samo kvadrati desno od trougla. Njih ima ${n-k-1}.`);
      if(v===2)return q('Otkrij figuru',`Koja je figura na mestu broj ${k+1} sleva? Koliko ima stranica?`,'Trougao, 3 stranice',`Prebroj ${squares(k)} sleva. Sledeća figura ima tri stranice.`);
      return q('Dodaj figuru','Nacrtaj još jedan trougao desno od poslednjeg kvadrata. Koliko je sada trouglova, a koliko kvadrata?',`2 trougla i ${squares(n-1)}`,'Dodat je jedan trougao. Broj kvadrata se nije promenio.');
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
        if(v===0)return q('Pravi uglovi','Koliko pravih uglova možeš da označiš iznad vodoravne duži?',2*(n-1),`Iznad svakog razmaka su po dva prava ugla. Zato ih ima 2 · ${n-1} = ${2*(n-1)}.`);
        if(v===1)return q('Normalne prave','Produži nacrtane duži u prave. Koliko pravih je normalno na vodoravnu pravu?',n,`Svaka uspravna prava seče vodoravnu pod pravim uglom. Ukupno ih je ${n}.`);
        if(v===2)return q('Promeni crtež','Spoji vrhove jednom duži. Koliko malih pravougaonika dobijaš?',n-1,`Razmaka je za jedan manje nego duži. ${n} − 1 = ${n-1}.`);
        return q('Paralelne prave','Koliko preostalih uspravnih duži je paralelno sa krajnjom levom?',n-1,'Izostavi prvu i prebroj ostale.');
      }
      return q('Dopuni crtež',[
        'Spoji vrhove jednom duži. Koliko malih zatvorenih polja dobijaš?',
        'Koliko uspravnih duži dodiruje vodoravnu duž?',
        'Precrtaj krajnju levu i desnu uspravnu duž. Koliko je uspravnih duži ostalo?',
        'Koliko ukupno ima gornjih krajeva uspravnih duži? Obeleži ih tačkama.'
      ][v],[n-1,n,n-2,n][v],`Broj uspravnih duži je ${n}. Broj razmaka je ${n} − 1 = ${n-1}.`);
    }
    if([115,116,214,239,312,326,349].includes(id)){
      const w=pick(3,8),h=pick(2,5);
      if(id===214||id===326){
        for(let i=0;i<=2*w;i++)line(i*10,0,i*10,50,i===w?2:.45);
        for(let j=0;j<=5;j++)line(0,j*10,w*20,j*10,.45);
        const x=pick(1,w-1);
        box((w-x-1)*10,10,10,(h-1)*10);
        return q('Ogledalo',[
          'Preslikaj pravougaonik preko podebljane ose. Koliko je praznih kolona između dva pravougaonika?',
          'Nacrtaj sliku u ogledalu. Koliko polja zauzimaju obe figure zajedno?',
          'Koliko polja ima od desnog ruba figure do ose? Nacrtaj i njenu sliku.',
          'Preslikaj figuru preko ose. Koliko polja je visoka preslikana figura?'
        ][v],[2*x,2*(h-1),x,h-1][v],`Visina je ${boxes(h-1)}. Bliža stranica je ${boxes(x)} od ose. Na drugoj strani ose ponovi isto rastojanje.`);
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
      ][v],[w,h,w+h-1,2*h][v]*factor,`U redu ima ${squares(w)}, a u koloni ${h}.`+(v===2?' Zajednički kvadrat broji jednom.':'')+(tri?' Svaki kvadrat daje dva trougla.':''));
    }
    if([205,308,341,342,343,344,350,406,427,428].includes(id)){
      const x=pick(4,g===2?11:22),y=pick(2,x-1);
      if(id===350&&topic!=='oblast-3-obim'){
        const side=v%2===0?x:y;
        return q('Osobine pravougaonika',`Dve susedne stranice pravougaonika imaju dužine ${x} cm i ${side} cm. Koliko pravih uglova ima ta figura? Da li je to kvadrat?`,
          'Četiri. '+(side===x?'Da.':'Ne.'),'Svaki pravougaonik ima četiri prava ugla. '+(side===x?'Ovde su sve četiri stranice jednake.':'Susedne stranice nisu jednake dužine.'));
      }
      if(l===41||l===42){
        const t=2*x+y;
        if(v===0)return q('Treća stranica',`Obim trougla je ${t} cm. Dve stranice su po ${x} cm. Nađi treću stranicu i odredi vrstu trougla.`,y+' cm, jednakokraki',`${t} − ${x} − ${x} = ${y} cm. Dve stranice su jednake.`);
        if(v===1)return q('Jednake stranice',`Jednakostranični trougao ima obim ${3*x} cm. Kolika je stranica?`,x+' cm',`Sve tri stranice su jednake. ${3*x} : 3 = ${x}.`);
        if(v===2&&l===41)return q('Vrste trouglova',`Trougao ima dve stranice dužine ${x} cm i jedan prav ugao. Odredi vrstu trougla prema uglovima i prema stranicama.`,
          'Pravougli i jednakokraki','Jedan ugao je prav, a dve stranice su jednake.');
        if(v===2)return q('Ispravi opis',`Da li je trougao stranica ${x}, ${x+1} i ${x+2} cm jednakokraki? Odredi obim.`,`Ne. Obim je ${3*x+3} cm.`,'Sve stranice su različite. Saberi njihove dužine.');
        return q('Uporedi obime',`Koji trougao ima veći obim? Prvi ima stranice ${x}, ${x}, ${y} cm, a drugi ${x}, ${x}, ${x} cm.`,'Drugi',`Razlikuje se samo treća stranica. ${x} > ${y}.`);
      }
      const square=l===43||l===27, h=square?x:y,area=g===4, t=area?x*h:2*(x+h);
      const shape=square?'kvadrata':'pravougaonika',what=area?'Površina':'Obim',unit=area?'cm²':'cm';
      const formula=area?`${x} · ${h}`:`${x} + ${h} + ${x} + ${h}`;
      const work=`${formula} = ${t} ${unit}.`;
      if(v===0){
        if(area&&square)return q('Izaberi stranicu',`Površina kvadrata je ${t} cm². Da li je stranica ${x} cm ili ${x+1} cm?`,x+' cm',work);
        const solve=area?`Podeli površinu poznatom dužinom. ${t} : ${x} = ${h} cm.`:
          square?`Obim podeli na četiri jednaka dela. ${t} : 4 = ${x} cm.`:
          `Od obima oduzmi dve poznate dužine. ${t} − ${x} − ${x} = ${2*h} cm. Podeli sa 2 i dobijaš ${h} cm.`;
        return q('Nepoznata stranica',`${what} ${shape} je ${t} ${unit}. ${square?'Kolika je stranica?':`Jedna stranica je duga ${x} cm. Koliko je duga susedna?`}`,h+' cm',solve+' Provera je '+work);
      }
      const intro=square?`Stranica kvadrata je ${x} cm.`:`Pravougaonik ima stranice ${x} i ${h} cm.`;
      if(v===1)return q('Proveri tvrdnju',`${intro} Luka kaže da je ${what.toLowerCase()} ${t-2} ${unit}. Proveri i ispravi.`,t+' '+unit,work);
      if(v===2)return q('Izaberi izraz',`${intro} Kojim izrazom računaš ${area?'površinu':'obim'}? ${flip?formula:x+' + '+h} ili ${flip?x+' + '+h:formula}?`,formula,work);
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
        `Na stolu ima ukupno ${count(n,'telo','tela','tela')}. Jedno je kocka, a ostalo su lopte. Koliko ima lopti?`,
        `U kutiji ima ukupno ${count(n,'telo','tela','tela')}. Dva su lopte, a ostalo su kocke. Koliko ima kocaka?`,
        `Složi u red ${count(n,'kocku','kocke','kocaka')}. Svaku pritisni jednom na papir. Koliko kvadratnih otisaka dobijaš?`,
        `Nina je složila ${count(n,'kocku','kocke','kocaka')} i isto toliko lopti. Koliko tela ima ukupno?`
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
        return q('Pogled na stubove',`Stubovi su tačno jedan iza drugog. U prvom ima ${count(x,'kockica','kockice','kockica')}, a u drugom ${m}. `+[
          'Koliko se kockica vidi odozgo?','Koliko je kockica ukupno?','Koliko je kockica skriveno kada gledaš spreda?','Kolika je razlika u visini stubova, merena kockicama?'
        ][v],[2,x+m,Math.min(x,m),Math.abs(x-m)][v],['Odozgo se vidi vrh svakog stuba.',`Saberi visine. ${x} + ${m} = ${x+m}.`,'Broj skrivenih kockica jednak je visini nižeg stuba ili visini jednog ako su jednaki.','Oduzmi manju visinu od veće.'][v]);
      }
      if(v===0)return q('Proveri rezultat',`${intro} Da li je ${what} ${n+1} ${unit}? Ispravi grešku.`,`Ne. ${n} ${unit}`,work);
      if(v===1)return q('Dva tela',`${intro} Kolika je ukupna ${what} dva takva odvojena tela?`,2*n+' '+unit,work+` Za dva tela rezultat pomnoži sa 2.`);
      if(v===2)return q('Izaberi meru',`${intro} Da li ${what} iznosi ${flip?n:n+2} ${unit} ili ${flip?n+2:n} ${unit}? Prikaži postupak.`,n+' '+unit,work);
      return q('Primena',`${intro} ${surface?'Koliko papira treba za celu mrežu bez preklopa?':'Koliko kockica ivice 1 cm staje u telo bez praznina?'}`,surface?n+' '+unit:n,work);
    }
    throw Error('Missing activity for '+id);
  }
  return {build};
})();
