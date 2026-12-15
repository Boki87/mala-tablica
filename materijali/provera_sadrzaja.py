"""Provera statičnih knjižica pre štampe. Pokrenuti iz korena projekta."""
import ast
import re
from collections import Counter
from fractions import Fraction
from operator import add, sub, mul, truediv
from zbirka import data, convert
from oblasti import topics

operators={ast.Add:add,ast.Sub:sub,ast.Mult:mul,ast.Div:truediv}
def calculate(text):
    """Izrazi sa celim brojevima, decimalama i razlomcima, bez zaokruživanja."""
    expression=text.translate(str.maketrans('−·:,','-*/.'))
    expression=re.sub(r'(?<=\d) (?=\d{3}\b)','',expression)
    def value(n):
        if isinstance(n,ast.Constant):
            return Fraction(ast.get_source_segment(expression,n))
        if isinstance(n,ast.BinOp):
            return operators[type(n.op)](value(n.left),value(n.right))
        raise ValueError(expression)
    return value(ast.parse(expression.strip(),mode='eval').body)

number=r'(?:\d{1,3}(?: \d{3})+|\d+)(?:,\d+)?'
expr=r'(?:\(*'+number+r'\)*(?:\s*[+−·:/]\s*\(*'+number+r'\)*)*)'
equations=re.compile(r'(?<![\w/])('+expr+r'(?: = '+expr+r')+)(?![\w/])')
simple=re.compile(r'^(?:Izračunaj(?: i proveri)?|Računaj sleva nadesno|Saberi|Oduzmi)[. ]+('+expr+r')(?:\.|$)')
ineq=re.compile(r'(\d+|x) ([+−·:]) (\d+|x) ([<>]) (\d+)')
figures={'dots7','points','shapes','grid','vote','books','angles','net','table','compare','strip6','six','quarters','dotgrid'}
stats=Counter()
def check_text(g,tag,text):
    assert not re.search(r'~|undefined|\bNone\b|\bNaN\b|\?\.|unutrašnjih ivice|dve jedinica|4 grupa po|432 kockica',text),(tag,text)
    limit=[0,100,100,1000,None][g]
    if limit:
        for v in re.findall(number,text):
            assert Fraction(v.replace(' ','').replace(',','.'))<=limit,(tag,v,text)
def check_math(tag,text):
    for match in equations.finditer(text):
        compact=match[0].strip()
        # Porede se samo potpune računske jednakosti, bez jedinica i promenljivih.
        before=text[:match.start()].rstrip()
        after=text[match.end():].lstrip()
        if before.endswith(('+','−','·',':','/','=')) or after.startswith(('+','−','·',':','/','=')):continue
        parts=compact.split(' = ')
        if any(s.count('(')!=s.count(')') for s in parts):continue
        values=list(map(calculate,parts))
        assert len(set(values))==1,(tag,compact,text)
        stats['jednakosti']+=1
def question(g,tag,t):
    q,a,w=(t[k] for k in ('question','answer','why'))
    for text in (q,a,w):check_text(g,tag,text)
    for text in (a,w):check_math(tag,text)
    if match:=simple.match(q):
        ans=re.match(number,a.split(' = ')[-1])
        if ans and '/' not in a and not q[match.end():].strip():
            assert calculate(match[1])==calculate(ans[0]),(tag,q,a)
            stats['računi']+=1
    if (m:=ineq.search(q)) and (domain:=re.search(r'\{([\d, ]+)\}',q)) and 'x' in m[0]:
        allowed=list(map(int,re.findall(r'\d+',domain[1])))
        correct=[]
        for x in allowed:
            if m[2]==':' and m[3]=='x' and x==0:continue
            n=calculate(' '.join(m.groups()[:3]).replace('x',str(x)))
            if (n<int(m[5]) if m[4]=='<' else n>int(m[5])):correct.append(x)
        if 'najveći' in q:correct=[max(correct)]
        if 'najmanji' in q:correct=[min(correct)]
        assert sorted(map(int,re.findall(r'\d+',a)))==correct,(tag,q,a,correct)
        stats['nejednačine']+=1
    # Proveriti zamenu nepoznate na obe strane, nezavisno od odštampane provere.
    if m:=re.fullmatch(r'Da li je (\d+) rešenje\? Ako nije, pronađi tačan broj\. +(.+) = (\d+)',q):
        proposed,expression,target=m.groups()
        result=re.fullmatch(r'Nije\. (\d+)',a)[1]
        def substitute(n):
            return calculate(expression.replace('□',n).replace('x',n))
        assert substitute(result)==int(target) and substitute(proposed)!=int(target),(q,a)
        if g==2:assert substitute(proposed).denominator==1,(q,a)
        stats['provera zamene']+=1
    for n,d,denom in re.findall(r'(\d+)/(\d+) = □/(\d+)',q):
        multiple=Fraction(int(n)*int(denom),int(d))
        assert multiple.denominator==1 and f'{n}/{d} = {multiple}/{denom}' in a,(tag,q,a)
        stats['dopune razlomaka']+=1
    if fig:=t.get('figure'):
        assert fig in figures or re.fullmatch(r'axis-\d+-\d+|strip-\d+|(?:move|mirror|towers|area|box|clock)[12]',fig),(tag,fig)
        stats['crteži']+=1
    stats['zadaci']+=1
def run():
    assert convert('I za 1, V za 5 i M za 1 000. I nula. Duž AB, 5 cm, 2 m².')=='I за 1, V за 5 и M за 1 000. И нула. Дуж AB, 5 cm, 2 m².'
    stats.clear()
    docs=[data(g) for g in range(1,5)]
    for g,d in enumerate(docs,1):
        for u in d['sheets']:
            for f in ('title','goal','tip','rule','example','worked','grading'):check_text(g,u['id'],u[f])
            check_math(u['id'],u['worked'])
            for group in ('tasks','test'):
                items=u[group]
                stems={t['question'].split(' Zašto ')[0] for t in items}
                assert len(stems)==len(items),(u['id'],group,stems)
                for t in items:question(g,t['id'],t)
            stats['lekcije']+=1
    for e in topics():
        for i,t in enumerate(e['tasks'],1):question(e['grade'],e['id']+'-'+str(i),t)
        stats['oblasti']+=1
    assert (stats['lekcije'],stats['oblasti'],stats['zadaci'])==(172,45,1736)
    print(dict(stats))
if __name__=='__main__':run()
