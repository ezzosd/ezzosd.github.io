#!/usr/bin/env python3
"""Builds static content pages: /contact/, /en/contact/, /jobs/subject/*, /guides/*.
Run from repo root: python3 scripts/content/build.py
Job lists on these pages load client-side from Supabase and link only to TeachGrant /job/ID/ pages."""
import os, json, html, datetime
from data import SUBJECTS, GUIDES, VERIFIED

# Year at the end of each subject page description (part of the page name). Bump once a year.
YEAR = '2027'

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://teachgrant.tech'
E = html.escape
DISCLAIMER_AR = 'TeachGrant ليست جهة توظيف ولا تمثل أي مدرسة أو جامعة أو جهة مانحة. نعرض الإعلانات كما نشرتها الجهات، وللتقديم تحتاج إلى فتح صفحة الإعلان الرسمي لدى المدرسة أو الجهة المعلنة. لا تدفع مالًا مقابل وظيفة أو منحة، وراجع المصدر الرسمي قبل التقديم.'
DISCLAIMER_EN = 'TeachGrant is not an employer and does not represent any school, university or funder. We list announcements as the organisations published them. To apply, use the school\'s or organisation\'s official page. Never pay money to get a job or a scholarship, and check the official source before you apply.'

CSS = '''
:root{--navy:#102b46;--blue:#2563eb;--gold:#d9a441;--bg:#f3f6fb;--ink:#172b43;--muted:#64748b;--line:#e3eaf3}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Cairo,Arial,sans-serif;line-height:1.95}a{color:inherit;text-decoration:none}.wrap{width:min(1100px,92%);margin:auto}
header{background:#fff;border-bottom:1px solid var(--line);box-shadow:0 5px 24px #102b460d;position:sticky;top:0;z-index:50}.head{min-height:74px;display:flex;align-items:center;justify-content:space-between;gap:20px}.logo img{height:58px;width:auto;object-fit:contain}nav ul{display:flex;gap:22px;list-style:none;margin:0;padding:0;flex-wrap:wrap}nav a{font-weight:700}nav a:hover,nav a[aria-current]{color:var(--blue)}
.hero{background:linear-gradient(120deg,#102b46,#1d5689 70%,#2563a6);color:#fff;padding:54px 0 62px}.eyebrow{color:#f3c86d;font-weight:800}.hero h1{font-size:clamp(1.8rem,4vw,2.9rem);line-height:1.4;margin:8px 0;text-wrap:balance}.hero p{font-size:1.1rem;max-width:760px;color:#e7eef7;margin:10px 0 0}
main{padding:40px 0 60px}.panel{background:#fff;border:1px solid var(--line);border-radius:20px;padding:clamp(20px,3.5vw,34px);margin-bottom:22px;box-shadow:0 10px 30px #102b4607}.panel h2{font-size:1.5rem;color:var(--navy);margin:0 0 12px}.panel h2:after{content:"";display:block;width:56px;height:4px;background:var(--gold);border-radius:5px;margin-top:7px}.panel h3{color:var(--navy);margin:20px 0 6px}.panel p{margin:8px 0}.panel ul,.panel ol{padding-inline-start:22px}.panel li{margin:6px 0}
.muted{color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.card{display:block;background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;transition:.2s}.card:hover{border-color:var(--blue);transform:translateY(-2px)}.card h3{margin:0 0 6px;color:var(--navy);font-size:1.1rem}.card p{margin:0;color:var(--muted);font-size:.95rem}
.job{border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:12px 0;background:#fbfdff}.job h3{margin:0 0 4px;font-size:1.05rem}.job h3 a{color:var(--navy)}.job h3 a:hover{color:var(--blue)}.job p{margin:2px 0;color:var(--muted);font-size:.93rem}.btn{display:inline-block;background:var(--navy);color:#fff;padding:10px 20px;border-radius:12px;font-weight:800;margin-top:10px}.btn.gold{background:var(--gold);color:#1b1b1b}
.notice{background:#fff8e8;border:1px solid #f2dfb5;border-radius:16px;padding:16px 20px;color:#5b4825;margin-bottom:22px}.src{font-size:.9rem;color:var(--muted)}.src a{color:var(--blue);text-decoration:underline}
details{border:1px solid var(--line);border-radius:12px;padding:10px 16px;margin:10px 0}summary{cursor:pointer;font-weight:800;color:var(--navy)}
footer{background:#0b2035;color:#d5e0ec;padding:28px 0;text-align:center;font-size:.95rem}footer a{color:#f0c15b;font-weight:700}footer .disc{max-width:820px;margin:12px auto 0;font-size:.85rem;opacity:.85;line-height:1.8}
@media(max-width:760px){.head{flex-direction:column;padding:10px 0;gap:6px}.logo img{height:50px}nav ul{gap:14px;justify-content:center}.grid{grid-template-columns:1fr}.hero{padding:38px 0 44px}}
'''

