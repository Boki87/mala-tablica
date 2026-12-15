// V4 is the reviewed edition. An archived row keeps its original wording and math,
 // including when a teacher locks it and changes the rest of the worksheet.
globalThis.Curriculum = ((v1,bank,book)=>{
  const rnd=()=>crypto.getRandomValues(new Uint32Array(1))[0];
  const topics=g=>book.topics.filter(t=>t.grade===g);
  const lessonName=(g,l)=>book.names[g+'-'+l];
  const inequalities=r=>r.grade===3&&[5,35,36].includes(r.lesson);
  function title(s) {
    if(s.units.length===1) return lessonName(s.grade,s.units[0]);
    return book.topics.find(t=>t.id===s.topic)?.name||'Kombinovana vežba';
  }
  function task(row,g){
    if(row.original){
      if(row.variant)return Originals.activity(row,g);
      return inequalities(row)?Originals.inequality(row,g):Originals.basic(row,g);
    }
    if(row.variant)return Variations.build(row,g);
    return inequalities(row)?v1.task(row,g):bank.build(row,g);
  }
  const taskName=row=>inequalities(row)?v1.names[row.type]:lessonName(row.grade,row.lesson);
  // Interleave the four V2 modes with four V3 activities per lesson.
  const slotOf=r=>r.variant?2*r.variant-1:2*(r.type%4);
  function selectSlot(s,lesson,start){
    const counts=Array(8).fill(0);
    for(const r of s.rows)if(r?.lesson===lesson)counts[slotOf(r)]++;
    for(let k=0;k<8;k++){
      const candidate=(start+k)%8;
      if(counts[candidate]===Math.min(...counts))return candidate;
    }
  }
  function choose(s,index) {
    const counts=new Map(s.units.map(l=>[l,0]));
    for(const row of s.rows) if(row) counts.set(row.lesson,counts.get(row.lesson)+1);
    const min=Math.min(...counts.values());
    return s.units.find(l=>counts.get(l)===min);
  }
  function nextRow(s,i,mode='fresh') {
    const old=s.rows[i],fresh=mode==='fresh';
    const lesson=fresh?choose(s,i):old.lesson;
    const order=s.rows.length===5?[0,1,4,5,8]:[0,1,4,5,6,7,8,10,2,3,9,11];
    let type=fresh?(s.level?(s.level-1)*4+i%4:order[i]):old.type;
    if(mode==='type')type=type-type%4+(type+1)%4;
    let op=0;
    if(s.grade===3) {
      if(lesson===35)op=1;
      if(lesson===36)op=2+s.rows.filter(r=>r?.lesson===36).length%2;
      if(lesson===5&&s.units.length===1)op=i%4;
    }
    if(!fresh) op=old.op;
    const classic=inequalities({grade:s.grade,lesson});
    const offset=(s.units.indexOf(lesson)*3+1)%8;
    let slot=fresh?selectSlot(s,lesson,offset):slotOf(old)+(mode==='type'?1:0);
    slot%=8;
    const groups=[0,1,2,3];
    const key=t=>t.prompt+JSON.stringify(t.fig||[]);
    const used=groups.map(g=>new Set(s.rows.filter(Boolean).map(r=>key(task(r,g)))));
    for(let k=0;k<160;k++){
      if(k && k%20===0 && mode!=='numbers'){
        slot=(slot+1)%8;
        if(classic) type=type-type%4+(type+1)%4;
      }
      if(!classic)type=type-type%4+Math.floor(slot/2);
      const row={grade:s.grade,topic:s.topic,lesson,type,op,seed:rnd(),locked:false};
      if(!classic && slot%2)row.variant=(slot+1)/2;
      const keys=groups.map(g=>key(task(row,g)));
      if(keys.every((k,g)=>!used[g].has(k))&&new Set(keys).size===4)return row;
    }
    // Tiny domains (e.g. counting to ten) may have no unused value of this kind.
    if(mode==='numbers')return nextRow(s,i,'type');
    throw Error('Nema još različitih zadataka ove vrste.');
  }
  function generate(settings,n,previous=[],rotate=false){
    const s={...v1.defaults,...settings,rows:Array.from({length:n},(_,i)=>previous[i]?.locked?previous[i]:null)};
    s.rows.forEach((row,i)=>{
      if(row)return;
      if(rotate&&previous[i]) {
        s.rows[i]=previous[i];
        s.rows[i]=nextRow(s,i,'type');
      } else s.rows[i]=nextRow(s,i);
    });
    return s;
  }
  function initial(id,cyr=true,preferred) {
    const [grade,unit]=String(id).split('-').map(Number);
    const isUnit=!!lessonName(grade,unit);
    const preferredArea=isUnit && topics(grade).find(t=>t.id===preferred && t.pages.includes(unit));
    const area=preferredArea||book.topics.find(t=>isUnit?t.grade===grade&&t.pages.includes(unit):t.id===id)||topics(3)[0];
    const units=isUnit?[unit]:area.pages;
    return generate({grade:area.grade,topic:area.id,units,cyr},Math.max(8,units.length));
  }
  function checksum(bytes){
    return bytes.reduce((sum,v)=>(sum*31+v)&65535,1);
  }
  function encode(s){
    const bytes=[s.grade,s.kind,s.level,s.groups,Number(s.score),s.space,Number(s.cyr),s.units.length,...s.units,s.topic.length];
    for(const c of s.topic)bytes.push(c.charCodeAt(0));
    // Bit 7 denotes a new activity. Its index reuses bits 4–5, otherwise used by inequalities.
    const version=s.rows.some(r=>!r.original)?4:s.rows.some(r=>r.variant)?3:2;
    for(const {lesson,type,op,locked,seed,variant,original} of s.rows){
      const flags=variant?128+16*(variant-1):16*op;
      bytes.push(lesson+(version===4&&original?128:0),type+flags+64*Number(locked),seed>>>24,seed>>>16&255,seed>>>8&255,seed&255);
    }
    const sum=checksum(bytes);
    return 'MT'+s.grade+'-'+version+'-'+btoa(String.fromCharCode(...bytes,sum>>>8,sum&255)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function decode(code){
    if(code.startsWith('MT3-1-')){
      const s=v1.decode(code),topic='oblast-3-nejednacine';
      return {...s,grade:3,topic,units:[5,35,36].filter((_,i)=>s.units&(1<<i)),
        rows:s.rows.map(r=>({...r,original:true,grade:3,topic,lesson:[5,35,36,36][r.op]}))};
    }
    const fail=()=>{throw Error('Neispravna oznaka vežbe.')};
    if(!/^MT[1-4]-[234]-[\w-]{20,240}$/.test(code))fail();
    const bytes=Array.from(atob(code.slice(6).replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0));
    const sum=bytes.pop()+256*bytes.pop();
    if(sum!==checksum(bytes))fail();
    const [grade,kind,level,groups,score,space,cyr,n]=bytes.splice(0,8);
    const units=bytes.splice(0,n), topic=String.fromCharCode(...bytes.splice(1,bytes[0]));
    bytes.shift();
    const area=topics(grade).find(t=>t.id===topic);
    if(grade!==Number(code[2])||kind>4||level>3||!groups||groups>4||score>1||space>1||cyr>1||
      !n||n>12||new Set(units).size!==n||(!area&&topic!=='mix')||
      units.some(l=>!lessonName(grade,l)||(area&&!area.pages.includes(l)))||
      !bytes.length||bytes.length%6||bytes.length>72)fail();
    const rows=[];
    while(bytes.length){
      const [token,flags,a,b,c,d]=bytes.splice(0,6);
      const lesson=token&127;
      const type=flags&15,op=(flags>>4)&3,locked=!!(flags&64),seed=((a*256+b)*256+c)*256+d;
      const row={grade,topic,lesson,type,op,locked,seed};
      if(code[4]!=='4'||token&128)row.original=true;
      if(flags&128){
        if(code[4]==='2'||inequalities(row)||op!==type%4) fail();
        row.variant=op+1;
        row.op=0;
      }
      if(type>11||!units.includes(lesson)||(!inequalities(row)&&row.op))fail();
      rows.push(row);
    }
    const s={grade,topic,units,kind,level,groups,score:!!score,space,cyr:!!cyr,rows};
    if(encode(s)!==code)fail();
    return s;
  }
  function sheetId(s) {
    const rows=s.rows.map(r=>({...r,op:100*r.lesson+r.op+10*(r.variant||0)+(r.original?0:10000)}));
    return v1.sheetId({rows}).replace('MT3','MT'+s.grade);
  }
  function update(s){
    const rows=s.rows.map(({original,...r})=>r);
    const sheet={...s,rows};
    for(let i=0;i<rows.length;i++){
      if(!s.rows[i].original)continue;
      // An old recipe can coincide with another question after range corrections.
      for(let g=0;g<4;g++){
        const t=task(rows[i],g);
        if(rows.some((r,j)=>j!==i&&task(r,g).prompt===t.prompt&&JSON.stringify(task(r,g).fig)===JSON.stringify(t.fig))){
          rows[i]=nextRow(sheet,i,'numbers');rows[i].locked=s.rows[i].locked;break;
        }
      }
    }
    return sheet;
  }
  return {...v1,update,topics,lessonName,taskName,title,initial,task,generate,nextRow,encode,decode,sheetId};
})(Exercises,Lessons,SchoolBook);
