#!/usr/bin/env python3
"""lang.py [branch, tag or commit]: takes the translations of upstream (lang/*.txt there) over into lang/*.json, which are the ones that this fork is built from.
  The text files stay in lang/ to look at; git ignores them. A language that upstream does not have is left alone. "git diff lang" shows what is new: what was changed only here is gone there.
  lang.py --local: the same with the text files that are in lang/ already."""
import glob, json, os, sys, urllib.request
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
UPSTREAM = 'zhinea/tinydroid'

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'tinydroid-lang'}), timeout=30) as f: return f.read().decode('utf-8')

def pairs(at):
    """an English line and one below it in the other language; between the pairs lines that are empty or begin with #"""
    l = [(i, t) for i, t in enumerate(open(at, encoding='utf-8').read().split('\n'), 1) if t and not t.startswith('#')]
    if len(l) % 2: sys.exit(f'{at}: a line without its translation')
    there = {}
    for (i, en), (j, t) in zip(l[::2], l[1::2]):
        if j != i + 1: sys.exit(f'{at}:{i}: the translation does not stand below: {en!r}')
        if en in there: sys.exit(f'{at}:{i}: there already: {en!r}')
        there[en] = t
    return there

a = sys.argv[1:]
if a == ['--local']: files = sorted(glob.glob('lang/*.txt'))
else:
    ref = a[0] if a else 'main'
    files = []
    for f in json.loads(get(f'https://api.github.com/repos/{UPSTREAM}/contents/lang?ref={ref}')):
        if not f['name'].endswith('.txt') or '/' in f['name']: continue
        t = get(f'https://raw.githubusercontent.com/{UPSTREAM}/{ref}/lang/{f["name"]}'); files.append(f'lang/{f["name"]}')
        open(files[-1], 'w', encoding='utf-8', newline='\n').write(t)
    if not files: sys.exit(f'{UPSTREAM} has no lang/*.txt at {ref}')
# (all of them are read before the first one is written)
for at, p in [(at, pairs(at)) for at in files]:
    out, new = at[:-4] + '.json', json.dumps(p, ensure_ascii=False, indent=2) + '\n'
    old = open(out, encoding='utf-8').read() if os.path.exists(out) else None
    open(out, 'w', encoding='utf-8', newline='\n').write(new)
    print(f'{out}: {len(p)} texts, {"new" if old is None else "as before" if old == new else "changed"}')
