#!/usr/bin/env python3
"""Kennzahlen je Fall aus der Git-Historie (Whitepaper 2026).

Aufruf: python3 -I whitepaper-2026/daten/git_kennzahlen.py <repo> [<rev>] > git_kennzahlen.json
Aufwand: Commits mit Abstand <= 60 min bilden eine Sitzung; Dauer = erster bis
letzter Commit + 20 min Vorlauf. Squash-Merges verdichten Sitzungen, die
Schaetzung ist dort eine Untergrenze.
"""
import subprocess, re, sys, json, datetime as dt
from collections import defaultdict
repo=sys.argv[1]
REV=sys.argv[2] if len(sys.argv)>2 else 'decf4a52'  # Stand 19.12.2026 (origin/main)
out=subprocess.run(['git','-C',repo,'log',REV,'--no-merges','--format=@@%H|%at|%ae|%s','--name-only'],capture_output=True,text=True).stdout
commits=[]
for block in out.split('@@')[1:]:
    lines=block.strip().split('\n'); h,t,ae,s=lines[0].split('|',3)
    commits.append(dict(h=h,t=int(t),ae=ae,s=s,files=[l for l in lines[1:] if l]))
CASES={
 'chartkitchen':r'^(ibcsInspiredChartDeck/|chartkitchen|ibcsKpiCard/)',
 'pnl':r'^(pnlByDatenWG/|pnl-)',
 'gantt':r'^dataKitchenGantt/',
 'mockupkitchen':r'^(mockup-kitchen|mockupkitchen|assets/mockup/|mockup-app/|mockup-live/)',
 'fabscan':r'^(fabric-app-scanner/|fabscan)',
 'talkshow':r'^(talkshow|talkshows/)',
 'klima':r'^(waermestreifen|assets/waermestreifen/|md/waermestreifen|strommix|whitepaper-strommix|eauto)',
 'whitepaper_v1':r'^(whitepaper-|ki-entwicklung-zehn)',
}
FIX=re.compile(r'\b(fix|fixes|bugfix|hotfix|behoben|behebt|regression|revert|korrektur|repariert)',re.I)
def sessions(ts,gap=3600,pad=1200):
    ts=sorted(set(ts)); 
    if not ts: return 0,0
    tot=0; n=0; start=prev=ts[0]
    for t in ts[1:]:
        if t-prev>gap: tot+=prev-start+pad; n+=1; start=t
        prev=t
    tot+=prev-start+pad; n+=1
    return tot/3600,n
res={}
def utc(t): return dt.datetime.fromtimestamp(t, dt.timezone.utc)
def stats(cs):
    ts=[c['t'] for c in cs]
    h,n=sessions(ts)
    days=len({utc(t).date() for t in ts})
    fix=sum(1 for c in cs if FIX.search(c['s']))
    first=utc(min(ts)).date().isoformat() if ts else None
    last=utc(max(ts)).date().isoformat() if ts else None
    return dict(commits=len(cs),active_days=days,est_hours=round(h,1),sessions=n,fix_share=round(fix/len(cs),3) if cs else 0,first=first,last=last,claude_author=sum(1 for c in cs if 'anthropic' in c['ae']))
for k,rx in CASES.items():
    r=re.compile(rx)
    res[k]=stats([c for c in commits if any(r.search(f) for f in c['files'])])
allr=[re.compile(x) for x in CASES.values()]
res['website_rest']=stats([c for c in commits if c['files'] and not any(r.search(f) for r in allr for f in c['files'])])
res['ALL']=stats(commits)
# calibration window
w=[c for c in commits if dt.date(2026,7,6)<=utc(c['t']).date()<=dt.date(2026,7,15)]
res['cal_jul6_15']=stats(w)
# monthly
m=defaultdict(list)
for c in commits: m[utc(c['t']).strftime('%Y-%m')].append(c)
res['monthly']={k:stats(v) for k,v in sorted(m.items())}

# Zeitachse je Werkzeug ab dem ersten Commit (Tag 0), Entwicklung vs. Wartung (Heuristik ueber die Betreffzeile)
MAINT=re.compile(r'(fix|behoben|behebt|bugfix|hotfix|regression|revert|korrektur|repariert|doku|docs|changelog|readme|'
                 r'statt|aufr[aä]um|cleanup|lint|politur|audit|nachgezogen|sync|abnahme|guide|version)',re.I)
timeline={}
for k in ['chartkitchen','pnl','mockupkitchen','fabscan','gantt']:
    r=re.compile(CASES[k]); cs=[c for c in commits if any(r.search(f) for f in c['files'])]
    t0=min(c['t'] for c in cs)
    timeline[k]=sorted([[int((c['t']-t0)//86400), 1 if MAINT.search(c['s']) else 0] for c in cs])
res['timeline_day0']=timeline

# Code-Zeilen je Werkzeug ab Tag 0 (netto hinzugefuegt minus geloescht, Quellcode ohne Tests/Build/Fremdcode)
CODE={'chartkitchen':(r'^ibcsInspiredChartDeck/src/.*\.ts$',),'pnl':(r'^pnlByDatenWG/src/.*\.ts$',),
      'gantt':(r'^dataKitchenGantt/src/.*\.ts$',),'mockupkitchen':(r'^assets/mockup/.*\.(m?js)$',),
      'fabscan':(r'^fabric-app-scanner/.*\.(py|m?js)$',)}
ns=subprocess.run(['git','-C',repo,'log',REV,'--no-merges','--reverse','--format=@@%at','--numstat'],capture_output=True,text=True).stdout
loc={}
for k,(rx,) in CODE.items():
    r=re.compile(rx); t0=None; tot=0; series=[]
    for block in ns.split('@@')[1:]:
        lines=block.strip().split('\n'); t=int(lines[0]); d=0
        for l in lines[1:]:
            parts=l.split('\t')
            if len(parts)==3 and parts[0]!='-' and r.search(parts[2]) and not re.search(r'(/test|/tests/|vendor|/dist/)',parts[2]):
                d+=int(parts[0])-int(parts[1])
        if d:
            if t0 is None: t0=t
            tot+=d; series.append([int((t-t0)//86400),tot])
    loc[k]=series
res['loc_day0']=loc
print(json.dumps(res,indent=1))
