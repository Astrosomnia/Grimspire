from px import *
# every part is drawn around its joint: TORSO around the hip (0,0), shoulder at (-3,-12); ARM around the shoulder,
# elbow (3,8), hand (14,11); THIGH around the hip, knee (-1,11); SHIN around the knee, sole at 12.
def torso():return Pic(100,96,50,62)
def arm():return Pic(48,44,14,12)
def thigh():return Pic(30,24,14,5)
def shin():return Pic(34,26,14,6)

# ---------------------------------------------------------------- ASH LEGION: a wall in armour
def ash():
    t=torso()
    # the squad's torn battle standard, worn as a cape
    cape=t.mask([(-7,-15),(-13,-11),(-18,-2),(-23,8),(-29,16),(-25,16),(-26,22),(-20,17),(-19,24),(-13,17),(-10,21),(-6,14),(-2,3),(-2,-12)]);t.fill(cape,'ox',0,3,bev=4,flat=.35)
    for a,b in(((-9,-9),(-20,15)),((-6,-6),(-13,15)),((-5,-2),(-8,13))):t.put(t.line([a,b],.9)&cape,R['ox'][0])
    for a,b in(((-11,-8),(-22,11)),((-7,-6),(-15,13))):t.put(t.line([a,b],.8)&cape,R['ox'][4])
    # furnace pack: two stubby stacks
    t.fill(t.mask([(-16,-24),(-12,-25),(-11,-8),(-16,-7)]),'iron',1,4);t.fill(t.mask([(-20,-21),(-17,-22),(-15,-7),(-19,-6)]),'iron',1,3)
    t.gpx([(-14,-19),(-14,-17),(-14,-15),(-14,-13)],255);t.gpx([(-13,-19),(-13,-17),(-13,-15),(-13,-13)],200)
    t.gpx([(-15,-25),(-14,-25),(-13,-25)],190)
    # barrel body, wide belt, heavy fauld
    t.fill(t.mask([(-7,-15),(5,-16),(10,-11),(10,-3),(7,2),(-6,2),(-9,-4)]),'steel',1,4,bev=5)
    t.fill(t.mask([(1,-13),(8,-13),(11,-8),(9,-3),(3,-3)]),'steel',2,5,bev=3)
    t.gpx([(7,-10),(7,-9),(7,-8),(7,-7)],255);t.gpx([(6,-9),(8,-9)],200)
    for pts in([(-7,1),(-1,1),(-2,9),(-8,8)],[(4,1),(9,0),(11,8),(5,9)],[(-2,1),(5,1),(4,11),(1,14),(-2,11)]):t.fill(t.mask(pts),'steel',1,4,bev=2.5)
    m=t.mask([(0,2),(4,2),(3,11),(1,13),(-1,10)]);t.fill(m,'ox',1,4,bev=2,ink=False)
    t.fill(t.mask([(-8,-2),(9,-2),(9,1),(-8,1)]),'iron',1,4,bev=2);t.fill(t.mask([(3,-3),(7,-3),(7,2),(3,2)]),'iron',3,5,bev=2)
    # the far shoulder, set back behind the chest
    t.fill(t.mask([(6,-16),(12,-15),(14,-12),(13,-9),(8,-9)]),'steel',1,3,bev=2.5)
    # high gorget
    t.fill(t.mask([(-4,-18),(7,-18),(8,-13),(-5,-13)]),'iron',1,4,bev=2)
    # helm: a low visored bucket with blades swept back like a crown knocked flat
    for pts in([(-1,-34),(-18,-41),(-6,-29)],[(-2,-31),(-20,-34),(-6,-26)],[(-2,-28),(-17,-27),(-4,-22)]):t.fill(t.mask(pts),'steel',1,4,bev=2)
    t.fill(t.mask([(-5,-29),(-2,-34),(4,-35),(9,-32),(11,-27),(11,-22),(8,-18),(1,-18),(-5,-21)]),'steel',1,5,bev=5)
    t.fill(t.mask([(3,-24),(13,-25),(12,-19),(9,-15),(4,-17)]),'steel',2,5,bev=2.5)
    t.fill(t.mask([(1,-30),(12,-29),(13,-25),(1,-25)]),'dark',0,1,bev=1.5,ink=False)
    t.glow(t.mask([(3,-28),(12,-27.4),(12,-26),(4,-26)]),255);t.gpx([(3,-27)],170)
    t.px([(6,-22),(8,-22),(10,-22),(7,-20),(9,-20)],'#15121c')
    # shoulders: the silhouette. The far one peeks out in front, the near one sits over the arm
    a=arm()
    a.fill(a.mask([(-4,2),(4,2),(6,9),(1,12),(-4,8)]),'iron',1,3,bev=3)
    a.fill(a.mask([(0,6),(5,5),(13,7),(14,13),(4,15),(-1,12)]),'steel',1,5,bev=4)
    a.put(a.line([(1,13),(12,11.6)],1.),R['ox'][3]);a.fill(a.mask([(-2,6),(3,5),(3,14),(-1,13)]),'steel',2,5,bev=2)
    a.fill(a.mask([(12,6),(17,8),(19,10),(18,13),(13,14)]),'iron',1,4,bev=2);a.put(a.line([(15,11),(18,11)],.8),R['iron'][0])
    # three lames, each lapping the one below, with a blade standing off the top
    a.fill(a.mask([(-9,1),(6,1),(5,7),(-2,9),(-9,6)]),'steel',0,3,bev=2.5)
    a.fill(a.mask([(-11,-3),(8,-3),(8,2),(0,5),(-11,3)]),'steel',1,4,bev=2.5)
    a.fill(a.mask([(-9,-7),(-14,-13),(-5,-11)]),'steel',2,4,bev=2)
    a.fill(a.mask([(-12,-3),(-10,-8),(-4,-11),(2,-10),(7,-6),(9,-1),(1,1),(-11,1)],True),'steel',1,5,bev=5)
    a.put(a.line([(-10,0),(0,1),(8,-1)],1.,True),R['ox'][3]);a.px([(-8,3),(-4,4),(0,4),(4,3),(-6,7),(-1,8)],'#a49dac')
    th=thigh();th.fill(th.mask([(-6,-1),(5,-1),(6,6),(4,12),(-6,12),(-7,5)]),'steel',1,4,bev=4);th.fill(th.mask([(-6,8),(5,8),(5,13),(-5,13)]),'steel',2,5,bev=2.5)
    s=shin();s.fill(s.mask([(-5,0),(5,0),(6,8),(-6,8)]),'steel',1,4,bev=4);s.fill(s.mask([(-1,-2),(4,-2),(5,6),(1,8)]),'steel',2,5,bev=2);s.fill(s.mask([(-7,8),(4,7),(6,12),(-7,12)]),'steel',1,4,bev=2.5);s.fill(s.mask([(4,8),(9,9),(11,12),(4,12)]),'steel',1,4,bev=2)
    return t,a,th,s

