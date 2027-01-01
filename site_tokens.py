#!/usr/bin/env python3
"""Після правки tokens.css: python3 -I site_tokens.py
Туди, де браузер не читає змінних CSS, переносить колір тла з tokens.css: <meta name="theme-color"> і background у <digital-plasma id="bgfx">.
Ставить однакову мітку /tokens.css?v= на всіх сторінках. --check нічого не пише, лише каже, що розійшлося.
psychology-update.sh і design-system-update.py беруть звідси link(), section() і psychology()."""
import glob, hashlib, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
CSS = open(os.path.join(ROOT, 'tokens.css'), encoding='utf8').read()
LIGHT_START = {'sound'}  # відкривається білим, колір смуги браузера веде сам
def value(name, sec=''):
    clean = re.sub(r'/\*.*?\*/', '', CSS, flags=re.S); out = None
    for sel, body in re.findall(r'([^{}]+)\{([^}]*)\}', clean):
        if sel.strip() in (':root', f':root[data-section={sec}]'):
            m = re.search(re.escape(name) + r':\s*([^;]+);?', body); out = m[1].strip() if m else out
    if not out: raise SystemExit(f'tokens.css: немає {name}')
    return out
def link(): return f'<link rel="stylesheet" href="/tokens.css?v={hashlib.sha256(CSS.encode()).hexdigest()[:8]}">'
def once(s, a, b, what, n=1):
    if s.count(a) != n: raise SystemExit(f'{what}: «{a[:70]}» знайдено {s.count(a)}, а має бути {n}')
    return s.replace(a, b)
def section(s, sec, what=''): return once(s, '<html lang="uk"', f'<html lang="uk" data-section="{sec}"', what)
def psychology(s, what):
    """Карти живуть і на claude.ai, там спільного файлу немає, тому кольори стають змінними лише тут."""
    s = section(s, 'psychology', what); i = s.index('<style>'); j = s.index('</style>', i); c = s[i:j]
    c = once(c, '--bg:#0e0805;--ink:#e6ebf0;--mute:#a0a5aa;--gold:#e8a91e;', '--bg:var(--screen-background);--ink:var(--content-primary);--mute:var(--content-secondary);--gold:var(--accent);', what)
    c = once(c, '#3a2312,rgba(14,8,5,0) 70%', 'var(--screen-glow),color-mix(in srgb,var(--screen-background) 0%,transparent) 70%', what)
    c = once(c, 'rgba(14,8,5,.35)', 'color-mix(in srgb,var(--screen-background) 35%,transparent)', what)
    c = once(c, 'stroke:#e6ebf0', 'stroke:var(--content-primary)', what)
    c = re.sub(r'rgba\(232,169,30,\.(\d+)\)', lambda m: f'color-mix(in srgb,var(--accent) {m[1].ljust(2, "0")}%,transparent)', c)
    return s[:i] + link() + '\n' + c + s[j:]
def sync(s):
    sec = re.search(r'<html[^>]*data-section="([\w-]+)"', s); sec = sec[1] if sec else ''; bg = value('--screen-background', sec)
    s = re.sub(r'<link rel="stylesheet" href="/tokens\.css[^>]*>', link(), s)
    if sec not in LIGHT_START: s = re.sub(r'(<meta name="theme-color" content=")[^"]*', lambda m: m[1] + bg, s)
    return re.sub(r'(<digital-plasma id="bgfx"[^>]* background=")[^"]*', lambda m: m[1] + bg, s)
if __name__ == '__main__':
    bad = 0
    for p in sorted(glob.glob(ROOT + '/**/*.html', recursive=True)):
        s = open(p, encoding='utf8').read()
        if '/tokens.css' not in s: continue
        t = sync(s)
        if t != s:
            bad += 1; print(('розійшлося: ' if '--check' in sys.argv else 'оновлено: ') + os.path.relpath(p, ROOT))
            if '--check' not in sys.argv: open(p, 'w', encoding='utf8').write(t)
    print('усе збігається' if not bad else f'сторінок: {bad}')
    if bad and '--check' in sys.argv: sys.exit(1)
