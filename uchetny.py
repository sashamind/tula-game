def uchetny(dw,ds):
 dark='292f34';oak='a36a40';gold='ffd689';stone='8a8076'
 def front(w):return 243-.21*(w-66)
 def rug(w,s,a,b):
  for j,c in enumerate(['752f29','dcad75','983f31','634338','b56b4a']):
   tile(w,s,.19+j*.012,a-j*.14,b-j*.14,.009,c)
  for j in [-1,0,1]:
   box(*site(w,s+b*.22*j),.25,.4,.4,.012,'eed39d',angle+pi/4)
 def festoon(w,s,x,y,h):
  n=ceil(hypot(x-w,y-s)/.9)
  def pos(k):
   t=k/n
   return Vector((*site(w+t*(x-w),s+t*(y-s)),h-.56*sin(pi*t)))
  for k in range(n):
   a,b=pos(k),pos(k+1)
   offset=(b-a).cross(Vector((0,0,1))).normalized()*.018
   face([tuple(v) for v in (a-offset,b-offset,b+offset,a+offset)],dark)
   disk(a.x,a.y,a.z-.14,.074,.14,gold,8)
 # Through passage, books along the wall and three carpet runners.
 for s in [235,239,243]:rug(56.5,s,2.52,3.3)
 for w in [55.6,57.4]:festoon(w,233.5,w,244.6,3.72)
 for s in [236,240]:
  tile(58.44,s,.19,.53,1.94,1.81,'593827',True)
  for j in range(4):
   tile(58.14,s,.29+.41*j,.22,1.96,.06,oak)
   for k in range(15):
    tile(58.15,s-.82+.117*k,.35+.41*j,.16,.098,.21+.04*((j+k)%3),['b68954','823d35','497475',cream][(j+3*k)%4])
 # Courtyard paving, long tables with mixed chairs, rugs and stage.
 for i in range(38):
  for j in range(13):
   tile(60.4+dw+i*.44,215.28+ds+j,.145,.427,.976,.022,['98897d','ae9985','998c7c'][(i*3+j+i//3)%3])
 for w,s in [(62,224),(66.8,219),(66.8,226)]:
  w+=dw;s+=ds
  rug(w,s,2.95,3.78)
  tile(w,s,.94,.87,3.56,.11,oak)
  tile(w,s,.178,2.4,3.55,.005,'49372e',True)
  for side in [-1,1]:
   tile(w,s+side*1.35,.31,.68,.12,.63,dark)
   for j in range(4):
    x=w+side*.96;y=s-1.32+.88*j
    c=[cream,'546e74',oak,dark][(j+side)%4]
    tile(x,y,.65,.49,.5,.08,c)
    tile(x+side*.21,y,.73,.06,.5,.48,c)
    for k in [-1,1]:tile(x+k*.19,y,.29,.045,.4,.36,dark)
 tile(64+dw,215.94+ds,.18,6.6,2.38,.25,'664436',True)
 tile(64+dw,215.94+ds,3.88,6.9,2.64,.17,dark)
 for w in [60.83,67.17]:tile(w+dw,216.96+ds,.4,.11,.11,3.48,dark)
 plaque(64+dw,214.99+ds,2.36,'КИНО',2.2,0,dark,.66)
 for j in range(4):festoon(59+dw,230+ds-j*3.7,76+dw,227+ds-j*3.6,4.26+j*.24)
 flush('Учётный • Двор и буккроссинг')
 # Use the actual closing edge of the KB building, from the east corner westwards.
 plan=next(p for ident,_,p in ways if ident=='175633474')
 A,B=plan[-2:]
 length=dist(A,B)
 heading=atan2(A[1]-B[1],A[0]-B[0])
 def along(point):
  return (27.5-point[0])*cos(angle)+(17.5-point[1])*sin(angle)
 def shop(w,name,c):
  slope=atan(.21)
  s=front(w)
  if w>80:
   slope=angle-heading
   t=(w-along(A))/(along(B)-along(A))
   s=(17.5-A[1])*cos(angle)-(27.5-A[0])*sin(angle)-t*length*sin(slope)
  r=angle-slope
  # Local x follows the wall. Depth is measured outwards from its face.
  def at(x,d):
   return w+x*cos(slope)+d*sin(slope),s-x*sin(slope)+d*cos(slope)
  def panel(x,depth,z,width,thickness,h,color):
   box(*site(*at(x,depth)),z,width,thickness,h,color,r)
  panel(0,.15,.14,5.56,.42,3.98,c)
  panel(0,.38,.28,4.88,.12,2.64,'384957')
  for k in range(-2,3):panel(k,.47,.26,.085,.12,2.69,cream)
  plaque(*at(0,.46),3.47,name,5.12,r-angle,c,.78)
  if w>80:
   for k in [-2.3,0,2.3]:
    for z in [4.95,9.01]:
     panel(k,.35,z,1.5,.18,2.61,cream)
     panel(k,.46,z+.13,1.29,.08,2.34,'4b6072')
     panel(k,.52,z+.13,.066,.08,2.34,cream)
   panel(0,.33,12.54,7.62,.16,.26,cream)
 buklya(62,front(62),angle-atan(.21))
 # Continuous brick facing with its back embedded in the masonry.
 box((A[0]+B[0])/2+.13*sin(heading),(A[1]+B[1])/2-.13*cos(heading),
     .12,length,.36,12.45,'bc7057',heading)
 for w,name,c in [(68,'АЛМАПРИНТ','743c34'),(74,'МАСТЕР-71','354655'),(84,'JAWSSPOT','452d29'),(94,'КБ','a12f2c')]:
  shop(w,name,c)
 for w in [62,65,68,71,74,77,83,86,92,89]:
  if w==89:flush('Учётный • Витрины и парковка')
  s=front(w)+5.59
  paint=[cream,'435669','777c85','833b36'][w%4]
  tile(w,s,.44,1.85,4.25,.8,paint,w!=89)
  tile(w,s,1.24,1.7,2.6,.53,'344757')
  tile(w,s,1.77,1.65,2.38,.09,paint)
  for k in [-1,1]:
   tile(w+.61*k,s+2.13,.77,.41,.07,.17,cream)
   tile(w,s+1.38*k,.17,1.96,.56,.52,dark)
 flush('SecretCar')
 # Zernovaya, facing the green building on the narrow end of the lane.
 tile(28,264.67,.1,5.4,.51,4.48,'e7dac0',True)
 tile(27.5,264.31,.48,1.52,.23,2.7,dark,True)
 tile(27.5,264.14,.6,1.27,.13,2.42,'354958')
 tile(27.98,264.02,1.45,.055,.12,.62,cream)
 for j in range(3):tile(28,262.12+.175*j,.13+j*.135,4.56,4.68-.35*j,.133,'645347')
 for w in [25.84,30.16]:
  tile(w,260.08,.24,.14,.14,3.25,dark,True)
 for j in range(12):tile(30.12,261.52+j*.24,.53,.095,.134,2.86,'924638',True)
 tile(28,262.13,3.38,4.65,4.64,1.27,'563c30')
 for j in range(9):tile(28,259.76,3.41+j*.134,4.65,.11,.122,['ae7441','955832','b77e4b'][j%3])
 plaque(25.58,262.13,4.15,'З Е Р Н О В А Я',4.25,pi/2,oak,.53)
 plaque(25.58,262.13,3.71,'кофейня • кофейный магазин',4.04,pi/2,oak,.29)
 for s in [260.53,262.13,263.73]:
  tile(25.5,s,4.65,.39,.24,.11,dark)
  tile(25.37,s,4.59,.1,.18,.06,gold)
 tile(25.99,262.78,.93,.56,1.84,.12,oak,True)
 tile(25.79,262.78,1.05,.08,1.84,.51,oak)
 for s in [262,263.5]:tile(26, s,.53,.42,.09,.4,dark)
 for w in [34,36,38,40,42,44,46,48]:
  s=256-.15*(w-34)
  for j,radius in enumerate([.29,.34,.31,.22,.11]):disk(*site(w,s),.13+.117*j,radius,.117,stone)
  tile(w,s,.13,.55,.55,.08,stone,True)
 tile(32,252,.15,.1,.1,5.1,'ecad26')
 tile(32,258.5,5.22,.11,13,.11,'ecad26')
 tile(30,265,5.22,4,.11,.11,'ecad26')
 flush('Учётный • Зерновая')

def buklya(w,s,r):
 # Local x runs to the right as seen from the lane, y towards the street.
 X,Y=site(w,s)
 def xy(x,y):return X+x*cos(r)+y*sin(r),Y+x*sin(r)-y*cos(r)
 def B(x,y,z,a,b,h,c,solid=False):
  box(*xy(x,y),z,a,b,h,c,r)
  if solid:blocks.append([xy(x+i*a/2,y+j*b/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]])
 ink='242129';paper='e9e3d6';brass='ffce71'
 B(0,.54,.12,5.55,1.15,3.91,paper,True)
 B(0,1.16,.15,3.06,.12,.19,'918779')
 B(0,1.78,.14,2.95,1.4,.15,'88766a')
 B(0,1.62,.29,2.95,1.08,.15,'aba395')
 B(0,1.89,.44,1,.46,.02,'395747')
 B(0,1.18,.44,1.81,.16,2.42,ink)
 B(0,1.28,.45,1.64,.09,2.29,paper)
 for x in [-.38,.38]:
  B(x,1.34,.56,.67,.04,2.08,'364957')
  B(x,1.38,1.23,.7,.05,.09,paper)
 B(-.67,1.43,1.49,.045,.08,.28,ink)
 # Arched canopy with a dark rim at each end.
 def arch(j,y):
  t=pi*j/20
  return (*xy(1.17*cos(t),y),3.37+.65*sin(t))
 for j in range(20):
  face([arch(j,1.12),arch(j,2.37),arch(j+1,2.37),arch(j+1,1.12)],'cbb688')
  for y in [1.13,2.38]:
   a,b=arch(j,y),arch(j+1,y)
   face([a,b,(*b[:2],b[2]-.064),(*a[:2],a[2]-.064)],ink)
 for x in [-1.17,0,1.17]:B(x,1.74,3.32 if x else 3.97,.055,1.29,.061,ink)
 # Open black display case, book spines and flowers.
 B(1.06,1.8,.44,.12,1.3,2.37,ink,True)
 for z in [.45,1.21,2.01,2.76]:
  B(.97,1.8,z,.27,1.31,.05,ink)
 for j in range(9):
  B(.93,1.33+.113*j,1.27,.16,.098,.26+.05*(j%3),['994934','ba954e','567270',paper][j%4])
 B(-1.16,1.41,2.51,.07,.07,.86,ink)
 disk(*xy(-1.16,1.41),2.48,.19,.23,'63452f')
 for j in range(7):
  disk(*xy(-1.16+.2*cos(j*.9),1.41+.2*sin(j*.9)),2.69,.105,.12+.07*(j%3),'e5a331' if j%2 else '608343')
 # Sitting tuxedo cat at the threshold.
 B(-.88,1.65,.45,.28,.33,.32,'17171c')
 B(-.88,1.77,.73,.27,.25,.23,'17171c')
 B(-.88,1.83,.56,.12,.03,.16,paper)
 for x in [-.97,-.79]:
  face([(*xy(x+dx,1.84),z) for dx,z in [(-.055,.95),(.055,.95),(0,1.06)]],'17171c')
  B(x,1.91,.85,.037,.02,.025,'f4c161')
 flush('Учётный • Букля')
 for text,z,width,h,color in [('Б У К Л Я',3.31,2.23,.43,brass),('КНИГИ И ПОДАРКИ',2.97,1.94,.18,ink)]:
  plaque(w+.265,s+1.262,z,text,width,r-angle,paper,h)
  bpy.context.view_layer.objects.active.data.materials[0]=M[color]