# ---------------------------------------------------------------- NEON CHOIR: a tuning fork with a broadcast for a halo
def choir():
    t=torso()
    # the horns: three brass-less trumpets fanned behind the head
    def horn(x0,y0,x1,y1,r):
        t.fill(t.line([(-5,-19),(x0,y0)],2.2),'chrome',1,3,bev=1.5)
        dx,dy=x1-x0,y1-y0;n=np.hypot(dx,dy);ux,uy=dx/n,dy/n
        t.fill(t.mask([(x0-uy*1.2,y0+ux*1.2),(x1-uy*r,y1+ux*r),(x1+uy*r,y1-ux*r),(x0+uy*1.2,y0-ux*1.2)]),'chrome',1,5,bev=3)
        lip=t.line([(x1-uy*r,y1+ux*r),(x1+uy*r,y1-ux*r)],1.5);t.fill(lip,'chrome',3,5,bev=1,ink=False);t.glow(t.line([(x1-uy*(r-1.6),y1+ux*(r-1.6)),(x1+uy*(r-1.6),y1-ux*(r-1.6))],.9),235)
    horn(-10,-23,-20,-24,4.2);horn(-9,-28,-17,-36,4.4);horn(-4,-31,-6,-43,4.4)
    # slim pack and cables
    t.fill(t.mask([(-13,-18),(-9,-19),(-8,-6),(-12,-5)]),'chrome',1,4,bev=2.5);t.glow(t.mask([(-11.4,-15),(-10,-15),(-10,-9),(-11.4,-9)]),255)
    # narrow coat, split at the front, straight to the shin
    c=t.mask([(-6,-14),(-8,-4),(-9,8),(-12,20),(-7,18),(-5,21),(-1,18),(0,6),(1,-2),(2,-14)]);t.fill(c,'navy',0,4,bev=4,flat=.3)
    for a,b in(((-5,-6),(-8,17)),((-3,-3),(-4,17))):t.put(t.line([a,b],.8)&c,R['navy'][0])
    t.put(t.line([(-6,-6),(-10,16)],.8)&c,R['navy'][4])
    # wasp body
    t.fill(t.mask([(-4,-15),(5,-15),(6,-9),(4,-2),(4,2),(-3,2),(-3,-3),(-5,-9)]),'chrome',1,4,bev=3.5)
    t.fill(t.mask([(1,1),(5,0),(6,10),(5,18),(2,16)]),'navy',1,4,bev=2,flat=.3)
    t.glow(t.mask([(3,-12),(4.2,-12),(4.2,-5),(3,-5)]),255);t.gpx([(2,-1),(3,-1)],200)
    # long neck, faceless egg, one slit
    t.fill(t.mask([(-1,-22),(3,-22),(3,-14),(-2,-14)]),'dark',1,4,bev=2);t.px([(0,-20),(1,-20),(2,-20),(0,-18),(1,-18),(2,-18),(0,-16),(1,-16),(2,-16)],'#56647c')
    t.fill(t.mask([(-5,-29),(-4,-35),(1,-38),(6,-36),(8,-31),(7,-25),(4,-20),(0,-21),(-4,-24)],True),'chrome',1,5,bev=6)
    t.glow(t.mask([(5,-35),(6.4,-35),(6.4,-23),(5,-23)]),255)
    t.fill(t.disc(-2,-29,1.8),'chrome',1,3,bev=1.5);t.gpx([(-2,-29)],220)
    t.fill(t.mask([(-6,-16),(0,-18),(6,-16),(6,-13),(-6,-12)]),'navy',2,5,bev=2)
    a=arm()
    a.fill(a.mask([(-2,-1),(2,-1),(5,7),(2,9),(0,7)]),'chrome',1,4,bev=2);a.fill(a.mask([(1,7),(4,6),(13,9),(13,12),(4,11)]),'chrome',1,5,bev=2);a.fill(a.disc(3,8,2.1),'chrome',2,4,bev=2);a.gpx([(3,8)],255)
    a.glow(a.mask([(6,8.6),(11,10),(11,10.8),(6,9.6)]),230);a.fill(a.mask([(12,9),(16,9),(17,11),(15,13),(12,12)]),'chrome',2,5,bev=1.5)
    a.fill(a.mask([(-5,-2),(-2,-4),(3,-3),(4,2),(0,4),(-4,3)]),'navy',2,5,bev=3)
    th=thigh();th.fill(th.mask([(-3,-1),(2,-1),(1,11),(-3,11)]),'chrome',1,3,bev=2)
    s=shin();s.fill(s.mask([(-2,1),(2,1),(1,9),(-2,9)]),'chrome',1,4,bev=2);s.fill(s.disc(0,0,2.6),'chrome',2,5,bev=2);s.gpx([(0,-1),(0,0),(0,1)],255);s.fill(s.mask([(-3,9),(2,8),(9,12),(-1,12)]),'chrome',1,4,bev=1.5)
    return t,a,th,s

