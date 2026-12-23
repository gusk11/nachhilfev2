# Erzeugt lernwelt/struktur.html aus lernwelt/STRUKTUR.md. Aufruf aus der Repo-Wurzel.
import re,html
B={'ma5-1b':'ma5-1','ma5-2':'ma5-1b','ma5-2b':'ma5-2','ma5-4':'ma5-1','ma5-4b':'ma5-4','ma5-5':'ma5-2b ma5-4b',
'ma6-1':'ma5-2b','ma6-1b':'ma6-1','ma6-2':'ma6-1','ma6-2b':'ma6-2 ma6-1b','ma6-3':'ma5-3','ma6-3b':'ma6-3 ma5-4','ma6-4':'ma6-3b ma5-4b','ma6-5':'ma6-1 ma6-2',
'ma7-1':'ma6-3','ma7-2':'ma6-1b','ma10-1':'ma9-1 ma8-3','ma10-1b':'ma9-3 ma9-1b','ma10-2':'ma8-2 ma9-4','ma10-3':'ma9-3 ma10-1b','ma10-4':'ma10-1','ma10-4b':'ma10-4 ma10-1b','ma10-5':'ma10-1',
'ch10-1':'ch9-4','ch10-2':'ch10-1','ch10-2b':'ch10-2','ch10-3':'ch9-1','ch10-3b':'ch10-3 ch9-2','ch10-4':'ch10-1 ch9-3','ma7-2b':'ma7-2 ma6-2b','ma7-3':'ma7-2b ma6-4','ma8-1':'ma7-2b','ma8-2':'ma7-2','ma8-3':'ma8-1','ma8-4':'ma7-1 ma7-3','ma9-1':'ma8-1','ma9-1b':'ma9-1 ma8-3','ma9-2':'ma7-3','ma9-3':'ma8-4 ma9-1','ma9-4':'ma8-2',
'ch7-2':'ch7-1','ch7-3':'ch7-2','ch8-1':'ch7-3','ch8-2':'ch8-1','ch8-3':'ch8-2','ch8-4':'ch8-3','ch8-5':'ch8-4','ch9-1':'ch8-5','ch9-2':'ch9-1','ch9-3':'ch9-2','ch9-4':'ch9-3',
'm1':'mg3','m1b':'m1','m2':'mg2','m3':'m2','m4':'m3','m5':'mg1','m6':'m1','m7':'m5 m6','m8':'m5','m9':'m4 m6 m1b',
'c1':'cg1','c2':'c1','c3':'c2 c4','c4':'cg2','c5':'ch9-1 c4','c6':'c1 cg2','c7':'c2','c8':'c2','c9':'c8','c9b':'c8','c10':'c3 c4 c5 c7 c8'}
P=[];g=''
for l in open('lernwelt/STRUKTUR.md'):
    l=l.rstrip()
    if l.startswith('## '):g=l[3:]
    elif l.startswith('### '):
        i,t=l[4:].split(' · ',1);P.append(dict(id=i,t=t,g=g,n='',s=[]))
    elif P and l.startswith('*') and not l.startswith('**') and not P[-1]['s']:P[-1]['n']=l.strip('*')
    elif P and (m:=re.match(r'\d+\. (.*?)(?: \(([^()]*(?:LK|neu|freiwillig)[^()]*)\))?$',l)) and not g.startswith(('Beim',)):
        P[-1]['s'].append((m[1],(m[2] or '').split(', ') if m[2] else []))
assert len(P)==82 and sum(len(p['s']) for p in P)==517
T={p['id']:p['t'] for p in P};e=html.escape
for k,v in B.items():assert k in T and all(x in T for x in v.split()),k
def karte(p):
    pu=''.join(f'<i class="{"w" if "freiwillig" in f else "l" if "LK" in f else ""}"></i>' for _,f in p['s'])
    li=''.join(f'<li class="{"lk" if "LK" in f else ""}"><span>{e(s)}</span>'+''.join(f'<b class="{x.lower()}">{x}</b>' for x in f)+'</li>' for s,f in p['s'])
    b=' und '.join(f'<a href="#{x}">{e(T[x])}</a>' for x in B.get(p['id'],'').split())
    k=not all('LK' in f for _,f in p['s'])
    return f'''<details id="{p['id']}" class="{'' if k else 'nurlk'}"><summary><small>{p['id']}</small><strong>{e(p['t'])}</strong><span class="z">{len(p['s'])} Stationen</span><span class="p">{pu}</span></summary>{f'<p>Baut auf: {b}</p>' if b else ''}{f'<p class="n">{e(p["n"][0].upper()+p["n"][1:])}</p>' if p['n'] else ''}<ol>{li}</ol></details>'''