def nav(lang='ar', cur=''):
    if lang == 'en':
        items = [('/en/', 'Home', ''), ('/en/#jobs', 'Jobs', ''), ('/en/#scholarships', 'Scholarships', ''), ('/en/about/', 'About', ''), ('/en/contact/', 'Contact', 'contact')]
    else:
        items = [('/', 'الرئيسية', ''), ('/#jobs', 'الوظائف', ''), ('/#scholarships', 'المنح', ''), ('/guides/', 'الأدلة', 'guides'), ('/about/', 'من نحن', ''), ('/contact/', 'تواصل معنا', 'contact')]
    li = ''.join('<li><a href="%s"%s>%s</a></li>' % (h, ' aria-current="page"' if k and k == cur else '', t) for h, t, k in items)
    return '<nav aria-label="Main"><ul>%s</ul></nav>' % li

def footer(lang='ar'):
    if lang == 'en':
        return '<footer><div class="wrap">&copy; TeachGrant &middot; <a href="/en/about/">About</a> &middot; <a href="/en/contact/">Contact</a> &middot; <a href="/en/privacy-policy/">Privacy</a> &middot; <a href="/en/terms/">Terms</a><p class="disc">%s</p><p class="disc">&copy; TeachGrant. Tegy&trade; is a TeachGrant mark. All rights reserved.</p></div></footer>' % E(DISCLAIMER_EN)
    return '<footer><div class="wrap">&copy; TeachGrant &middot; <a href="/about/">من نحن</a> &middot; <a href="/contact/">تواصل معنا</a> &middot; <a href="/guides/">الأدلة</a> &middot; <a href="/privacy-policy/">الخصوصية</a> &middot; <a href="/terms/">الشروط</a><p class="disc">%s</p><p class="disc">&copy; TeachGrant. تيجي™ علامة خاصة بـ TeachGrant، وجميع حقوقها محفوظة.</p></div></footer>' % E(DISCLAIMER_AR)

def page(path, title, desc, h1, lead, body, lang='ar', cur='', jsonld=None, eyebrow='More Learning. Brighter Futures.', extra_script=''):
    url = SITE + path
    d = 'rtl' if lang == 'ar' else 'ltr'
    ld = ''
    if jsonld:
        ld = '<script type="application/ld+json">%s</script>' % json.dumps(jsonld, ensure_ascii=False)
    out = '''<!doctype html>
<html lang="%s" dir="%s">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>%s</title>
<meta name="description" content="%s">
<meta name="robots" content="index,follow">
<link rel="canonical" href="%s">
<meta property="og:type" content="website"><meta property="og:site_name" content="TeachGrant">
<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:url" content="%s">
<meta property="og:image" content="%s/owl/og.png?v=2">
<link rel="icon" href="/teachgrant-banner.png?v=2">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<style>%s</style>
%s
</head>
<body>
<header><div class="wrap head"><a class="logo" href="%s" aria-label="TeachGrant"><img src="/teachgrant-banner.png?v=2" alt="TeachGrant"></a>%s</div></header>
<section class="hero"><div class="wrap"><span class="eyebrow">%s</span><h1>%s</h1><p>%s</p></div></section>
<main class="wrap">
%s
</main>
%s
%s
</body></html>
''' % (lang, d, E(title), E(desc), url, E(title), E(desc), url, SITE, CSS, ld, '/' if lang == 'ar' else '/en/', nav(lang, cur), eyebrow, h1, lead, body, footer(lang), extra_script)
    fp = os.path.join(ROOT, path.strip('/'), 'index.html')
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    open(fp, 'w', encoding='utf-8').write(out)
    return fp