# ---------------------------------------------------------------- THE HOLLOW: bent double under a crook and a lantern
def hollow():
    t=torso()
    # rags: a mound over the back, falling in heavy torn panels
    b=t.mask([(4,-20),(-3,-25),(-10,-25),(-17,-19),(-21,-10),(-23,0),(-27,10),(-24,11),(-26,19),(-21,14),(-20,23),(-15,15),(-13,22),(-9,14),(-6,19),(-4,10),(0,2),(3,-8)]);t.fill(b,'sack',0,4,bev=6,flat=.45)
    for a,c in(((-15,-17),(-22,8)),((-11,-15),(-17,14)),((-6,-12),(-10,13)),((-9,-20),(-18,-6))):t.put(t.line([a,c],.9)&b,R['sack'][0])
    for a,c in(((-17,-14),(-23,6)),((-12,-12),(-18,11)),((-8,-8),(-12,12))):t.put(t.line([a,c],.8)&b,R['sack'][4])
    # the crook: up out of the hump, over the head, lantern swinging out front
    crook=[(-12,-8),(-14,-22),(-14,-35),(-8,-44),(3,-48),(15,-47),(23,-43)];t.fill(t.line(crook,2.4,True),'wood',1,4,bev=1.6)
    t.put(t.line([(-12.4,-24),(-10.8,-25)],.9),R['bone'][3]);t.put(t.line([(-12.4,-27),(-10.6,-28)],.9),R['bone'][3])
    # skull charm on the crook
    t.put(t.line([(23,-43),(23,-38)],1.),R['iron'][4])
    t.fill(t.mask([(20,-39),(26,-39),(28,-36),(18,-36)]),'iron',2,5,bev=1.5);t.fill(t.mask([(19,-36),(27,-36),(26,-27),(20,-27)]),'iron',1,3,bev=1.5);t.fill(t.mask([(19,-27),(27,-27),(26,-25),(20,-25)]),'iron',2,4,bev=1)
    t.glow(t.mask([(20,-35),(26,-35),(25.4,-28),(20.6,-28)]),215)
    m=t.line([(23,-35),(23,-28)],.8);t.put(m,R['iron'][1]);t.e[m]=0
    # sunken chest wrapped in cord
    t.fill(t.mask([(-6,-13),(6,-13),(8,-6),(6,2),(-6,2)]),'dark',1,4,bev=3)
    for y in(-9,-6,-3):t.put(t.line([(-4,y),(7,y-1)],.9),R['bone'][2])
    f=t.mask([(1,0),(7,-1),(9,8),(7,7),(6,14),(4,9),(1,13)]);t.fill(f,'sack',1,4,bev=2.5,flat=.4)
    t.fill(t.mask([(-7,0),(7,-1),(7,1),(-7,3)]),'wood',1,4,bev=1.5)
    # the head hangs low and forward: a deep hood with a drip of a peak
    h=t.mask([(-6,-21),(-4,-29),(3,-33),(10,-32),(15,-27),(16,-20),(12,-14),(7,-12),(0,-12),(-6,-15)],True);t.fill(h,'sack',1,5,bev=6,flat=.2)
    t.fill(t.mask([(7,-29),(12,-28),(15,-22),(12,-16),(7,-18)],True),'dark',0,0,bev=2,ink=False)
    t.gpx([(9,-25),(9,-24),(9,-23),(12,-24),(12,-23),(12,-22)],255);t.gpx([(9,-22),(12,-21)],150)
    t.put(t.line([(-1,-28),(4,-17)],.8)&h,R['sack'][1]);t.put(t.line([(2,-31),(6,-28)],.8)&h,R['sack'][5])
    t.fill(t.mask([(-8,-16),(2,-13),(9,-10),(5,-7),(-6,-9)]),'sack',2,5,bev=2.5)
    a=arm()
    a.fill(a.mask([(-3,-1),(3,-1),(5,8),(1,10),(-2,6)]),'sack',1,4,bev=2.5);a.fill(a.mask([(1,6),(6,6),(14,9),(13,12),(4,12)]),'bone',1,4,bev=2)
    for x in(5,8,11):a.put(a.line([(x,6),(x-1,12)],.8)&(a.a),R['bone'][1])
    a.fill(a.mask([(12,8),(16,9),(18,12),(14,14),(12,12)]),'dark',2,4,bev=1.5)
    sl=a.mask([(-6,-2),(-2,-5),(4,-4),(6,3),(8,9),(4,8),(4,13),(0,8),(-3,11),(-5,5)]);a.fill(sl,'sack',1,5,bev=4,flat=.3);a.put(a.line([(0,-1),(1,7)],.8)&sl,R['sack'][1])
    th=thigh();th.fill(th.mask([(-4,-1),(3,-1),(2,12),(-4,12)]),'dark',1,4,bev=2.5)
    for y in(3,6,9):th.put(th.line([(-4,y),(3,y+1)],.9)&th.a,R['sack'][3])
    s=shin();s.fill(s.mask([(-3,0),(3,0),(2,9),(-3,9)]),'sack',1,3,bev=2.5)
    for y in(2,5,8):s.put(s.line([(-3,y+1),(3,y)],.9)&s.a,R['bone'][2])
    s.fill(s.mask([(-4,9),(3,8),(6,10),(6,12),(-4,12)]),'sack',0,3,bev=1.5);s.px([(7,11),(8,12),(7,12),(6,12),(4,12)],R['bone'][3])
    return t,a,th,s