out=''
for st in ['Klasse 5','Klasse 6','Klasse 7','Klasse 8','Klasse 9','Klasse 10','Grundlagen fürs Abi','Klasse 11/12']:
    sp=''
    for f,F in (('mathe','Mathe'),('chemie','Chemie')):
        k=''.join(karte(p) for p in P if (p['g']==f'{st} {F}' or (p['g']==st and p['id'].startswith('mg' if f=='mathe' else 'cg'))))
        sp+=f'<div class="sp {f}"><h3>{F}</h3>{k or '<p class="hin">Chemie beginnt in Klasse 7.</p>'}</div>'
    out+=f'<section><h2>{st}</h2><div class="zw">{sp}</div></section>'
open('lernwelt/struktur.html','w').write('''<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aufbau der Lernpfade</title><style>
*{box-sizing:border-box}body{margin:0;background:#fafaf7;color:#17181a;font:16px/1.45 system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:24px 16px 80px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:21px;margin:36px 0 8px}h3{font-size:15px;margin:0 0 8px;color:var(--f)}.hin{color:#66665f;margin:0 0 12px}
.leiste{position:sticky;top:0;z-index:1;background:#fafaf7;padding:10px 0;display:flex;flex-wrap:wrap;gap:8px}button{font:inherit;font-size:15px;min-height:44px;padding:0 14px;border:1px solid #d9d8d1;border-radius:10px;background:#fff;cursor:pointer}button[aria-pressed=true]{background:#17181a;color:#fff;border-color:#17181a}
.zw{display:grid;grid-template-columns:1fr 1fr;gap:20px}.mathe{--f:#2f6f84}.chemie{--f:#a3541c}.nurM .chemie,.nurC .mathe{display:none}.nurM .zw,.nurC .zw{grid-template-columns:1fr}
details{background:#fff;border:1px solid #e2e1da;border-radius:12px;margin-bottom:8px;scroll-margin-top:76px}
summary{padding:12px 14px;cursor:pointer;display:grid;grid-template-columns:1fr auto;gap:2px 10px;list-style:none}summary::-webkit-details-marker{display:none}small{grid-column:1/-1;color:#66665f}.z{color:#66665f;font-size:14px;white-space:nowrap;align-self:center}
.p{grid-column:1/-1;display:flex;gap:4px;margin-top:6px}.p i{flex:1;max-width:34px;height:7px;border-radius:4px;background:var(--f)}.p .l{background:#fff;border:2px solid var(--f)}.p .w{background:#fff;border:2px dotted #99988f}
details p{margin:0 14px 6px;font-size:14px}.n{color:#66665f}a{color:var(--f)}ol{margin:8px 14px 14px;padding:0 0 0 26px}li{padding:4px 0}li::marker{color:var(--f);font-weight:600}
b{font-size:12px;margin-left:6px;padding:1px 7px;border-radius:9px;border:1px solid #d9d8d1;font-weight:600}.neu{background:#e4f2e2;border-color:#e4f2e2;color:#2c5f28}.gk .lk,.gk .nurlk,.gk .p .l,.gk .p .w,.gk .z{display:none}
@media(max-width:680px){details{scroll-margin-top:124px}.zw{grid-template-columns:1fr}}</style></head><body><main id="m"><h1>So sind die Lernpfade aufgebaut</h1><p class="hin">82 Pfade, 517 Stationen. Tippe auf einen Pfad, dann siehst du seine Stationen in der Reihenfolge. Ausgefüllte Striche sind für alle, leere Striche nur für den LK, gepunktete sind freiwillig.</p>
<div class="leiste"><button data-f="" aria-pressed="true">Beide Fächer</button><button data-f="nurM" aria-pressed="false">Mathe</button><button data-f="nurC" aria-pressed="false">Chemie</button><button id="gk" aria-pressed="false">Ohne LK</button><button id="auf" aria-pressed="false">Alle öffnen</button></div>'''+out+'''</main><script>
const m=document.getElementById('m'),f=[...document.querySelectorAll('[data-f]')],D=[...document.querySelectorAll('details')];
const fach=x=>{m.classList.remove('nurM','nurC');if(x)m.classList.add(x);f.forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===x))};
f.forEach(b=>b.onclick=()=>fach(b.dataset.f));
gk.onclick=()=>gk.setAttribute('aria-pressed',m.classList.toggle('gk'));
auf.onclick=()=>{const a=auf.getAttribute('aria-pressed')!=='true';D.forEach(d=>d.open=a);auf.setAttribute('aria-pressed',a);auf.textContent=a?'Alle schließen':'Alle öffnen'};
document.querySelectorAll('details a').forEach(a=>a.onclick=()=>{document.querySelector(a.getAttribute('href')).open=true});
</script></body></html>''')
