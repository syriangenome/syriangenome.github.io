#!/usr/bin/env python3
"""يضع سياسة CSP في كل الصفحات. شغّله بعد أي تعديل على سكربت: python3 csp.py  (وللفحص فقط: --check)"""
import base64, glob, hashlib, re, sys

SCRIPT = re.compile(r'<script(?: id="[^"]*")?>(.*?)</script>', re.S)
META = re.compile(r'<meta http-equiv="Content-Security-Policy"[^>]*>')
CHARSET = '<meta charset="utf-8">'

def stamp(html):
    html = META.sub('', html)
    # المتصفح يحوّل CRLF إلى LF قبل حساب البصمة
    hashes = dict.fromkeys(base64.b64encode(hashlib.sha256(s.replace('\r\n', '\n').encode()).digest()).decode()
                           for s in SCRIPT.findall(html))
    src = ' '.join(f"'sha256-{h}'" for h in hashes) or "'none'"
    csp = (f"default-src 'none'; script-src {src}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
           "font-src 'self'; manifest-src 'self'; worker-src 'self'; form-action 'self'; base-uri 'none'")
    assert html.count(CHARSET) == 1
    return html.replace(CHARSET, f'{CHARSET}<meta http-equiv="Content-Security-Policy" content="{csp}">')

stale = []
for f in sorted(glob.glob('*.html')):
    old = open(f, encoding='utf-8', newline='').read()
    if f.startswith('google'):  # ملف تحقّق Google، يجب أن يبقى كما هو
        continue
    new = stamp(old)
    if new != old:
        stale.append(f)
        if '--check' not in sys.argv:
            open(f, 'w', encoding='utf-8', newline='').write(new)
print('تحتاج تحديثًا:' if '--check' in sys.argv else 'حُدّثت:', ' '.join(stale) or 'لا شيء')
sys.exit('--check' in sys.argv and bool(stale))
