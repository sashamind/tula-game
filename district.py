# Local coordinates in metres, west and south from the intersection.
angle=-atan2(.54,.842)
def site(w,s):
 return 27.5-w*cos(angle)+s*sin(angle),17.5-w*sin(angle)-s*cos(angle)
def tile(w,s,z,a,b,h,c,solid=False):
 box(*site(w,s),z,a,b,h,c,angle)
 if solid:blocks.append([site(w+i*a/2,s+j*b/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]])
def plaque(w,s,z,text,width,turn=pi,bg='243b40',height=1.1):
 r=angle+turn;x,y=site(w,s)
 box(x,y,z-height/2,width,.23,height,bg,r)
 curve=bpy.data.curves.new(text,'FONT')
 curve.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf',check_existing=True)
 curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.extrude=.013
 ob=bpy.data.objects.new(text,curve);S.collection.objects.link(ob)
 ob.location=(x+.15*sin(r),y-.15*cos(r),z);ob.rotation_euler=(pi/2,0,r)
 bpy.context.view_layer.update();k=min(.84*height,(width-.45)/max(.01,ob.dimensions.x));ob.scale=(k,k,k)
 curve.materials.append(M[cream]);bpy.context.view_layer.objects.active=ob
 ob.select_set(True);bpy.ops.object.convert(target='MESH');ob.select_set(False)
def railing(w,s,x,y):
 a,b=site(w,s),site(x,y)
 for z in [.26,1.48]:line(a,b,.12,z,iron,.1)
 count=ceil(dist(a,b)/.32)
 for j in range(count+1):
  t=j/count;d=.13 if j%7==0 else .045
  tile(w+(x-w)*t,s+(y-s)*t,.15,d,d,1.46,iron)
 # Solid collision strip along each axis-aligned run.
 tile((w+x)/2,(s+y)/2,.12,abs(w-x)+.32,abs(s-y)+.32,.1,'92877c',True)
def gateway(sov):
 # Shear the second facade to follow Uchotny Lane.
 lo,hi,c,depth,levels=(139,164,143,16,3) if sov else (52,80,56.5,12,3)
 def point(w,s):return site(w,20+s if sov else 231-.21*(w-66)+s)
 def span(a,b,d,e,z,h,color,solid=False):
  p=[point(i,j) for i,j in [(a,d),(b,d),(b,e),(a,e),(a,d)]]
  prism(p,z,h,color)
  if solid:blocks.append(p)
 wall='ce923b' if sov else 'd8bc97'
 H=levels*4.1+.5
 for a,b in [(lo,c-2.25),(c+2.25,hi)]:span(a,b,0,depth,0,4.1,wall,True)
 span(c-2.25,c+2.25,0,depth,.16,.02,'766961')
 span(lo,hi,0,depth,4.1,H-4.1,wall)
 for z in [4.1,H-.35]:span(lo-.15,hi+.15,-.22,depth+.22,z,.23,cream)
 span(lo,hi,0,depth,H,.18,'6d6261')
 for d in [0,depth]:
  for j in range(0 if sov and d==0 else 8):
   w=lo+(j+.5)*(hi-lo)/8
   for f in range(levels):
    if not f and abs(w-c)<3.35:continue
    z=.76+f*4.1
    span(w-.9,w+.9,d-.14,d+.14,z,2.52,glass if (j+f)%4 else 'f6c477')
    span(w-.05,w+.05,d-.17,d+.17,z,2.52,cream)
    span(w-1,w+1,d-.19,d+.19,z,.15,cream)
  for j in range(16):
   def arc(k):
    t=k*pi/16
    return (*point(c+2.25*cos(t),d),2.65+1.45*sin(t))
   a,b=arc(j),arc(j+1)
   face([a,b,(*b[:2],4.11),(*a[:2],4.11)],wall)
 for d in range(2,depth,4):
  for side in [-1,1]:disk(*point(c+2.2*side,d),2.31,.16,.41,'ffd689')
 if sov:
  span(153,164,16,38,0,H,wall,True)
  span(153,164,16,38,H,.18,'6d6261')
  for j in range(6):
   for f in range(3):span(152.85,153.15,17+j*3.5,19+j*3.5,.9+4*f,2.4,glass)
 flush('Арка • Советская 56' if sov else 'Двор • Учётный 3')
