# Courtyard elevation in the local coordinates of the Oktava factory.
def kasha(B,pt,rod,solid,sign):
 silver='b5babc';rib='858b8e';ink='222326';orange='f56120';wood='49392f'
 B(49.55,18.21,.16,19.86,.18,8.1,silver)
 B(53.35,18.21,8.26,12.26,.18,1.48,silver)
 B(59.51,29.9,.15,.15,23.5,8.11,silver)
 B(59.51,20.55,8.26,.15,4.86,1.48,silver)
 for j in range(80):
  z=.22+j*.119
  high=z>8.26
  B(53.35 if high else 49.55,18.109,z,12.26 if high else 19.86,.041,.045,rib)
  B(59.6,20.55 if high else 29.9,z,.04,4.86 if high else 23.5,.045,rib)
 # Lower painted strip on the return wall.
 for j in range(90):
  def wave(k,t):
   d=18.16+k*.18
   return pt(59.64,d+.48*sin(t*4+k*.08)*sin(pi*k/90),.2+3.12*t)
  for n in range(10):
   color=['faf4dc','212127'][(j//3)%2]
   if 25<j<81 and n<5+4*sin(j*.36):color=['cb247a','fc8921','212127','fff2dc'][(j//7)%4]
   face([wave(j,n/10),wave(j+1,n/10),wave(j+1,(n+1)/10),wave(j,(n+1)/10)],color)
 # Brushed metal arcs and short strokes.
 for x,z,r,start,end in [(53.4,5.75,1.72,.35,2.77),(49.25,8.65,1.04,3.98,5.43),(48.05,4.3,1.58,2.62,3.53),(56.55,4.17,1.47,.5,1.05),(42.8,5.4,1.16,.5,1.76)]:
  def arc(t):return (x+r*cos(t),17.99,z+r*sin(t))
  for j in range(16):rod(arc(start+(end-start)*j/16),arc(start+(end-start)*(j+1)/16),.104,'e2ddcf')
 x=55.25
 solid(x,17.93,3.8,1.12)
 B(x,17.98,.2,3.68,.37,3.72,orange)
 B(x,17.76,.2,3.33,.12,3.46,'653321')
 for k in [-1,1]:B(x+k*.808,17.68,.21,1.59,.05,3.33,'cd471c')
 B(x-.09,17.61,1.31,.064,.09,.26,ink)
 B(x-.17,17.57,1.51,.2,.08,.04,ink)
 B(x+.56,17.63,1.51,.41,.035,.56,'f2eada')
 for j in range(4):B(x+.56,17.6,1.85-.061*j,.29,.02,.02,ink)
 B(x,17.63,4.15,2.94,.97,.66,'faf7e9')
 B(x,17.63,4.1,2.94,.97,.06,orange)
 for j in range(32):
  def logo(t):return (x-.75+.598*cos(t),17.11,4.48+.206*sin(t))
  rod(logo(j*pi/16),logo((j+1)*pi/16),.018,ink)
 B(50.45,17.96,1.82,1.94,.31,.8,ink)
 # Planters, conifers and a low bench.
 for s in [45.6,52.1]:
  B(s,16.9,.24,1.39,1.33,1.28,'cb672b')
  B(s,16.9,1.52,1.28,1.22,.04,wood)
  solid(s,16.9,1.76,1.7)
  B(s,16.9,1.55,.105,.105,2.55,wood)
  for j in range(12):
   t=j*2.4
   tip=(s+.77*cos(t),16.9+.61*sin(t),3.7+j*.145)
   rod((s,16.9,2.6+j*.11),tip,.034,wood)
   rod((s+.4*cos(t),16.9+.32*sin(t),3.17+j*.13),(tip[0]-.21,tip[1],tip[2]+.32),.018,wood)
 for s in [42.53,58.4]:
  B(s,17.06,.2,2.58,1.89,.57,wood)
  solid(s,17.06,2.77,2.15)
  for offset,h in [(-.75,1.15),(0,2.53),(.71,1.34)]:
   for j in range(8):
    def base(t):return pt(s+offset+.52*cos(t),17.05+.52*sin(t),.77)
    face([base(j*pi/4),base((j+1)*pi/4),pt(s+offset,17.05,.77+h)],'386248' if j%2 else '28543d')
 B(49.12,17.36,.2,4.09,.92,.44,wood)
 solid(49.12,17.36,4.4,1.25)
 for j in range(5):B(49.12,17.01+.17*j,.64,4.1,.15,.075,'87604b')
 flush('КАША • Фасад со двора')
 sign(x-.75,17.07,4.48,'КАША',1.04,ink,pi)
 sign(x+.64,17.09,4.55,'КЛУБНО-КОНЦЕРТНАЯ',1.28,ink,pi)
 sign(x+.64,17.09,4.39,'ПЛОЩАДКА В ГОРОДЕ ТУЛЕ',1.31,ink,pi)
 sign(50.45,17.75,2.36,'СЧЕТЧИК',1.17,silver,pi)
 sign(50.45,17.75,2.04,'ПРИЛИЧИЙ',1.32,silver,pi)
