// Use the last two digits to distinguish e.g. 11, 21, 22 and 111.
// For verbs that agree with a feminine subject, use the same index.
globalThis.SerbianMath=(()=>{
  const form=(n,one,few,many)=>{
    const last=n%10;
    if(n%100>=11&&n%100<=14)return many;
    return last===1?one:last>=2&&last<=4?few:many;
  };
  const count=(n,...forms)=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' '+form(n,...forms);
  const boxes=n=>count(n,'polje','polja','polja');
  const rows=n=>count(n,'red','reda','redova');
  const points=n=>count(n,'poen','poena','poena');
  const books=n=>count(n,'knjiga','knjige','knjiga');
  const marbles=n=>count(n,'kliker','klikera','klikera');
  const pictures=n=>count(n,'sličica','sličice','sličica');
  const squares=n=>count(n,'kvadrat','kvadrata','kvadrata');
  const steps=n=>count(n,'korak','koraka','koraka');
  return {form,count,boxes,rows,points,books,marbles,pictures,squares,steps};
})();
