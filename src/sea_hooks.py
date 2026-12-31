# ---- a world twice as wide: the first half is made exactly as before (OW, OCW), the second half is made by src/sea.js
import re as _re
s=s.replace("const W=84000,","const OW=84000,W=168000,").replace("const CS=10,CW=8400,","const CS=10,OCW=8400,CW=16800,")
assert 'OW=84000,W=168000' in s and 'OCW=8400' in s
hook("LX1=W-4300","LX1=OW-4300"); hook("x:c.x<W/2?LX0+120:LX1-120","x:c.x<OW/2?LX0+120:LX1-120")
def body(name):
    m=_re.search(r"\nfunction "+name+r"\(",s); assert m,name; a=m.start()+1
    n=[q.start() for q in _re.finditer(r"\n(?=function |const |let |/\*|</script>|for\()",s[a:])][0]; return a,a+n
def part(name,f):
    global s
    a,b=body(name); q=f(s[a:b]); s=s[:a]+q+s[b:]
bare=lambda t,to:_re.sub(r"(?<![\w*+\-%/])CW(?!\w)",to,t)
W_=lambda t:_re.sub(r"(?<![\w.$_'])W(?=[-)/*,;])","OW",t)
for f in ['planLand','evenOut','sinkLakes','landscape','settle']: part(f,lambda t:W_(bare(t,'OCW')))
rng=lambda t:_re.sub(r"rnd\((480|500|560),",r"rnd(GA+\1,",_re.sub(r"X<500\|\|","X<GA+500||",bare(t,'GB')))
for f in ['carveDens','drips','pockets','lairs']: part(f,rng)
part('lair',lambda t:rng(t).replace("GA+480,GB-480","far?480:GA+480,far?CW-480:GB-480"))
hook("function pockets(){for(let a=0;a<PW;a++)ROOF[a]=Math.floor(surf[a*4+1]/(CS*4));AP.fill(0);AVX.fill(0);AVY.fill(0);O2.fill(1);GUST.fill(0);","function pockets(){for(let a=0;a<PW;a++)ROOF[a]=Math.floor(surf[a*4+1]/(CS*4));if(!GA){AP.fill(0);AVX.fill(0);AVY.fill(0);O2.fill(1);GUST.fill(0)}")
hook("let surf=new Float32Array(CW)","let GA=0,GB=OCW,surf=new Float32Array(CW)")
hook("t.kind=(c<520||c>CW-520)?'palm'","t.kind=(c<520||c>OCW-520&&c<OCW)?'palm'")
hook("hill:[150,190,206],tree:'palm',gap:[200,500],pal:{}}];","hill:[150,190,206],tree:'palm',gap:[200,500],pal:{}},\n  {n:'Palm Isle',h:20,m:0,sky:[176,220,234],hill:[150,198,206],tree:'palm',gap:[70,210],pal:{grass:[112,176,84],soil:[176,146,98]}},\n  {n:'Fire Island',h:20,m:0,sky:[214,196,188],hill:[150,128,132],tree:'palm',gap:[260,700],pal:{grass:[104,112,72],soil:[72,60,58],stone:[88,80,84],gravel:[78,70,72]}},\n  {n:'The Frozen Isle',h:20,m:0,sky:[206,222,234],hill:[214,226,236],tree:'pine',gap:[90,260],pal:{grass:[232,240,246],leaves:[74,116,98],log:[96,72,56],soil:[126,120,124],stone:[128,142,158]}},\n  {n:'The Lost Island',h:20,m:0,sky:[186,220,200],hill:[122,172,138],tree:'jungle',gap:[60,150],pal:{grass:[62,150,58],leaves:[48,138,62],log:[104,78,48],soil:[84,72,50],stone:[104,122,104]}}];")
s=s.replace("beasts().length<130","beasts().filter(q=>q.x<OW).length<130")
# the map
hook("h=Math.round(w*.24),x=low","h=Math.round(w*.15),x=low"); hook("w=Math.min(low?170:420,","w=Math.min(low?240:620,"); hook("const mw=420,mh=120;","const mw=840,mh=120;")
# far out at sea the hills on the horizon sink away
hook("h=H*(.55+u*.75);","h=H*(.55+u*.75)*(1-.8*cl((cam.x-OW)/5000));")
# a breath under water lasts longer, and much longer with diving gear
hook("(wetHead?1:c.buried?.22:.5)*(1-fresh/.35)/60","(wetHead?1/(typeof breathOf==='function'?breathOf(c):1):c.buried?.22:.5)*(1-fresh/.35)/60")
# sea monsters: every part of an arm of the Kraken can be hit, and people ashore ignore what swims
hook("const coils=o=>{const L=[];","const coils=o=>{const L=[];if(o.K&&o.K.arm)return armPts(o,9);")
hook("for(const f of foes)if(Math.abs(f.x-c.x)<330&&","for(const f of foes)if(!(f.K.swim&&!(c.wet>8))&&Math.abs(f.x-c.x)<330&&")
# a player who becomes king keeps the hat they wear (a diving helmet, say) and gets the crown in the bag
hook("if(c.gear.head)addThing(c.gear.head,c.x,c.fl-60);c.gear.head='crown';","if(c.gear.head&&isPl(c))handTo(c,'crown');else{if(c.gear.head)addThing(c.gear.head,c.x,c.fl-60);c.gear.head='crown'}")
# followers of a player, and players who lead them, can fight those they are at war with
hook("(c.trek&&c.trek.k==='raid'||o.trek&&o.trek.k==='raid')&&atWar","(c.trek&&c.trek.k==='raid'||o.trek&&o.trek.k==='raid'||band_(c)||band_(o))&&atWar")
