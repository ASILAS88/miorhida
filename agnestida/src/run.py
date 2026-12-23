# рендер в браузере без окна: python3 run.py файл.js из этой папки, картинки ложатся в out/. three.min.js r128 лежит рядом
import sys,os,base64
from playwright.sync_api import sync_playwright as P
F={'/three.js':os.path.dirname(os.path.abspath(__file__))+'/three.min.js','/world.json':'world.json','/world.bin':'world.bin'}
def go(js,save):
    with P() as p:
        b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g=b.new_page();g.on('console',lambda m:print(m.type,m.text[:900]) if m.type!='warning' else 0);g.on('pageerror',lambda e:print('ERR',str(e)[:900]))
        def rt(r):
            u='/'+r.request.url.split('/',3)[3]
            try:d=open(F.get(u,'.'+u),'rb').read()
            except Exception:return r.fulfill(status=404,body='')
            r.fulfill(body=d,content_type='text/html; charset=utf-8' if u.endswith('html') else 'text/javascript; charset=utf-8' if u.endswith('js') else 'application/octet-stream')
        g.route('**/*',rt);g.set_default_timeout(0)
        g.expose_function('save',lambda n,d:(os.makedirs(os.path.dirname(n) or '.',exist_ok=True),open(n,'wb').write(base64.b64decode(d.split(',')[1]))) and None)
        g.goto('http://x.local/r.html');g.evaluate(js);b.close()
if __name__=='__main__':go(open(sys.argv[1]).read(),None)
