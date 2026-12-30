# packs Grok's pictures (art/from-grok) into one sheet per people for src/art.js. Needs fit/*.json from fit.mjs
from PIL import Image
import io,json,base64,hashlib,os,sys
D=os.environ.get('ART','/mnt/project-files/art/from-grok/')
PARTS=['head','neck','torso','upper-arm','lower-arm','upper-leg','lower-leg']
fit=[L for f in 'abc' for L in json.load(open(f'fit/{f}.json'))]
def cap(im):
    # middle of the round top end of a limb
    a=im.getchannel('A').load()
    for y in range(im.height):
        xs=[x for x in range(im.width) if a[x,y]>120]
        if xs and y==0 or xs: 
            if 'y0' not in locals(): y0=y
            r=y-y0
            if xs[-1]-xs[0]+1<=2*r+2 and r>8: return ((xs[0]+xs[-1]+1)/2,y)
    raise SystemExit('no cap')
def bottom(im):
    b=im.getchannel('A').point(lambda v:255 if v>120 else 0).getbbox();return b
LOOK={};SHEET={}
for s in ['human','elf','dwarf','orc','alien','android','zombie']:
    uniq={};rects=[]
    looks=sorted([L for L in fit if L['s']==s],key=lambda L:L['n']);rows=[]
    for L in looks:
        pre=L['s']+('' if L['src']==1 else f"-{L['src']}")+'-';ids=[]
        for t in PARTS:
            im=Image.open(D+(L['h'] if t in PARTS[:3] else L['l'])+pre+t+'.png').convert('RGBA')
            box=im.getchannel('A').getbbox();crop=im.crop(box)
            if t=='head':o=(L['hb']['ox'],L['hb']['oy'])
            elif t=='torso':o=(L['tb']['ox'] -0,L['tb']['oy'])
            else:o=cap(im)
            o=(round(o[0]-box[0],1),round(o[1]-box[1],1))
            k=(hashlib.md5(crop.tobytes()).hexdigest(),crop.size,o)
            if k not in uniq:uniq[k]=[len(uniq),crop,o]
            ids.append(uniq[k][0])
        h=L['hb'];t=L['tb'];K=0
        rows.append([L['n'],t['sex'],h['sk'],h['hair'] or 0,h['hs'],t['cl_'],h['id'],ids])
    order=sorted(uniq.values(),key=lambda v:-v[1].height);W=2400;x=y=m=0;pos={}
    for i,im,o in order:
        w,h_=(im.width+15)//8*8,(im.height+15)//8*8
        if x+w>W:x=0;y+=m;m=0
        pos[i]=(x,y,im,o);x+=w;m=max(m,h_)
    A=Image.new('RGBA',(W,y+m))
    for i,(a,b,im,o) in pos.items():A.paste(im,(a,b))
    buf=io.BytesIO();A.save(buf,'WEBP',lossless=True,quality=100,method=6)
    back=Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')
    LOOK[s]={'r':[[pos[i][0],pos[i][1],pos[i][2].width,pos[i][2].height,*pos[i][3]] for i in range(len(pos))],'l':rows}
    SHEET[s]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode();print(s,len(looks),len(pos),A.size,buf.tell())
# pictures that may sit in the browser from before; they are built in now
known=set()
def fnv(b):
    s='data:image/png;base64,'+base64.b64encode(b).decode();h=2166136261
    for c in s[::97].encode():h=((h^c)*16777619)&0xffffffff
    return (len(s)*31+h)&0xffffffff
for r,_,f in os.walk(D):
    for q in f:known.add(fnv(open(os.path.join(r,q),'rb').read()))
js='/* made by pack_art.py from the pictures Grok drew. [number, sex, skin, hair, hair style, clothes, seed, [head, neck, torso, upper arm, lower arm, upper leg, lower leg]] */\nconst ART='+json.dumps(LOOK,separators=(',',':'))+';\nconst ARTSHEET='+json.dumps(SHEET,separators=(',',':'))+';\nconst ARTKNOWN=new Set('+json.dumps(sorted(known),separators=(',',':'))+');\n'
open('src/artdata.js','w').write(js);print(len(js),len(known))
