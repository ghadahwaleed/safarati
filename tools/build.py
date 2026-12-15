#!/usr/bin/env python3
"""Build سفراتي: one source, two outputs.
dist/artifact/index.html  -> the Claude page (window.claude gives data, Claude and photo uploads)
dist/pwa/ and docs/      -> the standalone app for GitHub Pages (installable on iPhone)
Run: python3 tools/build.py
"""
import pathlib,shutil
R=pathlib.Path(__file__).resolve().parent.parent
src=R/'src'
tpl=(src/'index.html').read_text(encoding='utf-8')
css='\n'.join((src/'css'/f).read_text(encoding='utf-8') for f in ['app.css','theme.css','r7.css','v8-motifs.css','v8.css'])
js='\n'.join((src/'js'/f).read_text(encoding='utf-8') for f in ['platform.js','app.js','r5.js','r7.js','v8.js','v8acct.js','start.js'])
assert tpl.count('/*@CSS*/')==1 and tpl.count('/*@JS*/')==1 and tpl.count('<!--@PWAHEAD-->')==1
base=tpl.replace('/*@CSS*/',css).replace('/*@JS*/',js)
PWAHEAD='''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" href="icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="سفراتي">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'''
out=R/'dist'
if out.exists():shutil.rmtree(out)
(out/'artifact').mkdir(parents=True)
(out/'artifact'/'index.html').write_text(base.replace('<!--@PWAHEAD-->',''),encoding='utf-8')
shutil.copytree(R/'pwa',out/'pwa')
(out/'pwa'/'index.html').write_text(base.replace('<!--@PWAHEAD-->',PWAHEAD),encoding='utf-8')
(out/'pwa'/'.nojekyll').write_text('')
# V8 lives beside V7: GitHub Pages serves docs/ (V7, left as it is) and docs/v8/ (this build).
# Never touch docs/ itself here, so the current version keeps working on its own link.
v8=R/'docs'/'v8'
if v8.exists():shutil.rmtree(v8)
shutil.copytree(out/'pwa',v8)
print('built',len(base),'chars')
