/* The periodic table. One line for each element, in order:
   symbol|name|state (s solid, p powder, l liquid, g gas, = already in the game)|color|family|where (0 made, 1 shallow to 4 deepest, g gas pocket, l liquid pocket)|flags|a fact
   flags: wN bursts in water with power N, fz fizzes in water, fN burns, xN explodes, ap safe from acid, mN how easily it melts (0 never, 4 at once), c conducts, tox poisonous,
   na soaks up neutrons, dN:name turns into that element with chance N each look, nN gives off neutrons, up floats, sink sinks, fl#color its flame, lit#color its glow under current */
const ATOMS=`H|Hydrogen|=||n|g||The lightest and most common of all. Most of every star is hydrogen.
He|Helium|=||o|g|lit#ffd9a0|First found on the sun, before anyone found it on Earth.
Li|Lithium|p|204,200,196|a|2|w2 f.08 d2.2 c fl#ff3a4a|The lightest metal. It floats on oil, and batteries are full of it.
Be|Beryllium|s|150,160,158|e|3|m1 c tox|Light and stiff. Emeralds owe their base to it, and its dust is poison.
B|Boron|p|74,62,56|d|2|m0 na fl#6fe07a f.01|Reactors use it to swallow neutrons. It burns green.
C|Carbon|s|56,56,62|n|1|m0 c f.004|Pencil lead, diamonds and every living thing.
N|Nitrogen|g|150,170,230,60|n|g||Most of the air you breathe. Fire can not live in it.
O|Oxygen|=||n|g||You need it every few seconds. So does fire.
F|Fluorine|g|226,232,130,110|h|g|tox|The most aggressive element there is. It sets fire to things that do not burn.
Ne|Neon|g|255,170,150,50|o|g|c lit#ff5a36|Glows red-orange in signs.
Na|Sodium|=||a|2||Cut it with a knife, keep it far from water. With chlorine it is table salt.
Mg|Magnesium|p|214,216,218|e|1|f.12 c fl#ffffff|Burns with a light too bright to look at.
Al|Aluminum|s|202,208,214|m|1|m2 c|Once dearer than gold, now it wraps sandwiches. Mixed with rust it makes thermite.
Si|Silicon|s|92,98,116|d|1|m1 ap c|A quarter of the ground is silicon. So is every computer chip.
P|Phosphorus|p|240,232,196|n|2|f.5 tox gl fl#fff2b0|Found by a man boiling urine in search of gold. It catches fire in plain air.
S|Sulfur|=||n|3||Burns blue and stinks. One of the three parts of gunpowder.
Cl|Chlorine|=||h|g||Cleans swimming pools, and was once a weapon.
Ar|Argon|g|180,160,250,50|o|g|c sink lit#a07bff|Its name means lazy. It reacts with nothing.
K|Potassium|p|206,204,212|a|2|w5 f.1 d2.4 c fl#c79bff|Bursts into lilac flame on water. Bananas are famous for it.
Ca|Calcium|p|224,222,208|e|1|fz f.02 c fl#ff8a3c|Bones, teeth, chalk and shells.
Sc|Scandium|s|206,200,188|t|4|m1 c|Predicted before it was found. Makes light, strong bicycle frames.
Ti|Titanium|=||t|3||As strong as steel at half the weight.
V|Vanadium|s|158,168,182|t|2|m1 c|A pinch of it makes steel springs that do not tire.
Cr|Chromium|s|196,208,220|t|1|m1 c ap|The shine on old cars, and the red in rubies.
Mn|Manganese|s|148,140,140|t|1|m1 c|No steel is made without it.
Fe|Iron|=||t|1||The core of the Earth, and the red in your blood.
Co|Cobalt|s|104,122,168|t|2|m1 c|Blue glass has been colored with it for four thousand years.
Ni|Nickel|s|190,188,168|t|1|m1 c|Coins, and the metal of fallen stars. Even fluorine can not eat it.
Cu|Copper|=||t|1|fl#4fe0b0|The first metal people worked. It turns flames green.
Zn|Zinc|s|172,184,194|t|1|m3 c|Keeps iron from rusting by rusting first.
Ga|Gallium|l|196,204,216|m|3|c v.55 d5.9|Melts in your hand. It creeps into aluminum and makes it crumble.
Ge|Germanium|s|160,164,160|d|3|m2 c|The first transistor was made of it.
As|Arsenic|s|122,122,114|d|2|tox m2|The poison of kings and of detective stories.
Se|Selenium|p|140,74,74|n|3|tox m3|Conducts better in the light. Early copying machines ran on it.
Br|Bromine|l|140,34,24,225|h|l|tox d3.2|One of only two elements that are liquid at room temperature. Red, heavy and foul.
Kr|Krypton|g|210,230,210,50|o|g|c sink lit#c8f0ff|A real gas, whatever the comics say.
Rb|Rubidium|=||a|4|fl#d86bff|Bursts in water even harder than potassium.
Sr|Strontium|p|220,212,190|e|2|fz f.06 c fl#ff2038|The red in fireworks.
Y|Yttrium|s|198,196,192|t|3|m1 c|One of four elements named after the same small Swedish village.
Zr|Zirconium|s|182,184,182|t|2|m1 c ap|Neutrons pass through it as if it were not there, so reactors wrap fuel in it.
Nb|Niobium|s|160,170,188|t|3|m0 c ap|The magnets of great colliders are wound from it.
Mo|Molybdenum|s|138,146,156|t|2|m0 c|Stays hard when red hot.
Tc|Technetium|s|150,150,142|t|0|m1 c d.00002:ruthenium|The first element people made before they ever found it.
Ru|Ruthenium|s|164,162,160|t|4|m0 c ap|Rare, hard, and on the tips of good pens.
Rh|Rhodium|s|222,216,218|t|4|m1 c ap|Often the dearest metal of all. It cleans the smoke of cars.
Pd|Palladium|s|206,202,196|t|4|m1 c ap|Drinks up hundreds of times its own volume of hydrogen.
Ag|Silver|=||t|2||The best conductor of all.
Cd|Cadmium|s|190,198,210|t|3|m3 c tox na|Bright yellow paint, and a slow poison. It stops neutrons.
In|Indium|s|210,212,220|m|3|m4 c|So soft it can be chewed. It cries when you bend it. It is on every touch screen.
Sn|Tin|s|200,200,196|m|1|m4 c|With copper it made the Bronze Age.
Sb|Antimony|s|176,182,190|d|2|m3 tox|Painted round eyes in old Egypt.
Te|Tellurium|s|170,166,158|d|4|m3 tox|Work with it and your breath smells of garlic for weeks.
I|Iodine|s|70,48,92|h|2|tox io|Dark crystals that turn to violet vapor without melting.
Xe|Xenon|g|170,200,255,55|o|g|c sink na lit#8fb8ff|Car headlights, and the engines of space probes.
Cs|Cesium|p|224,206,140|a|4|w9 f.3 c fl#6a8cff|The most violent metal in water. The second is defined by it.
Ba|Barium|p|200,196,170|e|2|fz f.05 c tox fl#58e070|The green in fireworks.
La|Lanthanum|s|196,194,186|L|3|m2 c|Its name means to lie hidden. The first of the rare earths.
Ce|Cerium|s|184,178,164|L|2|m2 c sp|The spark in every lighter.
Pr|Praseodymium|s|182,190,150|L|3|m2 c|Its salts are leaf green.
Nd|Neodymium|s|188,180,190|L|3|m2 c|The strongest magnets in the world.
Pm|Promethium|s|170,190,196|L|0|m2 c gl d.00004:samarium|Named after the thief of fire. Almost none exists on Earth.
Sm|Samarium|s|194,188,170|L|3|m2 c na|Magnets that keep working when they are hot.
Eu|Europium|s|206,196,160|L|4|m2 c na lit#ff4a4a|The red in old television sets, and the glow in bank notes.
Gd|Gadolinium|s|186,190,188|L|3|m2 c na|Nothing swallows neutrons better.
Tb|Terbium|s|180,192,180|L|4|m2 c lit#6cff7a|The green on your screen.
Dy|Dysprosium|s|186,186,176|L|4|m2 c na|Its name means hard to get.
Ho|Holmium|s|196,190,172|L|4|m2 c|The most magnetic element there is.
Er|Erbium|s|206,180,186|L|3|m2 c|Pink. It carries the internet through glass threads.
Tm|Thulium|s|184,186,194|L|4|m2 c|The rarest of the rare earths that last.
Yb|Ytterbium|s|196,194,176|L|3|m2 c|The best clocks ever built count its light.
Lu|Lutetium|s|200,202,204|L|4|m1 c|The last and hardest of the rare earths.
Hf|Hafnium|s|166,170,176|t|3|m0 c ap na|Always found hiding inside zirconium. Control rods are made of it.
Ta|Tantalum|s|130,138,152|t|3|m0 c ap|No acid in the body can touch it, so it holds bones together.
W|Tungsten|s|108,112,118|t|2|m0 c ap lit#fff0c0|The highest melting point of any metal. Lamps glowed with it for a century.
Re|Rhenium|s|150,152,150|t|4|m0 c ap|One of the last stable elements to be found. It sits in jet engines.
Os|Osmium|s|120,136,160|t|4|m0 c ap tox|The densest thing there is. A bottle of it weighs as much as a child.
Ir|Iridium|s|214,214,206|t|4|m0 c ap|A thin layer of it marks the day the dinosaurs died.
Pt|Platinum|s|222,222,214|t|4|m0 c ap|Fallen kings were counted in it. Hydrogen and oxygen meet on it and turn to water.
Au|Gold|=||t|4||All the gold ever dug up would fit in a few swimming pools.
Hg|Mercury|=||t|l||Liquid metal. It drove hat makers mad.
Tl|Thallium|s|172,176,166|m|3|m3 c tox fl#50ff60|A poison without taste. Its flame is spring green.
Pb|Lead|s|92,96,110|m|1|m3 c tox sh|Heavy, soft and quietly poisonous. Radiation stops at it.
Bi|Bismuth|s|206,176,190|m|2|m4 c|Grows into rainbow stairs when it cools.
Po|Polonium|s|162,170,150|d|4|m3 rad gl d.00001:lead|A speck of it is deadly. Named after Marie Curie's homeland.
At|Astatine|s|88,74,84|h|0|rad gl d.003:bismuth|The whole Earth holds about a spoonful at any time.
Rn|Radon|g|160,220,170,70|o|g|c sink rad lit#9fff9f|Seeps out of the ground and gathers in cellars.
Fr|Francium|p|208,180,150|a|0|w10 c rad d.004:radium|Gone within minutes. No one has ever seen a lump of it.
Ra|Radium|s|214,226,200|e|4|m2 c rad gl d.00001:radon fl#ff5a5a|It made watches glow, and the people who painted them sick.
Ac|Actinium|s|184,206,226|A|4|m2 c rad gl d.00001:thorium|Glows pale blue in the dark.
Th|Thorium|s|128,132,126|A|3|m0 c rad|Neutrons turn it into fuel. There is more of it than uranium.
Pa|Protactinium|s|170,176,160|A|4|m1 c rad d.00002:uranium|Found between thorium and uranium, and of almost no use.
U|Uranium|=||A|4||Split it and it lights a city, or ends one.
Np|Neptunium|s|150,160,172|A|0|m2 c rad d.00005:plutonium|The first element beyond uranium.
Pu|Plutonium|=||A|0||Warm to the touch. One neutron is all it takes.
Am|Americium|s|196,192,180|A|0|m2 c rad n.00005 d.00004:neptunium|There is a little in many smoke detectors.
Cm|Curium|s|200,180,190|A|0|m2 c rad gl n.0002 d.0001:plutonium|Glows purple from its own heat. It powered instruments on Mars.
Bk|Berkelium|s|190,186,166|A|0|m2 c rad d.0002:californium|Named after the town where it was made.
Cf|Californium|s|182,190,200|A|0|m2 c rad n.004 d.0001:curium|Pours out neutrons. It finds oil and starts reactors.
Es|Einsteinium|s|150,190,230|A|0|m2 c rad gl d.0005:berkelium|First found in the dust of a hydrogen bomb.
Fm|Fermium|s|176,180,190|A|0|c rad d.001:californium|The heaviest that neutrons alone can build.
Md|Mendelevium|s|186,176,190|A|0|c rad d.0015:einsteinium|The first seventeen atoms of it were made one by one.
No|Nobelium|s|176,190,184|A|0|c rad d.002:fermium|Three laboratories argued over it for forty years.
Lr|Lawrencium|s|190,184,176|A|0|c rad d.002:mendelevium|The last of the actinides.
Rf|Rutherfordium|s|140,170,190|x|0|c rad gl d.0025:nobelium|The first of the superheavy elements.
Db|Dubnium|s|146,166,196|x|0|c rad gl d.0025:lawrencium|Named after a Russian town of physicists.
Sg|Seaborgium|s|152,162,202|x|0|c rad gl d.003:rutherfordium|Named after a man who was alive to read it.
Bh|Bohrium|s|158,158,208|x|0|c rad gl d.003:dubnium|Lasts about a minute.
Hs|Hassium|s|164,154,212|x|0|c rad gl d.0035:seaborgium|Named after the German state of Hesse.
Mt|Meitnerium|s|170,150,214|x|0|c rad gl d.0035:bohrium|Named after Lise Meitner, who explained how atoms split.
Ds|Darmstadtium|s|178,148,212|x|0|c rad gl d.004:hassium|Gone in seconds.
Rg|Roentgenium|s|188,148,206|x|0|c rad gl d.004:meitnerium|It would sit below gold in the table.
Cn|Copernicium|s|196,150,198|x|0|c rad gl d.004:darmstadtium|It may be a metal that wants to be a gas.
Nh|Nihonium|s|204,152,188|x|0|c rad gl d.0045:roentgenium|The first element found in Asia.
Fl|Flerovium|s|210,156,178|x|0|c rad gl d.0045:copernicium|Close to where physicists hope for lasting superheavies.
Mc|Moscovium|s|214,162,168|x|0|c rad gl d.005:nihonium|Named after the Moscow region.
Lv|Livermorium|s|216,170,158|x|0|c rad gl d.005:flerovium|Lives for a fraction of a second.
Ts|Tennessine|s|218,180,150|x|0|c rad gl d.0055:moscovium|The newest of all, found in 2010.
Og|Oganesson|s|222,192,150|x|0|c rad gl d.0055:livermorium|The end of the table. Only a handful of atoms were ever made.`.split('\n').map((l,i)=>{const [sym,name,ph,col,fam,at,fl,fact]=l.split('|'),F={};for(const f of fl.split(' ')){const q=/^(lit|fl)(#.+)$/.exec(f)||/^(w|fz|f|x|m|n|v|d)([\d.]+)(?::(\w+))?$/.exec(f);if(!q){if(f)F[f]=1}else if(q[1]==='d'&&q[3])F.into=[+q[2],q[3]];else F[q[1]]=q[2][0]==='#'?q[2]:+q[2]}return{z:i+1,sym,name,k:name.toLowerCase(),ph,col,fam,at,F,fact}});
/* neutrons: 1 swallowed, 2 stopped by weight alone */
const NSTOP=new Uint8Array(256),ATOMOF=[],LIT=[];
for(const a of ATOMS){const F=a.F;if(a.ph!=='='){const c=a.col.split(',').map(Number),p={s:S_,p:P_,l:Q_,g:G_}[a.ph],o={};if(F.c)o.c=1;if(F.ap)o.ap=1;if(F.f){o.f=F.f;o.b=F.fl==='#ffffff'?60:26}if(F.v)o.v=F.v;if(F.d)o.d=F.d;if(F.sink)o.sink=1;if(F.gl)o.glow=2;if(F.m)o.hot=['Molten element',[0,.0006,.003,.02,.08][F.m]];if(F.io)o.hot=['Poison gas',.05];if(F.rad)o.body='rad';else if(F.tox&&a.ph!=='s'&&a.ph!=='p'){o.body='toxic';o.haz=1}E(a.name,'Elements',p,c,o,a.fact)}ATOMOF[M[a.k]]=a;if(F.lit)LIT[M[a.k]]=[1,3,5].map(q=>parseInt(F.lit.slice(q,q+2),16));if(F.na)NSTOP[M[a.k]]=1;if(F.sh)NSTOP[M[a.k]]=2}
E('Molten element','Liquids',Q_,[255,140,60],{d:8,v:.35,haz:1,body:'lava',glow:1},'A melted element. It sets again as what it was.');