JOBS_JS = '''
<script src="/tg-sb.js"></script>
<script>
(function(){
var KW=%s,MAX=%d,box=document.getElementById("tg-jobs");if(!box)return;if(box.children.length&&box.getAttribute("data-tg-ids"))return;
var client=supabase.createClient("https://dutpuwqybdzhjbiwrvcc.supabase.co","sb_publishable_oB9EVKpBUfRJMKMtF60D4Q_cDFKwtFk");
function meta(d){var m=String(d||"").match(/<!--TG_JOB_META:([A-Za-z0-9+/=]+)-->/);if(!m)return{};try{return JSON.parse(decodeURIComponent(escape(atob(m[1]))))}catch(e){return{}}}
function clean(s){return String(s||"").replace(/<!--TG_JOB_META:[A-Za-z0-9+/=]+-->/g,"").replace(/<[^>]*>/g," ").trim()}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function norm(s){return String(s||"").toLowerCase()}
client.from("jobs").select("*").or("deadline.is.null,deadline.gte."+new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"})).order("created_at",{ascending:false}).then(function(r){
 if(r.error)throw r.error;
 var rows=(r.data||[]).filter(function(j){var m=meta(j.description);var t=norm([j.title,m.specialty,m.stage,j.location,m.city].join(" "));if(!KW.length)return true;return KW.some(function(k){return t.indexOf(norm(k))>-1})});
 var total=rows.length;rows=rows.slice(0,MAX);if(window.tgSetHubCount)window.tgSetHubCount(total);var ids=rows.map(function(j){return String(j.id)}).join(",");if(box.getAttribute("data-tg-ids")===ids)return;box.setAttribute("data-tg-ids",ids);
 if(!rows.length){box.innerHTML='<p class="muted">%s</p>';return}
 box.innerHTML='<p class="muted">'+total+' %s</p>'+rows.map(function(j){var m=meta(j.description);return '<article class="job"><h3><a href="/job/'+encodeURIComponent(j.id)+'/">'+esc(j.title||"")+'</a></h3><p>'+esc(j.company||"")+'</p><p>'+esc(j.location||"")+(m.city?" - "+esc(m.city):"")+'</p></article>'}).join("")+'<a class="btn" href="/jobs/">%s</a>';
}).catch(function(e){console.error(e);box.innerHTML='<p class="muted">%s</p><a class="btn" href="/jobs/">%s</a>'});
})();
</script>
'''
def jobs_js(kw, maxn=999):
    return JOBS_JS % (json.dumps(kw, ensure_ascii=False), maxn,
        'لا توجد حاليًا وظائف منشورة مطابقة. تابع الصفحة لاحقًا أو تصفح كل الوظائف.',
        'وظيفة مطابقة حاليًا', 'عرض كل الوظائف', 'تعذر تحميل الوظائف الآن.', 'تصفح الوظائف')

def jobs_panel(title):
    return '<section class="panel"><h2>%s</h2><div id="tg-jobs" data-tg-ids=""><!--TG_SSR:jobs--><p class="muted">جارٍ تحميل الوظائف...</p><!--/TG_SSR:jobs--></div></section>' % title

def crumbs(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(items)]}

built = []
def sources_html(srcs):
    if not srcs: return ''
    li = ''.join('<li><a href="%s" target="_blank" rel="noopener nofollow">%s</a></li>' % (E(u), E(t)) for t, u in srcs)
    return '<section class="panel"><h2>المصادر</h2><p class="src">راجعنا هذه المصادر بتاريخ %s. الأنظمة والرسوم والمواعيد تتغير، فتأكد دائمًا من الموقع الرسمي للجهة قبل أي خطوة.</p><ul class="src">%s</ul></section>' % (VERIFIED, li)

