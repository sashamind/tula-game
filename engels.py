def engels():
 # Stationing from the straight run between the hotel and the factory.
 road=next(p for i,t,p in ways if i=='860566374')
 x,y=road[5]
 angle=atan2(road[6][1]-y,road[6][0]-x)
 u,v=cos(angle),sin(angle)
 def xy(s,d):return x+s*u-d*v,y+s*v+d*u
 def B(s,d,z,w,b,h,c):box(*xy(s,d),z,w,b,h,c,angle)
 def solid(s,d,width,depth):
  corners=[xy(s+i*width/2,d+j*depth/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
  blocks.append(corners+corners[:1])
 def street_sign(s,d,z,text,width,height,color):
  X,Y=xy(s,d)
  street_angle=-atan2(.54,.842)
  west=(27.5-X)*cos(street_angle)-(Y-17.5)*sin(street_angle)
  south=(X-27.5)*sin(street_angle)+(17.5-Y)*cos(street_angle)
  plaque(west,south,z,text,width,angle-street_angle,color,height)
 concrete='bcb8ad';metal='47494a'
 # Paved platform by the hotel, then a tree verge interrupted by the factory access.
 # The street bends at the hotel. Follow the railing instead of extending
 # the straight factory axis over the tram lane.
 edge=json.load(open('world/limits.json'))['maxWest']+.62
 for start,end,inside in [(21,68,199.7),(68,96,202.4)]:
  tile((inside+edge)/2,(start+end)/2,.151,edge-inside,end-start,.025,concrete)
  for station in range(start,end):
   tile(edge,station+.5,.151,.15,.985,.12,['aaa8a1','d3cec1'][station%2])
 for lo,hi,d,depth,green in [

  (-29,52,7.65,.9,True),(79,173,6.6,2.1,True),
  (-51,47,-6.15,2.15,True),(57,157,-6.15,2.15,True),
 ]:
  B((lo+hi)/2,d,.151,hi-lo,depth,.025,'76964c' if green else concrete)
  curb=d-(depth/2 if d>0 else -depth/2)
  for j in range(ceil(hi-lo)):
   stride=(hi-lo)/ceil(hi-lo)
   B(lo+(j+.5)*stride,curb,.151,stride-.016,.15,.12,['aaa8a1','d3cec1'][j%2])
 for lo,hi,d,w in [(-54,53,10.65,5.9),(79,173,9.3,2.65),(-51,47,-8.4,2.35),(57,157,-8.4,2.35)]:
  B((lo+hi)/2,d,.156,hi-lo,w,.036,concrete)
 # Use the same tree geometry as the rest of the city, with whitewashed trunks.
 seed=random.getstate()
 for lo,hi in [(-26,49),(85,169)]:
  for s in range(lo,hi,7):
   d=(7.55 if s<52 else 6.75)+.14*sin(s)
   tree(*xy(s,d),max_radius=2.1)
   disk(*xy(s,d),.177,.234,.89,'c6c1af',6)
 random.setstate(seed)
 # Bicycle hoops, low stone bollards and the address on the blind end of NOIR.
 for j in range(9):
  s=-53+j*.55
  for ds in [-.19,.19]:B(s+ds,9.1,.19,.042,.065,.66,metal)
  B(s,9.1,.84,.42,.065,.055,metal)
 solid(-50.8,9.1,4.85,.13)
 for s in [-46,-43,-40,-37,-34,-31]:
  for j in range(5):
   disk(*xy(s,8.52),.19+.051*j,.29*sqrt(1-(j/5)**2),.052,'898b8c',10)
 street_sign(55.1,13.55,3.54,'Ф. Энгельса, 1',2.24,.39,'303641')
 # Slender lamps and two contact lines above the existing tram tracks.
 for s in [-54,-19,18,55,92,129,166]:
  for side in [-1,1]:
   d=side*7.7
   disk(*xy(s,d),.17,.145,7.48,metal,8)
   B(s,d-side*.73,7.53,.1,1.49,.095,metal)
   B(s,d-side*1.41,7.45,.32,.54,.11,'e6dfc8')
  B(s,0,6.35,.03,15.4,.035,metal)
 for d in [-1.6,1.6]:
  for s in range(-54,166,37):
   for j in range(8):
    def wire(k,offset):
     return (*xy(s+k*37/8,d+offset),6.35-.22*sin(pi*k/8))
    face([wire(j,-.024),wire(j,.024),wire(j+1,.024),wire(j+1,-.024)],metal)
 flush('Энгельса • Тротуары, остановки и контактная сеть')
 # Twin entrance lanes between NOIR and Oktava.
 for s in [64,73]:
  B(s,12,.17,4.45,7.1,.035,'aaa39a')
  B(s-2.05,13,.2,.4,.5,.92,'dd612c')
  B(s,13,1.01,4.1,.13,.105,'eee8df')
  for j in range(6):B(s-1.7+j*.68,13,1.008,.26,.14,.109,'ce4b39')
  B(s+2.03,13,.2,.13,.17,.82,metal)
  p=[xy(s+ds,13+dd) for ds,dd in [(-2.11,-.07),(2.11,-.07),(2.11,.07),(-2.11,.07)]]
  blocks.append(p+p[:1])
 # Pedestrian route passes between the two barriers.
 for s in [66.65,70.3]:
  B(s,13,.2,.39,.39,1.42,metal)
  B(s,12.79,1.17,.29,.052,.23,'7195a2')
  B(s,12.75,1.07,.21,.043,.045,'d5dfaf')
  solid(s,13,.39,.39)
 B(77,14,.2,2.5,2.8,2.45,'96999b')
 B(77,12.58,1.2,1.71,.12,1.09,'59717a')
 B(77,14,2.65,2.82,3.12,.13,metal)
 solid(77,14,2.5,2.8)
 street_sign(77,12.54,3.15,'ОКТАВА',2.75,.65,'bf372c')
 for j in range(11):
  B(75.84+j*.23,12.583,.22,.035,.05,.91,'747b81')
 for s in [76.15,77,77.85]:B(s,12.48,1.15,.064,.08,1.23,'ddd9ce')
 for z in [1.15,2.32]:B(77,12.48,z,1.76,.08,.063,'ddd9ce')
 for j in range(33):B(78.32+j*.19,12.76,.2,.082,.12,2.02,'72452f')
 for z in [.48,1.93]:B(81.35,12.8,z,6.24,.12,.08,'643f30')
 solid(81.35,12.76,6.24,.12)
 for j,c in enumerate(['ae654a','dad1bc','d69953','577298','b94a48','7974a0']):
  B(79+j*.73,12.55,.97,.66,.08,.91,c)
  B(79+j*.73,12.49,1.55,.47,.03,.044,'efe7d2')
 flush('Энгельса • Проходная Октавы')
