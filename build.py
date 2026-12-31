"""Builds docs/index.html from src/. Run from the repository root: python3 build.py"""
import re
s=open('src/index.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search".*?>\n','',s);s=re.sub(r'<link rel="stylesheet" href="https://fonts.*?>\n','',s)
r('<title>Expense tracker</title>','''<title>支出紀錄</title>
<meta name="robots" content="noindex"><meta name="theme-color" content="#4b2486">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="支出紀錄">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png">''')
r("first=/^zh/i.test(navigator.language)?'zh':'en'","first='zh'")
r('<p id="total">','<p id="syncline" class="soft" role="status" hidden></p>\n<p id="total">')
r('<div class="two" id="exp" hidden>','<h2 id="sh"></h2><form id="sjoin"><p id="sintro" class="soft"></p><div class="add"><input id="scode" autocomplete="off" autocapitalize="off" spellcheck="false"><button id="sgo"></button></div></form><div class="two" id="son" hidden><button type="button" id="sinv"></button><button type="button" id="soff"></button></div><p class="err" id="smsg" role="status"></p>\n<div class="two"><button type="button" id="backup">備份 Backup</button><button type="button" id="restore">還原 Restore</button></div><input type="file" id="file" accept=".json,application/json" hidden>\n<div class="two" id="exp" hidden>')
r('</dialog>\n<script>\n','</dialog>\n<script>\n'+open('src/local.js').read()+open('src/receipt.js').read()+open('src/sync.js').read()+'</script>\n<script>\n')
r("currency:'GBP',budget:0","currency:'HKD',budget:0")
open('docs/index.html','w').write(s)
