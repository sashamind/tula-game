# Left three bays of Lenina 16, looking from the avenue.
def gingerbread_front(P,xyz,panel,s,bay):
 ivory='fff2d6';wood='543029';gold='f6c477';ink='252732'
 def label(text,x,z,w,h,o,color):
  curve=bpy.data.curves.new(text,'FONT')
  curve.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Georgia Bold.ttf',check_existing=True)
  curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.extrude=.018
  ob=bpy.data.objects.new(text,curve);S.collection.objects.link(ob)
  ob.location=xyz(x,o,z);ob.rotation_euler=(pi/2,0,r+pi)
  bpy.context.view_layer.update()
  ob.scale=(w/ob.dimensions.x,h/ob.dimensions.y,1)
  curve.materials.append(M[color]);bpy.context.view_layer.objects.active=ob
  ob.select_set(True);bpy.ops.object.convert(target='MESH');ob.select_set(False)
 P(s,.06,.65,3*bay,.11,7.36,'b3c5d2')
 P(s,.11,.08,3*bay,.13,.57,'b8aa96')
 P(s,.2,3.94,3*bay,.41,.09,ivory)
 for j in [-1,0,1]:
  x=s+j*bay
  for z,h in [(4.91,2.24)]+([(.8,2.02)] if j else []):
   P(x,.17,z-.07,1.42,.16,h+.16,ivory)
   P(x,.26,z,1.21,.06,h,'354759' if z>4 else '614335')
   if z<4:
    for row in range(3):
     for k in range(4):
      P(x+(k-1.5)*.29,.31,z+row*.48,.21,.05,.22+.08*((row+k)%2),[gold,'b86b3d',cream][(row+k)%3])
   P(x,.34,z,.073,.06,h,ivory)
   for k in range(1,4):P(x,.34,z+k*h/4,1.23,.06,.085 if k==3 else .039,ivory)
   P(x,.26,z-.14,1.72,.44,.12,ivory)
 for k in [-1,1]:P(s+k*.78,.21,6.82,.12,.19,.73,ivory)
 for o,w,h,c in [(.33,1.11,.57,ivory),(.35,.8,.39,'877d70')]:
  panel([(s-w,7.47),(s+w,7.47),(s,7.47+h)],o,c)
 P(s,.29,7.39,2.25,.28,.1,ivory)
 # Glazed mahogany doors and stone stoop.
 P(s,.23,.27,1.87,.26,2.61,wood)
 for k in [-1,1]:
  x=s+k*.42
  P(x,.38,.42,.7,.07,.63,'794634')
  P(x,.43,.48,.58,.04,.5,'422828')
  P(x,.38,1.16,.68,.07,1.56,'283036')
  P(x,.43,1.16,.05,.05,1.56,wood)
  for z in [1.71,2.22]:P(x,.43,z,.68,.05,.05,wood)
  P(s+k*.104,.49,1.34,.05,.09,.28,gold)
 for j in range(2):P(s,.62-j*.16,.13+j*.095,2.24,1.17-j*.32,.095,'c9bcaa')
 P(s,.73,2.93,2.51,1.42,.09,ink)
 for k in range(15):
  x=s+(k-7)*.164;h=.13+(k*7%5)*.06
  P(x,1.41,2.93-h,.016,.018,h,iron)
  P(x,1.41,2.89-h,.047,.048,.068,'ffdb8d')
 # Recessed fascia, gilt lettering and rosette.
 P(s,.14,3.15,7.55,.09,.72,'efe3cc')
 for radius,o,c in [(.36,.22,gold),(.25,.24,wood),(.14,.26,gold)]:
  panel([(s+radius*cos(k*pi/16),3.51+radius*sin(k*pi/16)) for k in range(32)],o,c)
 for k in range(12):P(s+.29*cos(k*pi/6),.25,3.48+.29*sin(k*pi/6),.053,.04,.06,wood)
 P(s+3.96,.57,3.6,.57,.11,.31,ink)
 P(s+3.96,.57,3.1,.94,.11,.38,ink)
 P(s+4.54,.56,.47,.12,.14,7.49,'818991')
 flush('Ленина 16 • Сувенирная лавка')
 for text,x,w in [('ПРЯНИКИ',s+1.93,2.94),('СУВЕНИРЫ',s-2.02,3.11)]:
  label(text,x-.028,3.47,w,.4,.22,wood)
  label(text,x,3.51,w,.4,.27,gold)
 label('16',s+3.96,3.75,.28,.2,.66,ivory)
 label('ЛЕНИНА',s+3.96,3.29,.8,.17,.66,ivory)