# ---------- contact ----------
def contact():
    body_ar = '''<section class="panel"><h2>راسلنا</h2><p>نقرأ كل رسالة. اكتب لنا إذا وجدت إعلانًا غير صحيح أو منتهيًا، أو أردت نشر فرصة تعليمية، أو عندك اقتراح لتحسين الموقع.</p>
<ul><li>البريد الإلكتروني: <a href="mailto:contact@teachgrant.tech" dir="ltr"><strong>contact@teachgrant.tech</strong></a></li>
<li>تيليجرام (أحدث الفرص): <a href="https://t.me/TeachGrant" target="_blank" rel="noopener" dir="ltr">t.me/TeachGrant</a></li>
<li>فيسبوك: <a href="https://www.facebook.com/teachgrant.tech" target="_blank" rel="noopener" dir="ltr">facebook.com/teachgrant.tech</a></li>
<li>يوتيوب: <a href="https://www.youtube.com/@TeachGrantTech" target="_blank" rel="noopener" dir="ltr">@TeachGrantTech</a></li></ul>
<p class="muted">لا نطلب منك أي مبلغ مالي في أي مرحلة. إذا طلب منك أحد مالًا باسم TeachGrant فلا تدفع وراسلنا على البريد أعلاه.</p></section>
<section class="panel"><h2>من نحن وما دورنا</h2><p>TeachGrant موقع مستقل يجمع الوظائف التعليمية والمنح الدراسية في مكان واحد. <strong>نحن لسنا جهة توظيف</strong> ولا نمثل المدارس أو الجامعات أو الجهات المانحة. التقديم يتم لدى المدرسة أو الجهة المعلنة عبر صفحتها الرسمية، ونحن لا نستلم طلبات التقديم ولا نضمن القبول أو التوظيف.</p><a class="btn" href="/about/">اقرأ عن المنصة</a></section>
<section class="panel"><h2>إبلاغ عن إعلان</h2><p>إذا كان إعلان منتهيًا أو مشبوهًا، أرسل لنا رابط صفحته على TeachGrant مع سبب البلاغ، وسنراجعه ونحذفه عند الحاجة.</p></section>'''
    page('/contact/', 'تواصل معنا | TeachGrant', 'طرق التواصل مع TeachGrant: البريد الإلكتروني وتيليجرام وفيسبوك، وتوضيح أننا لسنا جهة توظيف.', 'تواصل معنا', 'نرد على الرسائل عبر البريد. ولسنا جهة توظيف: التقديم يكون لدى المدرسة أو الجهة المعلنة.', body_ar, 'ar', 'contact', jsonld={"@context": "https://schema.org", "@type": "ContactPage", "name": "تواصل معنا", "url": SITE + '/contact/', "mainEntity": {"@type": "Organization", "name": "TeachGrant", "url": SITE + '/', "email": "contact@teachgrant.tech"}})
    body_en = '''<section class="panel"><h2>Write to us</h2><p>We read every message. Write if you found a wrong or expired listing, want a teaching opportunity listed, or have a suggestion for the site.</p>
<ul><li>Email: <a href="mailto:contact@teachgrant.tech"><strong>contact@teachgrant.tech</strong></a></li>
<li>Telegram (latest opportunities): <a href="https://t.me/TeachGrant" target="_blank" rel="noopener">t.me/TeachGrant</a></li>
<li>Facebook: <a href="https://www.facebook.com/teachgrant.tech" target="_blank" rel="noopener">facebook.com/teachgrant.tech</a></li>
<li>YouTube: <a href="https://www.youtube.com/@TeachGrantTech" target="_blank" rel="noopener">@TeachGrantTech</a></li></ul>
<p class="muted">We never ask you for money at any stage. If someone asks for money in the name of TeachGrant, do not pay, and email us.</p></section>
<section class="panel"><h2>What we are, and what we are not</h2><p>TeachGrant is an independent site that gathers teaching jobs and scholarships in one place. <strong>We are not an employer</strong> and we do not represent schools, universities or funders. You apply on the school's or organisation's official page. We do not receive applications and we cannot promise an offer or admission.</p><a class="btn" href="/en/about/">About TeachGrant</a></section>
<section class="panel"><h2>Report a listing</h2><p>If a listing is expired or looks suspicious, email us the link to its TeachGrant page and the reason. We review it and remove it if needed.</p></section>'''
    page('/en/contact/', 'Contact TeachGrant', 'How to contact TeachGrant by email, Telegram and Facebook. TeachGrant is not an employer: you apply on the school\'s official page.', 'Contact us', 'We reply by email. We are not an employer: apply on the school\'s or organisation\'s official page.', body_en, 'en', 'contact', eyebrow='TeachGrant', jsonld={"@context": "https://schema.org", "@type": "ContactPage", "name": "Contact TeachGrant", "url": SITE + '/en/contact/'})
    built.extend(['/contact/', '/en/contact/'])

