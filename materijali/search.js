const abc='абвгдђежзијклљмнњопрстћуфхцчџш',latin='a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
function fold(value){
 return value.toLowerCase().replace(/[а-яђјљњћџ]/g,c=>latin[abc.indexOf(c)]||c).replaceAll('đ','dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d) (?=\d{3}\b)/g,'$1').replace(/[^a-z0-9]+/g,' ').trim()
}
const tokens=str=>fold(str).split(' ').filter(w=>w&&!['na','u','i','sa','za','iz','od','do','s','o','po','brojem','lekcija','matematika','jedinica','zadaci','vezba','vezbe','kontrolna','kontrolne','kontrolni','kontrolnu','test','provera','oblast','oblasti'].includes(w));
const stem=w=>w.startsWith('razlom')?'razlomak':w.replace(/^kvadr(at.*|ati)$/,'kvadrat').replace(/^(kvadar|kvadr[aeiu]|kvadrom|kvadrovi.*)$/,'kvadar')
.replace(/^prela(za?k|sk.*|z.*)$/,'prelaz').replace(/^ug(ao|l.*)$/,'ugao').replace(/^merenj.*/,'meren').replace(/^desetic.*/,'desetic').replace(/^brojev(n.*)/,'brojevn').replace(/^broj(evi|eva|evima|em|a|u|e)?$/,'broj').replace(/^ostat.*$/,'ostat').replace(/^mnozil.*/,'mnozilac').replace(/^duzi(n.*)$/,'duzin').replace(/^nejednac.*/,'nejednac').replace(/^jednac.*/,'jednac').replace(/^razlom.*/,'razlom').replace(/^sabir(a[kc]|ka|ci|ke|ku).*/,'sabirak').replace(/^pravougaon.*/,'pravougaon').replace(/^poredjen.*/,'poredjen').replace(/^mnozen.*/,'mnozen').replace(/^deljenj.*/,'deljenj').replace(/^oduzim.*/,'oduzim').replace(/^sabiranj.*/,'sabiranj').replace(/^prelaz.*/,'prelaz').replace(/^promen.*/,'promen').replace(/^resenj.*/,'resenj').replace(/^umanji(lac|oc|la).*/,'umanjilac').replace(/^uporedj.*/,'poredjen').replace(/^sadrz(a|i).*/,'sadrzalac').replace(/^pismen.*/,'pisan').replace(/^trougl.*/,'trougao').replace(/^krug.*/,'krug').replace(/^deljiv.*/,'deljiv').replace(/^delio.*/,'delilac').replace(/(ovima|ama|ima|om|og|ih|a|e|u|i)$/,'');
function score(r,words,phrase=''){
 if(phrase && phrase===r.title)return 500;
 if(phrase && /(?:sa|s) ostat/.test(phrase) && r.title.includes('bez ostat'))return -1;
 if(/\bs(?:a)? prela(?:z|sk)/.test(phrase) && /bez prela(?:z|sk)/.test(r.title+' '+fold(r.lat[1])))return -1;
 if(/bez prela(?:z|sk)/.test(phrase) && /sa prela(?:z|sk)/.test(r.title))return -1;

 let points=0;
 for(const w of words){
   let i=r.words.findIndex(list=>list.includes(w));
   if(i<0 && !/\d/.test(w) && w.length>=3 && !['kvadar','kvadrat','umanjilac','umanjenik'].includes(w))
      i=r.words.findIndex(list=>list.some(v=>v.startsWith(w)));
   if(i<0)return -1;
   points+=[10,5,1][i]
 }
 return points+(phrase&&(' '+r.title+' ').includes(' '+phrase+' ')?20:0);
}