def stop_ad(w,s,templates):
 # Shared lettering on both sides of each transit lightbox.
 for z,label,width in [(2.25,'Здесь',1.22),(1.83,'может быть',1.73),(1.40,'ваша',1.15),(.96,'реклама',1.74)]:
  if label not in templates:
   curve=bpy.data.curves.new(label,'FONT')
   curve.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf',check_existing=True)
   curve.body=label
   curve.align_x='CENTER'
   curve.align_y='CENTER'
   curve.resolution_u=4
   curve.materials.append(M[dark])
   obj=bpy.data.objects.new('Плакат • '+label,curve)
   S.collection.objects.link(obj)
   bpy.context.view_layer.objects.active=obj
   obj.select_set(True)
   bpy.ops.object.convert(target='MESH')
   obj.select_set(False)
   obj.data.update()
   bpy.context.view_layer.update()
   scale=min(width/obj.dimensions.x,.35/obj.dimensions.y)
   obj.scale=(scale,scale,scale)
   templates[label]=obj
  else:
   obj=templates[label].copy()
   S.collection.objects.link(obj)
  rear=obj.copy()
  S.collection.objects.link(rear)
  for face_obj,side in [(obj,1),(rear,-1)]:
   face_obj.location=(*site(w,s+side*.083),z)
   face_obj.rotation_euler=(pi/2,0,angle+(pi if side<0 else 0))