# ---------------------------------------------------------------- HALO GUARD: a statue that got down off its plinth
def halo():
    t=torso()
    # wings: folded high behind the shoulders, every feather a plate with a gold edge
    F=[(-10,-27,-31,-9,3.6),(-10,-24,-31,0,3.7),(-10,-21,-29,8,3.7),(-9,-18,-25,14,3.6),(-8,-16,-20,19,3.4)]
    for x0,y0,x1,y1,w in F:
        n=np.hypot(x1-x0,y1-y0);ux,uy=(x1-x0)/n,(y1-y0)/n;at=lambda a,b:(x0+ux*n*a-uy*w*b,y0+uy*n*a+ux*w*b)
        t.fill(t.mask([at(0,-.8),at(.7,-.9),at(1,0),at(.8,.75),at(0,.8)]),'cream',1,4,bev=2.2,flat=-.2)
        t.put(t.line([at(.78,-.55),at(.99,0),at(.82,.5)],1.),R['gold'][3])
    t.fill(t.mask([(-6,-14),(-13,-13),(-18,-20),(-19,-29),(-15,-34),(-10,-31),(-7,-24)],True),'cream',2,5,bev=5)
    t.put(t.line([(-8,-18),(-13,-20),(-15,-28),(-14,-32)],1.1,True),R['gold'][3])
    # halo: an upright ring behind the head, broken nowhere
    rg=t.disc(2,-31,11.6)&~t.disc(2,-31,9.7);o=ndi.binary_dilation(rg)&~rg;t.c[o&~t.a]=INK;t.a|=o;t.glow(rg,255)
    # robe: straight, heavy, floor length at the back
    r=t.mask([(-7,-13),(-8,0),(-10,10),(-12,21),(-1,21),(0,8),(1,-4),(1,-13)]);t.fill(r,'cream',1,4,bev=4,flat=.35)
    for a,b in(((-5,-2),(-8,20)),((-3,0),(-4,20))):t.put(t.line([a,b],.9)&r,R['cream'][1])
    t.put(t.line([(-12,20),(-1,20)],1.3)&r,R['gold'][3])
    # breastplate
    t.fill(t.mask([(-6,-15),(6,-16),(9,-10),(7,-2),(6,2),(-5,2),(-7,-6)]),'cream',2,5,bev=5)
    t.put(t.line([(-3,-3),(3,-2),(8,-6)],1.1,True),R['gold'][3]);t.fill(t.mask([(-6,-1),(7,-1),(7,2),(-6,2)]),'gold',2,5,bev=1.6)
    t.gpx([(6,-12),(6,-11),(6,-10),(6,-9),(5,-11),(7,-11)],255)
    f=t.mask([(1,2),(7,2),(8,16),(5,20),(2,16)]);t.fill(f,'cream',2,5,bev=2.5,flat=.3);t.put(t.line([(4.5,9),(5,16)],1.1),R['gold'][3]);t.px([(4,5),(5,5),(3,6),(6,6),(4,7),(5,7)],R['gold'][3])
    # helm: smooth, long, blindfolded in gold. They never look up
    t.fill(t.mask([(-2,-20),(6,-20),(6,-14),(-3,-14)]),'gold',1,4,bev=2)
    t.fill(t.mask([(-5,-27),(-3,-34),(2,-37),(7,-35),(9,-29),(9,-23),(6,-18),(0,-18),(-5,-21)],True),'cream',2,5,bev=5.5)
    t.fill(t.mask([(-5,-30),(9,-30),(10,-26),(-5,-26)]),'gold',2,5,bev=2);t.put(t.line([(2,-38),(3,-31)],1.4),R['gold'][4])
    t.px([(6,-22),(6,-21),(6,-20),(8,-22),(8,-21)],'#6b5550')
    a=arm()
    a.fill(a.mask([(-2,0),(3,0),(5,7),(2,10),(-2,7)]),'dark',2,4,bev=2.5);a.fill(a.mask([(1,6),(6,5),(14,8),(14,12),(4,13)]),'cream',2,5,bev=3);a.put(a.line([(12,8),(12,12)],1.4),R['gold'][3]);a.put(a.line([(4,6),(3,12)],1.2),R['gold'][3])
    a.fill(a.mask([(13,8),(17,9),(18,11),(16,14),(13,12)]),'dark',2,5,bev=1.5)
    a.fill(a.mask([(-6,-1),(-4,-6),(1,-7),(5,-4),(6,2),(2,5),(-4,5)],True),'cream',2,5,bev=5);a.put(a.line([(-6,2),(-1,4.6),(5,2.4)],1.2,True),R['gold'][3]);a.put(a.line([(-3,-5),(0,-1)],1.),R['gold'][4])
    th=thigh();th.fill(th.mask([(-4,-1),(3,-1),(3,11),(-4,11)]),'cream',1,4,bev=3);th.put(th.line([(-4,10),(3,10)],1.2),R['gold'][2])
    s=shin();s.fill(s.mask([(-3,0),(4,0),(3,9),(-3,9)]),'cream',2,5,bev=3);s.fill(s.mask([(-2,-2),(3,-2),(4,2),(0,4),(-3,2)]),'gold',2,5,bev=2);s.fill(s.mask([(-4,9),(3,8),(9,11),(9,12),(-4,12)]),'cream',1,4,bev=1.5)
    return t,a,th,s
ALL=[('Ash Legion','#ff2e88',ash),('Neon Choir','#2ee6ff',choir),('The Hollow','#97eb6a',hollow),('Halo Guard','#ffd23f',halo)]
