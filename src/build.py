import re,os,sys
s=open('new.html').read()
def hook(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
hook("if(SOLID(t)&&!CLEAR[t]){if(++into>DEEPIN)","if((SOLID(t)||t===DOOR_&&!doorOpenAt(i))&&!CLEAR[t]){if(++into>DEEPIN)")
hook("  if(c.sayT<=0)say(c,'Nothing here to use.')}","  if(useDoor(c))return;\n  if(c.sayT<=0)say(c,'Nothing here to use.')}")
exec(open('hooks.py').read()) if os.path.exists('hooks.py') else None
add=''
for f in (['doors','saves','body','crouch','air','sink','artdata','art','craft','fight','point','arms','hurt','stamina','fall','bones','modes','build','magic','light','farm','gear','food','skill','season','oil','souls','sky','events','crawl','timber','guard','power','signal','research','elements','village','balance'] + (['sound'] if len(sys.argv)<2 else [])+['net']):
    p=f'src/{f}.js'
    if os.path.exists(p): add+=f"<script>\n'use strict';\n{open(p).read()}</script>\n"
add+="<script>'use strict';bootGame();</script>\n"
i=s.rindex('</body>'); s=s[:i]+add+s[i:]
open('out.html','w').write(s); print(len(s))
