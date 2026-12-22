from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else None,args=['--no-sandbox'])
 print('Chromium',b.version)
 p=b.new_page(viewport={'width':1160,'height':920},device_scale_factor=2)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('request',lambda r: errors.append(r.url) if not r.url.startswith('file:') else None)
 p.goto(Path('index.html').resolve().as_uri())
 for i,s in enumerate(['Bank verbinden','Ersten Beleg hochladen','Aktiviert','Unterdrückt','Kontrollgruppe','Unterdrückt','Abwarten','Fenster beendet']):
  p.select_option('#scenario',str(i));p.click('#run')
  assert p.inner_text('#action')==s and p.is_visible('#mail')==(i<2) and p.inner_text('#reason')
  print(101+i,s,p.inner_text('#reason'))
  if i in (0,1,3):p.locator('.panel').last.screenshot(path=f'case{i}.png')
 assert not errors,errors
 b.close()