# ---------- subjects ----------
def subjects():
    cards = ''
    for s in SUBJECTS:
        path = '/jobs/subject/%s/' % s['slug']
        rel = ''.join('<li><a href="/guides/%s/">%s</a></li>' % (g['slug'], E(g['title'])) for g in GUIDES if g['slug'] in s.get('guides', []))
        faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (E(q), E(a)) for q, a in s['faq'])
        body = '<section class="panel"><h2>%s</h2>%s</section>' % (E(s['h2']), ''.join('<p>%s</p>' % E(p) for p in s['intro']))
        body += jobs_panel('الوظائف المنشورة حاليًا: ' + s['name'])
        body += '<section class="panel"><h2>ماذا تجهّز قبل التقديم؟</h2><ul>%s</ul><a class="btn gold" href="/services/cv/">ابنِ سيرتك الذاتية</a> <a class="btn" href="/services/interview-prep/">تدرّب على المقابلة</a></section>' % ''.join('<li>%s</li>' % E(t) for t in s['prep'])
        if rel:
            body += '<section class="panel"><h2>أدلة تهمك</h2><ul>%s</ul></section>' % rel
        others = ''.join('<li><a href="/jobs/subject/%s/">%s</a></li>' % (o['slug'], E(o['name'])) for o in SUBJECTS if o['slug'] != s['slug'])
        body += '<section class="panel"><h2>تخصصات أخرى</h2><ul>%s</ul><p><a href="/jobs/uae/">وظائف الإمارات</a> &middot; <a href="/jobs/saudi-arabia/">وظائف السعودية</a> &middot; <a href="/jobs/qatar/">وظائف قطر</a></p></section>' % others
        body += '<section class="panel"><h2>أسئلة شائعة</h2>%s</section>' % faq
        ld = [crumbs([('الرئيسية', '/'), ('الوظائف', '/jobs/'), (s['name'], path)]),
              {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s['faq']]}]
        page(path, s['title'], s['desc'] + ' — وظائف تعليمية ' + YEAR, s['h1'], s['lead'], body, 'ar', jsonld=ld, extra_script=jobs_js(s['kw']))
        built.append(path)
        cards += '<a class="card" href="%s"><h3>%s</h3><p>%s</p></a>' % (path, E(s['name']), E(s['lead']))
    return cards