def street_work():
 templates={}
 # Extended paved tram lane below rails and crossings.
 tile(219,169,.131,7.8,314,.002,'62626b')
 for w,s,side in [(207.5,32.8,1),(224.4,51,-1),(11,96,-1)]:
  for k in range(9):
   t=(k-4)*.31
   tile(w+t,s,3.22-.19*t*t,.33,8,.085,'684c40')
   for j in range(-4,5,2):tile(w+t,s+j,3.29-.19*t*t,.33,.06,.055,'bdb5a8')
  tile(w,s+3.95,.2,2.15,.12,2.75,iron,True)
  tile(w,s+3.95,.52,1.96,.14,2.18,'ded5c4')
  stop_ad(w,s+3.95,templates)
  for z in [.59,2.60]:tile(w,s+3.95,z,1.96,.15,.07,'b64936')

  back=w-side*1.1
  tile(back,s,.25,.14,8,.25,iron,True)
  for j in range(-4,5,2):tile(back,s+j,.15,.22,.14,2.87,iron)
  tile(w-side*.52,s,.15,.77,4,.54,'9b6244',True)
  tile(back+side*.12,s+3,1,.1,1.4,1.7,cream)
  for j in range(6):tile(back+side*.18,s+3,1.22+j*.21,.04,1,.05,dark)
  tile(w+side*1.22,s,2.92,.1,8,.13,'c6bdb0')
 for w,s,a,b,name,paint in [(227,25,7,5,'ТУРИНФО','99532e'),(226,41,5,8,'ТАНДЫРOFF','303136'),(11.2,36,3.6,4,'РОСПЕЧАТЬ','d7b76a'),(164.8,151,8,13,'ЭРИ','51352d'),(163.8,130,6,8,'',iron),(164,141,6,8,'',iron),(195,62,8,11,'',iron)]:
  tile(w,s,.1,a,b,3.7,paint if name else 'a29689',True)
  tile(w,s,3.8,a+.45,b+.45,.29,iron)
  tile(w,s,4.09,a-.35,b-.35,.06,'908981')
  if name=='РОСПЕЧАТЬ':
   tile(w,s,3,a+.28,b+.28,.8,'ae783c')
   tile(w,s,3.78,a+.38,b+.38,.12,cream)
  if name=='ТУРИНФО':
   for j in range(17):tile(w,s,.23+j*.21,a+.08,b+.08,.035,'663d28')
   for j in range(5):tile(w-1.6+j,22.37,.48,.92,.16,2.38,glass)
   plaque(w,22.25,3.28,'ТУРИСТСКИЙ ЦЕНТР',6,pi,'663e29')
   for j in range(8):
    tile(224.1+j*.68,21.5,.1,.69,1.35,.05+j*.06,'a5a29b')
    tile(224.1+j*.68,20.84,1.03+j*.06,.7,.07,.07,cream)
    tile(224.1+j*.68,20.84,.15+j*.06,.05,.05,.94,cream)
   for z,r,h in [(.1,.62,.34),(.44,.39,1.84),(2.28,.45,.17)]:disk(*site(223.4,19.2),z,r,h,'a1937e',6)
  if name=='ТАНДЫРOFF':tile(w,s,.2,a+.1,b+.1,.64,'875e42')
  side=1 if name in ('ЭРИ','РОСПЕЧАТЬ') else -1
  for j in range(int(b)-1):tile(w+side*a/2,s+j-(int(b)-2)/2,.56,.14,.91,2.28,glass if name else dark)
  if name:plaque(w+side*(a/2+.24),s,3.31,name,b-.2,-side*pi/2,'ae783c' if name=='РОСПЕЧАТЬ' else paint)
 for run in [(190,67,202,67),(190,67,190,70),(31,74,60,74),(60,74,60,70),(41,43,41,53),(41,53,54,53),(42,92,55,92),(55,92,55,104)]:
  railing(*run)
 # Oktava yard: turn before the factory corner, leaving the rear drive open.
 for run in [(117.4,209,152.3,209),(152.3,209,152.3,189.5),
             (152.3,189.5,198.5,189.5),(198.5,199.8,198.5,209.5)]:
  railing(*run)
 for origin in [19.05,20.1,20,20.3]:frontage(origin)
 frontage(199.25,True)
 for w,s,z,name,width,bg in [
  (193.9,19.65,4.1,'КОФЕ КУЛЬТ',5.9,'000000'),(187.5,19.65,4.1,'КОФЕ И ЦВЕТЫ',6.2,'987433'),
  (181.5,19.65,4.1,'БОТАНИКА',5.2,'987433'),(172,19.65,4.1,'SALDEN’S',6.6,'263033'),
  (154.5,19.51,4.06,'ФИЛИППОВСКИЙ',7.9,'187544'),(148.1,19.51,4.06,'SALDEN’S',4.6,'187544'),
  (160.9,19.51,4.06,'SALDEN’S',4.6,'187544'),(143,19.48,3.54,'АРКА',3.3,'252327'),
  (134.42,19.51,4.05,'ПИЦЦА',8.62,'dc5727'),
  (96.5,18.43,3.62,'Н А Т У Р А',6.2,'94563d')]:
  plaque(w,s,z,name,width,pi,bg)
 for s,name in [(23.1,'КОФЕ КУЛЬТ'),(28.3,'ЦВЕТЫ'),(39,'Мария'),(45,'КУХНИ И ШКАФЫ')]:
  plaque(199.83,s,4.04,name,4.98,-pi/2,'000000' if s==23.1 else 'a77a31')
 for s,name,color in [(53,'MAJOR','423332')]:
  tile(199.55,s,3.67,1,5.6,.38,color)
  plaque(199.99,s,3.95,name,6,-pi/2,color)
 tile(199.35,63.4,.15,.4,12.9,2.9,'353337',True)
 for j in range(25):tile(199.61,57.4+j*.5,.17,.1,.044,2.95,iron)
 for s in [57.4,65,69.3]:tile(199.48,s,.15,.61,.6,3.35,'e5c066')
 exec(open('uchetny.py').read(),globals())
 dw,ds=-12.5,-2
 uchetny(dw,ds)
 for w,s,a,b in [(146,45,13,18),(64+dw,222+ds,25,13)]:
  tile(w,s,.128,a,b,.012,'b9917b')
  for i in [-1,1]:
   for j in [-1,1]:
    x,y=(52+dw if w==64+dw and i<0 else w+i*a*.31),s+j*3
    tile(x,y,.15,1.42,1.42,.51,'955a39',True)
    tree(*site(x,y))
    tile(x-i*1.6,y,.15,.7,2.6,.48,'ae7142',True)
   line(site(w-a*.45,s+i*3),site(w+a*.45,s+i*3),.055,4,iron,.06)
   for k in range(12):disk(*site(w+(k-5.5)*a*.08,s+i*3),3.82,.12,.19,'ffd689')
 plaque(152.6,46,3.2,'TOTO',4.5,pi/2,'c27472')
 flush('Город Т • Дворы и павильоны')
 # Government plaza, broad steps and bronze monument.
 tile(114,-115,.13,111,111,.035,'b9b1a3')
 for j in range(5):tile(114,-64-j,.165+j*.15,65,1.1,.15,'d9d3c7')
 for j in range(3):tile(36,-115,.13+.34*j,10-j*2,10-j*2,.34,'816153')
 tile(36,-115,1.15,4,4,6,'724d41')
 for w in [35.55,36.45]:tile(w,-115,7.15,.72,.92,2.5,'423d36')
 tile(36,-115,9,2,1.36,2.65,'423d36')
 disk(*site(36,-115),11.65,.62,1.25,'423d36')
 tile(35,-116,11,.58,2.8,.6,'423d36')
 tile(37.1,-115,9.3,.51,.64,2,'423d36')
 flush('Площадь Ленина')
