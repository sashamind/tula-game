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
  for j in range(-4 if museum else -3,5 if museum else 4):
   s=mid+j*(L/(9 if museum else 7))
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
