#!/usr/bin/env python3
"""Pack a playable copy for a private test artifact: index.html plus every file the game loads from outside itself.
index.html alone plays, but without weapon icons, the painted sky or the end pictures (that went out on 23 Dec).
Usage: python3 tools/pack.py <folder> [title]    Prints the files to upload, as JSON."""
import json,os,re,shutil,sys
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));out=sys.argv[1];title=sys.argv[2] if len(sys.argv)>2 else 'Grimspire test'
s=open(root+'/index.html').read()
want=set(re.findall(r'assets/[A-Za-z0-9_./-]+\.[a-z0-9]+',s))
for d in('assets/ui/icons','assets/bg','assets/end'):# these are also built from a name in code
    want|={d+'/'+f for f in os.listdir(root+'/'+d)}
missing=[f for f in want if not os.path.exists(root+'/'+f)]
if missing:sys.exit('index.html names files that are not in the repo: '+', '.join(missing))
shutil.rmtree(out+'/assets',ignore_errors=True);os.makedirs(out,exist_ok=True)
for f in sorted(want):
    os.makedirs(os.path.dirname(out+'/'+f),exist_ok=True);shutil.copy(root+'/'+f,out+'/'+f)
assert s.count('<title>Grimspire</title>')==1
open(out+'/index.html','w').write(s.replace('<title>Grimspire</title>',f'<title>{title}</title><meta name="claude:search" content="A private test build of {title}, the artillery game: the Rose window, the Nave, the Risen, relics and six skies.">'))
print(json.dumps([{'as':f,'path':os.path.abspath(out+'/'+f)} for f in ['index.html']+sorted(want)]))
