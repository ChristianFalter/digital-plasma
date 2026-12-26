#!/usr/bin/env python3
"""Ставить squircle у вихідні сторінки карт із психології: python3 -I squircle-map.py <index.html> ...
Міняє лише border-radius у названих правилах; хедер у карті замінити окремо на новий вміст header.js, бо змінні --squircle… дає він.
Уже змінену сторінку пропускає. Не знайшов правило або знайшов двічі: зупиняється й нічого не пише."""
import re,sys
CARD,ROW='--squircle','--squircle-row'
MAP={'#head .ex':('24px',CARD),'.n':('18px',ROW),'#peek':('24px',ROW),'#res':('24px',CARD),'#res button':('18px',ROW),
     '.sheet':('24px 24px 0 0',CARD),'.st':('20px',ROW),'.sheet .ex':('20px',CARD)}
EVO={**MAP,'.n.p.big':('22px',ROW),'.lab.era':('16px',ROW),'.ap':('18px',CARD)}   # «Еволюція психотерапії»
if len(sys.argv)<2: sys.exit(__doc__)
done={}
for p in sys.argv[1:]:
    s=open(p,encoding='utf8').read()
    if 'corner-shape:var(--squircle' in s: print('Уже є:',p); continue
    for sel,(v,name) in (EVO if '.lab.era{' in s else MAP).items():
        new='border-radius:'+' '.join(x if x=='0' else f'calc({x}*var({name}-grow,1))' for x in v.split())+f';corner-shape:var({name},round)'
        s,n=re.subn(r'(?m)((?:^|\}|\*/ ?)'+re.escape(sel)+r'\{[^{}]*?)border-radius:'+re.escape(v)+r'(?=[;}])',lambda m:m[1]+new,s)
        if n!=1: sys.exit(f'{p}: «{sel}» з радіусом {v}: знайдено {n}, а має бути 1')
    done[p]=s
for p,s in done.items(): open(p,'w',encoding='utf8').write(s); print('Готово:',p)
