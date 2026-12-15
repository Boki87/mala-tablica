// A single A4 layout drives both searchable PDFs and the browser print preview.
globalThis.Sheet = (() => {
  const E = Curriculum;
  if(globalThis.FontFace) {
    for(const [name,weight] of [['Regular','400'],['Bold','700']]) {
      const data=Uint8Array.from(atob(printFonts[name]),c=>c.charCodeAt(0));
      document.fonts.add(new FontFace('SheetNoto',data,{weight}));
    }
  }
  const ink='#183b37', teal='#09695b', gray='#405854', line='#9eb4ad';
  function plan(s,view,group) {
    const groups=group===-1 ? Array.from({length:s.groups},(_,i)=>i) : [group];
    const n=s.rows.length;
    const diagrams=s.rows.some(r=>E.task(r,0).fig?.length);
    const capacity=view===2 ? 12 : view===1 ? 5 : s.space||diagrams ? 3 : n===5||n===10 ? 5 : 4;
    const perPage=Math.ceil(n/Math.ceil(n/capacity));
    return {groups,perPage,pages:Math.ceil(s.rows.length/perPage)};
  }
  function render(s,view,group,print) {
    const {groups,perPage,pages}=plan(s,view,group);
    const tr = str => s.cyr ? TablicaText.toCyrillic(str) : str;
    const title = tr([E.kinds[s.kind],'Rešenja sa postupcima','Ključ za pregledanje'][view]);
    const pdf = new jspdf.jsPDF({unit:'pt',format:'a4',compress:true,putOnlyUsedFonts:true});
    const paper = document.querySelector('#paper');
    paper.replaceChildren();
    for(const [name,style] of [['Regular','normal'],['Bold','bold']]) {
      pdf.addFileToVFS(name+'.ttf',printFonts[name]);
      pdf.addFont(name+'.ttf','NotoSans',style);
    }
    pdf.setProperties({title,author:'Mala tablica'});
    let svg;
    const element=(name,attrs)=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg',name);
      for(const [attr,value] of Object.entries(attrs)) node.setAttribute(attr,value);
      return node;
    };
    function draw(text,x,y,size,bold=false,color=ink,width=510) {
      pdf.setFont('NotoSans',bold?'bold':'normal').setFontSize(size).setTextColor(color);
      const lines=pdf.splitTextToSize(E.typeset(text),width);
      for(const value of lines) {
        if(print) {
          const node=element('text',{x,y,'font-family':'SheetNoto, Noto Sans, sans-serif','font-size':size,
            'font-weight':bold?700:400,fill:color});
          node.textContent=value;
          svg.append(node);
        } else pdf.text(value,x,y);
        y+=size*1.4;
      }
      return y;
    }
    function rule(y,x=42,end=553,color=line) {
      if(print) svg.append(element('line',{x1:x,y1:y,x2:end,y2:y,stroke:color,'stroke-width':0.65}));
      else pdf.setDrawColor(color).setLineWidth(0.65).line(x,y,end,y);
    }
    for(const g of groups) {
      const rows=s.rows.map(row=>E.task(row,g));
      const total=rows.reduce((n,row)=>n+row.points,0);
      const letter='ABCD'[g];
      for(let p=0;p<pages;p++) {
        if(print) {
          svg=element('svg',{viewBox:'0 0 595.28 841.89'});
          paper.append(svg);
        } else if(p||g!==groups[0]) pdf.addPage();
        const heading=tr('Mala tablica   /   '+s.grade+'. razred   /   '+E.title(s));
        draw(heading,42,44,heading.length>65?9:10.5,true,teal,435);
        draw(tr('Grupa ')+letter,489,44,12,true,teal);
        draw(title,42,78,21,true);
        if(s.score) draw(tr('Bodovi ')+(view?'':'____ / ')+total,444,77,11,true);
        if(!view) {
          draw(tr('Ime i prezime'),42,112,11,false,gray);
          rule(114,127,370);
          draw(tr('Datum'),393,112,11,false,gray);
          rule(114,438,553);
        } else {
          draw(tr(view===1?'Postupak može biti drugačiji ako je matematički ispravan.':'Odgovori su poređani kao na listu za učenike.'),42,112,11,false,gray);
        }
        rule(131,42,553,teal);
        const height=Math.floor(642/(view===2 ? 12 : perPage));
        rows.slice(p*perPage,(p+1)*perPage).forEach((row,i)=>{
          const top=131+i*height, n=p*perPage+i+1;
          draw(n+'.',42,top+23,13,true,teal);
          if(s.score) draw((view?'':'__ / ')+row.points,view?537:519,top+23,11,true,gray);
          if(view===2) {
            draw(tr(row.answer),72,top+23,12,true,ink,450);
          } else if(view===1) {
            const y=draw(tr(row.answer),72,top+23,13,true,ink,448);
            const end=draw(tr(row.why),72,y+5,11.5,false,gray,463);
            if(end>top+height+3) throw Error('solution overflow');
          } else {
            let y=draw(tr(row.prompt),72,top+23,12.5,false,ink,434);
            if(row.fig?.length) {
              const scale=Math.min(1.65,(top+height-43-y)/53);
              for(const coords of row.fig) {
                const [x1,y1,x2,y2,w]=coords.map(v=>v*scale);
                const x=77;
                if(print) svg.append(element('line',{x1:x+x1,y1:y+y1,x2:x+x2,y2:y+y2,stroke:ink,'stroke-width':w}));
                else pdf.setDrawColor(ink).setLineWidth(w).line(x+x1,y+y1,x+x2,y+y2);
              }
              y+=53*scale;
            }
            if(y>top+height-20) throw Error('prompt overflow');
            for(let mark=top+height-19;mark>y+2;mark-=24) rule(mark,72,553);
          }
          if(view) rule(top+height);
        });
        rule(786,42,553,teal);
        draw('tablica.rs',42,807,10,true,teal);
        draw(E.sheetId(s),262,807,10,false,gray);
        draw(tr('Grupa ')+letter+'     ·     '+(p+1)+' / '+pages,457,807,10,false,gray);
      }
    }
    if(print) return;
    const filename=E.sheetId(s)+'-'+s.grade+'-razred-'+['zadaci','postupci','kljuc'][view]+'-'+
      groups.map(g=>'ABCD'[g]).join('')+'-'+(s.cyr?'cir':'lat')+'.pdf';
    pdf.save(filename);
  }
  return {render,plan};
})();