# ---------- guides ----------
def guides():
    cards = ''
    for g in GUIDES:
        path = '/guides/%s/' % g['slug']
        secs = ''.join('<section class="panel"><h2>%s</h2>%s</section>' % (E(h), ''.join(('<ul>%s</ul>' % ''.join('<li>%s</li>' % E(i) for i in b) if isinstance(b, list) else '<p>%s</p>' % E(b)) for b in blocks)) for h, blocks in g['sections'])
        body = '<div class="notice">آخر مراجعة: %s. هذا الدليل للتعريف العام وليس استشارة قانونية أو رسمية. ارجع للموقع الرسمي للجهة قبل أي إجراء.</div>' % VERIFIED
        body += secs
        body += jobs_panel(g.get('jobs_title') or 'وظائف مرتبطة بهذا الدليل')
        tools = ''.join('<a class="btn%s" href="%s">%s</a> ' % (' gold' if i == 0 else '', u, E(t)) for i, (t, u) in enumerate(g.get('tools', [])))
        if tools: body += '<section class="panel"><h2>أدوات مجانية تساعدك</h2>%s</section>' % tools
        body += sources_html(g.get('sources'))
        more = ''.join('<li><a href="/guides/%s/">%s</a></li>' % (o['slug'], E(o['title'])) for o in GUIDES if o['slug'] != g['slug'])
        body += '<section class="panel"><h2>أدلة أخرى</h2><ul>%s</ul></section>' % more
        art = {"@context": "https://schema.org", "@type": "Article", "headline": g['title'], "description": g['desc'], "inLanguage": "ar", "dateModified": VERIFIED_ISO, "mainEntityOfPage": SITE + path, "author": {"@type": "Organization", "name": "TeachGrant"}, "publisher": {"@type": "Organization", "name": "TeachGrant", "logo": {"@type": "ImageObject", "url": SITE + "/teachgrant-logo-mark.svg"}}}
        page(path, g['title'] + ' | TeachGrant', g['desc'], g['title'], g['lead'], body, 'ar', 'guides', jsonld=[art, crumbs([('الرئيسية', '/'), ('الأدلة', '/guides/'), (g['title'], path)])], extra_script=jobs_js(g.get('kw', []), 8))
        built.append(path)
        cards += '<a class="card" href="%s"><h3>%s</h3><p>%s</p></a>' % (path, E(g['title']), E(g['lead']))
    return cards

VERIFIED_ISO = '2026-12-04'

if __name__ == '__main__':
    contact()
    sc = subjects()
    gc = guides()
    hub_sub = '<section class="panel"><h2>الوظائف حسب التخصص</h2><div class="grid">%s</div></section>' % sc
    page('/jobs/subject/', 'وظائف المعلمين حسب التخصص | TeachGrant', 'تصفح وظائف التدريس حسب التخصص: الرياضيات والإنجليزية والعربية والعلوم والطفولة المبكرة والمرحلة الابتدائية والتربية الخاصة والقيادة المدرسية.', 'وظائف المعلمين حسب التخصص', 'اختر تخصصك لترى الوظائف المنشورة الآن وما تجهزه قبل التقديم.', hub_sub, 'ar', jsonld=crumbs([('الرئيسية', '/'), ('الوظائف', '/jobs/'), ('حسب التخصص', '/jobs/subject/')]))
    built.append('/jobs/subject/')
    hub_g = '<section class="panel"><h2>أدلة للمعلمين الباحثين عن عمل</h2><p>شروح عملية ومختصرة عن الرخص والتقديم والمقابلات في الخليج. كل دليل مرتبط بالوظائف المنشورة حاليًا على TeachGrant.</p><div class="grid">%s</div></section>' % gc
    page('/guides/', 'أدلة المعلمين: رخصة التدريس والتقديم والمقابلات | TeachGrant', 'أدلة عملية للمعلمين: رخصة المعلم في الإمارات والسعودية وقطر، التقديم لمدارس الخليج، السيرة الذاتية، المقابلة، وتصديق الشهادات.', 'أدلة المعلمين', 'رخصة التدريس، التقديم للمدارس، السيرة الذاتية والمقابلة. بمصادر وتاريخ مراجعة.', hub_g, 'ar', 'guides', jsonld=crumbs([('الرئيسية', '/'), ('الأدلة', '/guides/')]))
    built.append('/guides/')
    json.dump(built, open(os.path.join(os.path.dirname(__file__), 'built.json'), 'w'), ensure_ascii=False, indent=1)
    print(len(built), 'pages')