# Geometry in facade coordinates. s along the wall, o outwards.
def facade():
 museum=i=='95936846' and L>25
 corner=i=='173305005' and L>16
 sov=i=='95936847' and L>60
 apt=i=='95936832' and L>75
 mall=i=='357562770' and L>60
 if not (museum or corner or sov or apt or mall):return
 side=1 if (a[1]-y)*u-(a[0]-x)*v>0 else -1
 white='fff2d6';black='27313b';blue='405875'
 def P(s,o,z,w,d,h,c):part(s,side*o,z,w,d,h,c)
 def xyz(s,o,z):return (a[0]+s*u-v*o*side,a[1]+s*v+u*o*side,z)
 def panel(q,o,c):
  face([xyz(s,o,z) for s,z in (q[::-1] if side==1 else q)],c)
 def arch(s,z,w,h,depth,c):
  panel([(s-w/2,z),(s+w/2,z)]+[(s+w/2*cos(j*pi/12),z+h*sin(j*pi/12)) for j in range(13)],depth,c)
 def window(s,z,w,h,rounding=0,frame=white):
  P(s,.11,z-.105,w+.23,.12,h+.18,frame)
  P(s,.197,z,w,.06,h,blue if int(s*10)%3 else '58738c')
  if rounding:
   arch(s,z+h-.01,w+.23,rounding+.13,.237,frame)
   arch(s,z+h-.01,w,rounding,.249,glass)
  P(s,.245,z,.07,.07,h,frame);P(s,.25,z+h*.72,w,.08,.08,frame)
  P(s,.22,z-.14,w+.39,.34,.13,frame)
 def balcony(s,z):
  P(s,.66,z-.19,2.95,1.42,.19,white)
  for e in [-1,1]:P(s+e*1.41,.7,z,.08,1.32,.93,iron)
  P(s,1.32,z+.89,2.9,.095,.075,iron)
  for k in range(14):P(s-1.37+.21*k,1.32,z,.04,.055,.9,iron)
 mid=L/2
 P(mid,.07,H-.59,L,.46,.37,white)
 for k in range(int(L/.72)):P(k*.72+.3,.23,H-.85,.29,.32,.28,white)
 if apt:
  street=b[1]<a[1]
  P(mid,.04,.2,L,.2,3.8,white if street else 'dbcca9')
  P(mid,.12,0,L,.32,.66,'b56848')
  P(mid,.12,10.48,L,.32,.17,'b78c56')
  for k in range(1,6):P(mid,.17,.68+k*.51,L,.05,.04,'ad9983')
  N=round(L/3.35)
  for j in range(N):
   s=L*(j+.5)/N
   door=j%6==2
   window(s,.26 if door else .91,2.14 if street else 1.65,2.64 if door else 1.99,.36 if street else 0,black if street else white)
   if door:P(s,.74,3.32,2.63,1.6,.18,iron)
   for f in range(1,5):
    z=f*3.45+1
    bal=j%6 in (1,4) and f>=(3 if street else 1)
    window(s,z-.53*bal,1.58,1.69+.53*bal)
    if bal:balcony(s,z-.56)
    if (f*13+j*3)%11==1:
     P(s+.88,.36,z-.64,.79,.51,.51,'d0ccbd')
     P(s+.92,.64,z-.56,.41,.035,.34,'797872')
   if j%7==0:P(s-1.32,.28,0,.14,.21,H-.3,'726b60')
 elif mall:
  for j in range(13):
   s=(j+.5)*L/13
   for f in range(4):
    window(s,f*floor+.56,min(4.24,L/13-.84),2.52,0,black)
    for k in (-1,1):P(s+k*1.06,.25,f*floor+.56,.082,.08,2.52,black)
   P(s-L/26,.11,.5,.5,.48,H-.8,'8f4937')
 elif sov:
  for j in range(19):
   s=(j+.5)*L/19
   if 4<=j<=14:
    P(s,.07,.29,L/19,.18,6.99,'e3c9b3')
    window(s,.58,2.16,6.12,0,black)
    P(s,.28,3.58,2.25,.1,.18,black)
    P(s-L/38,.21,.51,.34,.45,6.6,white)
   else:
    for f in range(2):window(s,.65+f*floor,1.57,2.75,.28)
   window(s,8.48,1.65,2.53)
  P(mid,.23,7.23,L,.47,.29,white)
 else:
  width=3*L/(9 if museum else 7)
  P(mid,.014,4.15,width,.08,4.15,col)
  for z,d in [(4,.48),(H-.2,.78),(H+.11,.58)]:P(mid,.12,z,L,d,.23,white)
  avenue=museum and (a,b)==(p[-2],p[-1])
  if avenue:gingerbread_front(P,xyz,panel,mid+L/3,L/9)
  for j in range(-4 if museum else -3,5 if museum else 4):
   s=mid+j*(L/(9 if museum else 7))
   if avenue and j>=2:continue
   central=abs(j)<=1
   window(s,4.77,1.36,2.17,.54 if central else 0)
   if not central:
    P(s,.26,7.08,1.84,.26,.16,white)
    if abs(j)==3:panel([(s-.95,7.23),(s+.95,7.23),(s,7.62)],.32,white)
   window(s,.3 if j==0 else .86,1.68,2.55 if j==0 else 1.99,.29 if j==0 else 0,black)
  for s in [mid-width/2,mid+width/2,.38,L-.38]:
   P(s,.25,.49,.59,.52,H-.8,white)
   for z in [4.23,7.81]:P(s,.39,z,.92,.6,.24,white)
  for o,c,w,h in [(.42,white,width+1,3.05),(.45,col,width-.62,2.55)]:
   panel([(mid-w/2,H+.22),(mid+w/2,H+.22),(mid,H+h)],o,c)
  arch(mid,H+.24,4.22,1.44,.48,white);arch(mid,H+.24,3.84,1.25,.51,glass)
  for k in range(-3,4):P(mid+k*.46,.54,H+.23,.085,.075,1.25*sqrt(1-(k/4.2)**2),white)
  for e in [-1,1]:
   start=mid+e*(width+.94)/2
   line(xyz(start,.5,H)[:2],xyz(mid,.5,H)[:2],.1,H,white,.13)
   face([xyz(start,.51,H+.25),xyz(mid,.51,H+3.06),xyz(mid,-5,H+2.7),xyz(start,-5,H+.25)],roof)
  P(mid,.76,3.35,3.16,1.62,.16,iron)
  # The Lenina stop already has its own shelter in district.street_work.
  if museum and dist(xyz(mid+4,4.65,0)[:2],site(11,96))>=4:
   P(mid+4,4.65,2.74,9,2.5,.19,'715953')
   for k in range(5):P(mid+k*2,4.03,.15,.13,.14,2.59,iron)
 return True
