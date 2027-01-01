import re,os,sys
s=open('new.html').read()
def hook(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
hook("if(SOLID(t)&&!CLEAR[t]){if(++into>DEEPIN)","if((SOLID(t)||t===DOOR_&&!doorOpenAt(i))&&!CLEAR[t]){if(++into>DEEPIN)")
hook("  if(c.sayT<=0)say(c,'Nothing here to use.')}","  if(useDoor(c))return;\n  if(c.sayT<=0)say(c,'Nothing here to use.')}")
hook("  if(c.sayT<=0)say(c,'Nothing here to use.')}","  if(petNear(c))return;if(c.sayT<=0)say(c,'Nothing here to use.')}")
hook("own=ownerOf(o),dark=","own=o.stay!=null?null:ownerOf(o),dark=")
hook(":o.owner||o.claim===c?0:",":o.owner||o.claim===c||calm_(o,c)?0:")
hook("  else if(petting){o.st='idle'","  else if(o.goal!=null&&!petting){const d=o.goal-o.x;if(Math.abs(d)>(o.goalN||30)){go_=Math.sign(d);sp=o.goalV||1;o.st='follow'}else{o.st='idle';o.dir=Math.sign(d)||o.dir}}\n  else if(petting){o.st='idle'")
exec(open('hooks.py').read()) if os.path.exists('hooks.py') else None
exec(open('sea_hooks.py').read())
add=''
for f in (['doors','saves','body','crouch','air','sink','artdata','art','craft','fight','point','arms','hurt','stamina','fall','bones','modes','build','magic','light','farm','gear','food','skill','season','oil','souls','sky','events','crawl','timber','guard','power','signal','research','elements','village','balance','alloys','taming','sea','boats','fishing','seafoes','rule','jobs','audit','medical','giveup','mines','solid','room','bump','age','guests'] + (['sound'] if len(sys.argv)<2 else [])+['net']):
    p=f'src/{f}.js'
    if os.path.exists(p): add+=f"<script>\n'use strict';\n{open(p).read()}</script>\n"
add+="<script>'use strict';bootGame();</script>\n"
i=s.rindex('</body>'); s=s[:i]+add+s[i:]
open('out.html','w').write(s); print(len(s))
