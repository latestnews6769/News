"""Put the coding summary report on the site, complete and unchanged, as coding/.
Usage: python3 tools/coding_report.py <folder with coding-summary.html and sol/>
Adds only: a link back to the site, a no-search-engine tag, and (once) the links to the report."""
import sys, os, re, glob, shutil
S = sys.argv[1]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h = open(os.path.join(S, 'coding-summary.html'), encoding='utf8').read()
assert '<section id="gfg"' in h and h.rstrip().endswith('</html>'), 'not a complete report'
h = h.replace('<head>', '<head><meta name="robots" content="noindex,nofollow">', 1)
bar = '<div id="gyback" style="background:#fffdf4;border-bottom:2px solid #e8dcb2;padding:9px 28px;font:600 15px system-ui,sans-serif"><a href="../learn/" style="color:#8a5a00;margin-right:22px">← Home</a><a href="../tech/#dsa" style="color:#8a5a00">Tech report</a></div>'
h, n = re.subn(r'(<body[^>]*>)', lambda m: m[1] + bar, h, count=1); assert n == 1
os.makedirs(R + '/coding/sol', exist_ok=True)
open(R + '/coding/index.html', 'w', encoding='utf8').write(h)
for f in glob.glob(S + '/sol/*.js'): shutil.copy(f, R + '/coding/sol/')
for f in ('learn/index.html', 'learn/progress.html'):
    s = open(f'{R}/{f}', encoding='utf8').read()
    if '../coding/' not in s:
        a = '<a href="../nontech/">Non-tech</a></nav>'; assert s.count(a) == 1
        open(f'{R}/{f}', 'w', encoding='utf8').write(s.replace(a, '<a href="../nontech/">Non-tech</a><a href="../coding/">Coding</a></nav>'))
s = open(R + '/tech/index.html', encoding='utf8').read()
if '../coding/' not in s:
    i = s.index('id="dsa01"'); i = s.rindex('<article', 0, i)
    s = s[:i] + '<p class="codinglink" style="margin:0 0 18px"><a href="../coding/" style="display:inline-block;padding:12px 20px;border-radius:99px;background:#ffe27a;border:1.5px solid #e3bf3d;color:#3a2c00;font-weight:600;text-decoration:none">My coding report →</a></p>\n' + s[i:]
    open(R + '/tech/index.html', 'w', encoding='utf8').write(s)
