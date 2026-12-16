import re, json, pathlib, html as H

ROOT = pathlib.Path('/home/sandbox/portfolio')
BLOG = ROOT/'blog'
TEMPLATE = (BLOG/'menu-design-mistakes.html').read_text()

def build(slug, title, desc, eyebrow, h1, lede, body_html, related, words_label, date="2026-12-14"):
    url = f'https://ibrahimelgohary.com/blog/{slug}.html'
    t = TEMPLATE
    # head replacements
    t = re.sub(r'<title>.*?</title>', f'<title>{H.escape(title)}</title>', t, count=1)
    t = t.replace('content="Ten menu design mistakes that quietly lose orders, and the practical fix for each, from price columns and hierarchy to paper stock, lighting and bilingual layouts."',
                  f'content="{H.escape(desc)}"')
    t = t.replace('content="Menu Design Mistakes That Cost You Orders"', f'content="{H.escape(title)}"')
    t = t.replace('https://ibrahimelgohary.com/blog/menu-design-mistakes.html', url)
    # json-ld
    ld = {
        "@context":"https://schema.org","@type":"BlogPosting","headline":title,"description":desc,
        "datePublished":date,"dateModified":date,"inLanguage":"en","url":url,
        "mainEntityOfPage":{"@type":"WebPage","@id":url},
        "image":"https://ibrahimelgohary.com/og-image.jpg",
        "author":{"@type":"Person","name":"Ibrahim Elgohary","jobTitle":"Senior Graphic Designer","url":"https://ibrahimelgohary.com/",
                  "sameAs":["https://www.behance.net/ibrahimelg0a7f","https://www.instagram.com/ibrahim_elgohary"]},
        "publisher":{"@type":"Person","name":"Ibrahim Elgohary","url":"https://ibrahimelgohary.com/"},
        "about":{"@type":"Thing","name":"Graphic design and brand identity"}
    }
    t = re.sub(r'<script type="application/ld\+json">.*?</script>',
               '<script type="application/ld+json">'+json.dumps(ld, separators=(',',':'))+'</script>', t, count=1, flags=re.S)
    # article body
    new_article = f'''<p class="eyebrow">{eyebrow}</p>
<h1>{h1}</h1>
<p class="lede">{lede}</p>
<div class="meta"><span>By Ibrahim Elgohary</span><span class="dot">·</span><span>Senior Graphic Designer, KSA and Egypt</span><span class="dot">·</span><span>{words_label}</span></div>
{body_html}
<div class="cta"><h2>Need this done for your brand?</h2><p>I design brand identities, menus and packaging for restaurants, clinics and real estate in Egypt and Saudi Arabia. Send the project and I will tell you what it needs.</p><a class="btn" href="mailto:ibrahimelgohary25@gmail.com?subject=Project%20enquiry">Email me</a><a class="btn ghost" href="https://wa.me/201018247083">WhatsApp</a></div>
<div class="related"><h2>Read next</h2><ul>__RELATED__</ul></div>
'''
    start = t.index('<article>')+len('<article>')
    end = t.index('</article>')
    t = t[:start] + '\n' + new_article + t[end:]
    # related
    rel = ''.join(f'<li><a href="/blog/{s}.html">{n}</a><span>{k}</span></li>' for s,n,k in related)
    t = t.replace('__RELATED__', rel)
    (BLOG/f'{slug}.html').write_text(t)
    return slug

def words(body_html):
    txt = re.sub(r'<[^>]+>',' ', body_html)
    return len(H.unescape(txt).split())
