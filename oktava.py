def oktava(p):
 a=atan2(p[7][1]-p[1][1],p[7][0]-p[1][0])
 u,v=cos(a),sin(a);L=dist(p[1],p[7]);W=dist(p[0],p[1])
 def xy(s,d):return p[1][0]+s*u-d*v,p[1][1]+s*v+d*u
 def pt(s,d,z):return (*xy(s,d),z)
 def B(s,d,z,w,b,h,c):box(*xy(s,d),z,w,b,h,c,a)
 def solid(s,d,w,b):
  blocks.append([xy(s+i*w/2,d+j*b/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]])
 def rod(A,B,r,c):
  x=Vector(pt(*A));y=Vector(pt(*B));t=(y-x).normalized()
  f=t.orthogonal().normalized()*r;g=t.cross(f)
  ring=[f+g,f-g,-f-g,-f+g]
  for j in range(4):face([tuple(x+ring[j-1]),tuple(y+ring[j-1]),tuple(y+ring[j]),tuple(x+ring[j])],c)
 def sign(s,d,z,text,width,color,turn=0):
  curve=bpy.data.curves.new('Октава','FONT')
  curve.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf',check_existing=True)
  curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.extrude=.01
  obj=bpy.data.objects.new('ОКТАВА • '+text,curve);S.collection.objects.link(obj)
  obj.location=pt(s,d,z);obj.rotation_euler=(pi/2,0,a+pi+turn)
  bpy.context.view_layer.update();k=width/max(obj.dimensions.x,.01);obj.scale=(k,k,k)
  curve.materials.append(M[color]);bpy.context.view_layer.objects.active=obj
  obj.select_set(True);bpy.ops.object.convert(target='MESH');obj.select_set(False)
 brick='984c39';tower='904834';white='f6efdb';black='282e36';orange='f47125';steel='454955';wood='c8874c'
 def glazing(s,d,z,w,h,n,rows=3,side=1):
  B(s,d+side*.065,z,w,.16,h,black)
  for j in range(n):
   B(s+w*((j+.5)/n-.5),d+side*.16,z+.09,w/n-.086,.055,h-.18,['3b5366','52697d','698498','405265'][(int(s)+j+int(z))%4])
  for j in range(1,rows):B(s,d+side*.22,z+h*j/rows,w,.08,.08,black)
  B(s,d+side*.18,z-.095,w+.13,.34,.11,steel)
 # Industrial hall and the street elevation.
 # Recessed second floor. Lower storey extends to the original courtyard line.
 for lo,hi,front in [(0,32,0),(32,78,-11),(78,L,0)]:
  mid=(lo+hi)/2
  B(mid,(front-W)/2,0,hi-lo,W+front,19.5,brick)
  B(mid,(front-W)/2,19.5,hi-lo,W+front+.22,.24,steel)
  B(mid,(front-W)/2,19.74,hi-lo-.36,W+front-.4,.07,'77787a')
 B(55,-5.5,0,46,11,5.48,brick)
 B(55,-5.5,5.48,46,11,.055,'827f77')
 for j in range(46):
  for k in range(11):
   B(32.5+j,-.5-k,5.535,.982,.982,.029,['b1aca4','aaa8a3','b9b6ae','a8a6a2'][(j*19+k+j*k)%4])
 B(55,-10.98,5.54,46,.18,13.96,'eee6d6')
 for j in range(10):
  s=34.3+4.6*j
  glazing(s,-10.86,5.64,3.98,4.27,4)
  for f in range(2):glazing(s,-10.86,11.75+4.13*f,3.66,2.57,4)
  if j in [1,2,6,9]:
   B(s-2.21,-10.83,6.1,.25,.09,7+j*.48,'d65b47')
   B(s-1.42,-10.82,10.48,.88,.09,.96,'cf5247')
 # Open stair throat beside the tower, low parapet with a counter on the yard side.
 B(33.18,.72,5.32,2.34,1.45,.24,orange)
 B(34.34,.68,5.55,.085,1.37,1.06,orange)
 B(56.15,-.11,5.56,43.7,.26,.95,'50443d')
 B(56.15,-.25,6.51,43.7,.57,.09,wood)
 for j in range(39):
  s=34.7+j*1.1
  rod((s,-.26,5.92),(s,-.54,6.5),.033,orange)
 for s in [37,45,53,70,75]:
  B(s,-.9,5.57,3.3,.62,.41,'65422c')
  for j in range(4):B(s,-.68-.15*j,5.98,3.3,.135,.063,wood)
 # Slatted counters near the glazing.
 for s in [45,62]:
  for j in range(8):B(s,-9.2,5.58+.14*j,4.45,2.1,.126,'54392d')
  B(s,-9.2,6.7,4.63,2.29,.1,'b89267')
  for x0 in [-2.15,2.15]:
   for d0 in [-10.17,-8.23]:B(s+x0,d0,6.79,.084,.084,1.69,black)
  for j in range(21):B(s-2.24+.224*j,-9.2,8.48,.127,2.56,.072,'885c3c')
 # End mural, nested linework and the microphone emblem.
 for j in range(8):
  radius=4.98-j*.4
  for k in range(32):
   def corner(m):
    t=m*pi/16
    return (77.94,-5.5+radius*cos(t),12.4+radius*sin(t)+1.4*(1 if sin(t)>=0 else -1))
   rod(corner(k),corner(k+1),.038,white)
 B(77.9,-5.5,11.35,.11,1.43,2.95,white)
 B(77.89,-5.5,9.95,.13,.21,1.5,white)
 B(77.89,-5.5,9.88,.13,1.85,.15,white)
 flush('ОКТАВА • Веранда второго этажа')
 # Open steelwork and a partial canopy. Keep the route below it visible in play.
 for s in [52,58,64,70]:
  B(s,-2,5.55,.17,.17,4.62,orange)
  for z in [9.56,10.23]:rod((s,-10.82,z),(s,-2,z),.072,orange)
  for j in range(12):
   rod((s,-2-j*.735,9.56+.67*(j%2)),(s,-2-(j+1)*.735,10.23-.67*(j%2)),.039,orange)
 for j in range(9):B(61,-2.16-j*1.04,10.27,18.42,.12,.12,orange)
 for j in range(24):B(61,-2.16-j*.37,10.4,18.42,.31,.06,'865639')
 flush('ОКТАВА • Навес веранды')
 for s in [35,41,47,51,57,63,69,75]:
  for j in range(14):
   def bulb(k):return (s+k*.12,-.1-k*.755,9.91-.97*sin(pi*k/14))
   rod(bulb(j),bulb(j+1),.016,black)
   m,n,z=bulb(j)
   B(m,n,z-.144,.128,.128,.159,'ffdb8d')
 flush('ОКТАВА • Гирлянды веранды')
 for j in range(33):
  s=(j+.5)*L/33
  for f in range(5):
   glazing(s,-W,.5+3.84*f,4.62,3.74 if j<9 and f==0 else 3.01,4,3,-1)
  B(s-2.85,-W-.2,.1,.79,.53,19.41,'a65339')
  if j>=9:
   for z in [3.58,7.42,11.26,15.1,18.94]:
    B(s,-W-.061,z,L/33-.81,.13,.69,'aaa38e')
  if s>=80.3 or s<12:
   for f in range(5):glazing(s,0,.7+3.8*f,4.4,2.77,4)
 for j in range(7):
  for f in range(5):
   B(-.07,-3-j*5.6,.64+f*3.8,.18,4.32,2.83,black)
   for k in range(4):B(-.17,-4.59-j*5.6+k*1.06,.75+f*3.8,.06,.98,2.57,'526a7a')
 for j in range(12):
  s=8+j*15.8
  for d in [-14,-28]:
   B(s,d,19.81,10.4,3.4,.51,black)
   for k in range(8):B(s-4.55+1.3*k,d,20.32,1.18,3.14,.08,'8295a1')
  B(s,-20,19.81,2.6,2.1,1.35,'555861')
  B(s,-20,21.16,2.84,2.32,.16,'a4a39c')
 flush('ОКТАВА • Завод и фонари кровли')
 # Courtyard elevation, stair tower and industrial sash windows.
 for s in [35,43,54,63,69.2]:
  glazing(s,0,.23,5.25 if s==54 else 3.8,5.27,4,4)
 B(22,0,0,20,5,23.5,tower);solid(22,1.25,20,2.5)
 B(22,0,23.5,20.24,5.25,.25,steel)
 for f in range(5):
  glazing(27.5,2.5,.9+4.58*f,2.16,2.84 if f<4 else 1.94,2,2)
 for j in range(130):
  B(22,2.512,.15+j*.179,19.94,.035,.02,'ad634d')
 for rad,start,stop in [(9.55,-1.56,1.56),(8.21,-.05,1.56),(6.9,-1.54,1.19)]:
  def arc(t,r):return pt(12.04+r*cos(t),2.57,11.67+r*sin(t))
  for j in range(36):
   t=start+(stop-start)*j/36;h=t+(stop-start)/36
   face([arc(t,rad),arc(t,rad-.77),arc(h,rad-.77),arc(h,rad)],white)
 for j in range(4):
  B(63+2*j,5.48,.2,1.46,1.08,.67,wood)
  B(63+2*j,5.48,.87,1.34,.97,.08,'678046')
  for k in range(6):
   disk(*xy(62.5+2*j+.19*k,5.48+.18*sin(k)),.95,.16,.17+.18*cos(k)**2,'749341',6)
 solid(66,5.48,7.5,1.14)
 for j in range(41):
  B(55,.032,.18+j*.13,45.95,.022,.018,'ac6048')
 flush('ОКТАВА • Башня и витражи')
 for f in range(5):sign(30.42,2.65,2.1+f*4.58,str(f+1),1.18,white)
 # Coffee entrance on the left end of the veranda, facing the yard.
 cafe=85.6-13.25
 B(cafe,.18,.17,2.38,.26,3.15,black)
 for side in [-1,1]:
  B(cafe+side*.56,.335,.34,1.02,.08,2.76,'456270')
  B(cafe+side*.13,.43,1.22,.055,.07,.63,white)
 B(cafe,.34,3.48,5.08,.38,1.46,'165BFF')
 B(cafe,.34,4.94,5.12,.42,.055,white)
 flush('ОКТАВА • Вход в кофейню Волна')
 sign(cafe,.56,4.21,'ВОЛНА',4.24,white)
 sign(48.4,.18,4.42,'ОКТАВА',4.72,white)
 sign(62,-W-.35,3.34,'СТУДИЯ ЗВУКОЗАПИСИ',10,white,pi)
 sign(18,2.74,1.28,'ОКТАВА',9.4,white)
 # Engels frontage. Raised brick plinth, shop lettering and the gallery rail.
 for bay,title in [(1,'ТЕХЛАБ'),(3,'БИБЛИОТЕКА'),(5,'КОВОРКИНГ')]:
  sign((bay+.5)*L/33,-W-.31,2.9,title,3.64,white,pi)
 B(23,-W-1.08,.12,38,1.65,.69,'874535')
 B(23,-W-1.08,.81,38,1.79,.105,'8e8982')
 solid(23,-W-1.08,38,1.79)
 for j in range(26):
  B(4+j*1.52,-W-1.91,.91,.048,.048,.95,steel)
 for z in [1.14,1.84]:B(23,-W-1.91,z,38,.06,.054,steel)
 for j in range(5):
  B(3.84-.29*j,-W-1.08,.12,.3,1.64,.72-.14*j,'86817e')
 # Exposed silver pipework on the factory end wall.
 for j in range(3):
  d=-5.35-.52*j
  z=3.12+.6*j
  rod((-.45,d,19.94),(-.45,d,z),.14,'b6b8b6')
  rod((-.45,d,z),(-.45,-13-j*1.4,z),.14,'b6b8b6')
  rod((-.45,-13-j*1.4,z),(-.45,-13-j*1.4,.22),.14,'b6b8b6')
 flush('ОКТАВА • Галерея на Энгельса')
 # Gallery with two runs, intermediate landing and diagonal truss bracing.
 for d in [.72,4.25]:
  for s in [30,36,42,48,54,60,66,70.95]:
   B(s,d,.17,.19,.19,10.36,orange)
   rod((s,.72,10.31),(s,4.25,10.31),.103,orange)
   if s!=70.95:
    end=min(70.95,s+6)
    rod((s,.72,10.28),(end,4.25,10.28),.056,orange)
    rod((s,4.25,10.28),(end,.72,10.28),.056,orange)
  B(51,d,10.2,42,.22,.33,orange)
 B(54,2.55,5.31,7,5.1,.23,orange)
 B(31.5,2.72,5.32,4,3.12,.22,orange)
 B(40.9,2.74,2.63,2.2,2.83,.21,orange)
 for s,z in [(48.5,.14),(39.8,2.84)]:
  for j in range(16):
   B(s-(j+.5)*.406,2.74,z+j*.169,.412,2.72,.17,orange)
  for d in [1.39,4.09]:
   for dz in [0,.62,1.19]:rod((s,d,z+dz),(s-6.5,d,z+2.7+dz),.065 if not dz else .036,orange)
   for j in range(9):B(s-.8125*j,d,z+.3375*j,.061,.061,1.19,orange)
 for s,z,w in [(40.9,2.84,2.2),(31.5,5.54,4)]:
  B(s,4.1,z+1.14,w,.08,.08,orange)
  for j in range(10):B(s-w/2+j*w/9,4.1,z,.034,.034,1.17,orange)
 # Return rail on the blind end, clear of the turn to the terrace.
 for z in [6.11,6.68]:
  B(29.5,2.72,z,.08,2.86,.08,orange)
  B(30.79,1.32,z,2.58,.08,.08,orange)
  B(40.9,1.39,z-2.7,2.2,.08,.08,orange)
 for s,d in [(29.5,1.32),(29.5,2.72),(32,1.32),(29.5,4.1)]:
  B(s,d,5.54,.085,.085,1.21,orange)
 B(31.5,4.33,5.55,4,.09,2.53,'c75521')
 flush('ОКТАВА • Галерея и лестница')
 sign(31.5,4.43,7.38,'МУЗЕЙ',2.4,white);sign(31.5,4.43,6.34,'СТАНКА',3,white)
 # Paving, pergola, planters and outdoor furniture.
 B(39,9,.135,78,18,.065,'aeaba3')
 B(19.5,30,.135,39,24,.065,'b6b3ac')
 B(69,30,.135,18,24,.065,'b2afa8')
 for j in range(38):B(1+j*2,9,.201,.026,17.92,.005,'908e86')
 for j in range(9):B(39,1+j*2,.202,78,.024,.004,'949290')
 for s,d,w,b in [(11,14,12,4),(22,26,6,13),(9,34,11,5),(54,12,8,2.8),(71,14,7,3),(66,28,3,8)]:
  B(s,d,.2,w,b,.49,wood);B(s,d,.69,w-.62,b-.62,.08,'7da146')
  for j in range(4):B(s,d-b/2-.23*j,.28, w,.214,.39,'d5a062')
  solid(s,d-.35,w,b+.7)
  if (s,d)==(9,34):tree(*xy(4.35,32.45),max_radius=1.52)
  elif d>15:tree(*xy(s,d))
 for s in [6,12,18,24,30]:
  for d in [33.5,39.6]:B(s,d,.19,.16,.16,4.6,black)
  B(s,36.55,4.72,.16,6.31,.14,black)
 for d in [33.5,39.6]:B(18,d,4.72,24,.17,.16,black)
 for j in range(58):B(6+j*.42,36.55,4.87,.15,6.23,.12,wood)
 for s in [14,19,24,28]:
  solid(s,36,2.61,2.37)
  B(s,36,.94,2.55,1.05,.15,wood)
  for side in (-1,1):
   B(s,36+side*.97,.57,2.58,.41,.13,wood)
   for e in [-1,1]:B(s+e,36+side*.5,.21,.08,1.28,.73,black)
 for s in [10,16]:
  solid(s,24,2.8,1.63)
  B(s,24,1,2.74,1.52,.1,'357674');B(s,24,1.1,.04,1.54,.21,white)
  for e in [-1,1]:B(s+e,24,.2,.11,1.2,.8,steel)
 for s in [27.5,37.5]:
  B(s,42,.13,.51,.55,5.87,black);solid(s,42,.65,.65)
  B(s,42,.14,.76,.78,.85,brick)
  B(s,42,5.29,.79,.78,.18,orange)
  for offset in [-.22,.22]:B(s+offset,42.31,1,.065,.09,4.21,steel)
 B(32.5,42,5.55,10,.5,.38,black)
 for j in range(20):
  B(27.75+.5*j,42,5.9,.05,.1,1.35,black)
 B(32.5,42,7.23,10,.15,.13,black)
 B(32.5,42.21,5.81,5.8,.12,1.57,black)
 # Close the edge of the paving from Volna to the mural building.
 span=22.55
 B(78,span/2,.12,.28,span,.58,brick)
 for z in [.69,2.35]:B(78,span/2,z,.12,span,.1,black)
 for j in range(10):B(78,span*j/9,.17,.14,.14,2.28,black)
 for j in range(1,90):
  if j%10:B(78,span*j/90,.7,.05,.04,1.67,black)
 solid(78,span/2,.31,span)
 for start,stop,d in [(0,27.5,42),(37.5,39,42),(60,63,42),(72,78,42)]:
  B((start+stop)/2,d,.17,stop-start,.28,.53,brick)
  B((start+stop)/2,d,2.35,stop-start,.12,.1,black);solid((start+stop)/2,d,stop-start,.31)
  for j in range(int((stop-start)*4)):B(start+j*.25,d,.65,.04,.05,1.72,black)
 for j,c in enumerate(['cc4941','4a88a1','e2af41','b94a63','578473','d57a38']):B(17+j*1.55,42.14,.78,1.4,.07,1.47,c)
 for j in range(5):
  x1=15+5*j
  for k in range(22):
   def cable(q):return (x1+(32-x1)*q,4.3+36*q,9.7-4*q-2.6*sin(pi*q))
   A=cable(k/22);D=cable((k+1)/22);rod(A,D,.016,steel)
   B(A[0],A[1],A[2]-.16,.125,.125,.17,'ffda89')
 flush('ОКТАВА • Двор и ворота')
 sign(32.5,42.31,6.56,'Октава',4.52,orange)
 # The building faces the lane. The graphic wall turns into the yard.
 B(49.55,29.9,0,19.8,23.24,7.9,brick)
 B(49.55,29.9,7.9,20.05,23.5,.27,steel)
 B(49.55,29.9,8.17,19.28,22.74,.06,'696b6b')
 for j in range(14):B(40.44+j*1.39,29.9,8.23,.045,22.74,.055,'838481')
 for s in [44,54]:
  B(s,28,8.23,2.4,6,.28,black)
  for j in range(5):B(s,25.62+1.19*j,8.51,2.23,1.08,.04,'7a91a1')
 for j in range(5):
  for f in range(2):
   glazing(41.55+4*j,41.52,.27+3.89*f,3.26,3.37,3)
   glazing(41.55+4*j,18.28,.27+3.89*f,3.26,3.37,3,side=-1)
 for side in [39.6,59.5]:
  for j in range(8):
   for k in range(3):
    d=18.45+j*2.85;z=.28+2.42*k
    q=[pt(side,d,z),pt(side,d+2.85,z),pt(side,d+2.85,z+2.42),pt(side,d,z+2.42)]
    palette=['eaae42','466779','c95238','9cbeca','355064','ed946c']
    face(q[:3],palette[(k*2+j)%6]);face([q[2],q[3],q[0]],palette[(k+3*j+2)%6])
 B(39.49,28,2.1,.14,10,3.72,black)
 flush('ОКТАВА • Корпус у переулка и роспись')
 sign(39.37,28,3.92,'1927',7.1,white,pi/2)

 B(31.7,-6.76,19.5,.6,8.52,4.0,tower)
 B(49.55,41.76,.39,18.64,.49,6.6,steel)
 B(77.57,26.12,.17,.55,6.91,12.39,steel)
 flush('ОКТАВА • Основа росписей')
 murals(pt)
