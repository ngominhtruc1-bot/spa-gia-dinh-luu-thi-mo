import re, pathlib, json, datetime
B = 'https://ngominhtruc1-bot.github.io/spa-gia-dinh-luu-thi-mo/'
root = pathlib.Path(__file__).parent
today = datetime.date.today().isoformat()
org = {'@context': 'https://schema.org', '@type': ['HealthAndBeautyBusiness', 'LocalBusiness'],
       'name': 'Lưu Thị Mơ — Spa Gia Đình & Spa Di Động Hiệp Hòa', 'url': B, 'telephone': '+84909441570',
       'areaServed': 'Hiệp Hòa, Bắc Ninh',
       'address': {'@type': 'PostalAddress', 'addressLocality': 'Hiệp Hòa', 'addressRegion': 'Bắc Ninh', 'addressCountry': 'VN'},
       'description': 'Spa di động tận nhà, chăm sóc sức khỏe chủ động, thư giãn cổ vai gáy, lưng tại Hiệp Hòa, Bắc Ninh.'}
urls = []
for f in sorted(root.rglob('*.html')):
    rel = f.relative_to(root).as_posix()
    if rel == 'index.html': url = B
    elif rel.endswith('/index.html'): url = B + rel[:-10]
    else: url = B + rel
    urls.append(url)
    s = f.read_text(encoding='utf-8')
    if 'rel="canonical"' in s: continue
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    d = re.search(r'<meta name="description" content="(.*?)"', s, re.S)
    add = (f'  <link rel="canonical" href="{url}">\n'
           '  <meta name="robots" content="index,follow,max-image-preview:large">\n'
           '  <meta property="og:type" content="website">\n  <meta property="og:locale" content="vi_VN">\n'
           f'  <meta property="og:url" content="{url}">\n'
           f'  <meta property="og:title" content="{t.group(1).strip() if t else ""}">\n')
    if d: add += f'  <meta property="og:description" content="{d.group(1)}">\n'
    if rel == 'index.html':
        add += '  <script type="application/ld+json">' + json.dumps(org, ensure_ascii=False) + '</script>\n'
    f.write_text(s.replace('</head>', add + '</head>', 1), encoding='utf-8')
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
     ''.join(f'<url><loc>{u}</loc><lastmod>{today}</lastmod></url>\n' for u in urls) + '</urlset>\n'
(root / 'sitemap.xml').write_text(sm, encoding='utf-8')
(root / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: ' + B + 'sitemap.xml\n')
print(len(urls))
