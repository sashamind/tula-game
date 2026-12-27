# s follows the frontage from Sovetskaya, d points out towards the park.
def central(p):
 x,y=p[3];L=dist(p[3],p[0]);W=dist(p[3],p[2])
 a=atan2(p[0][1]-y,p[0][0]-x);u,v=cos(a),sin(a)
 def xy(s,d):return x+u*s-v*d,y+v*s+u*d
 def B(s,d,z,w,b,h,c,solid=False):
  box(*xy(s,d),z,w,b,h,c,a)
  if solid:blocks.append([xy(s+i*w/2,d+j*b/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]])
 ink='30323a';ivory='e4e6e2';steel='536376';red='dc4237'
 # Front pavement and curb, up to the two courtyard entrances.
 B(L/2,1.76,.075,L,3.52,.083,'a4a19a')
 for j in range(ceil(L)):
  step=L/ceil(L)
  B((j+.5)*step,3.51,.075,step-.018,.18,.1,'bebbb1')
 def label(s,d,z,text,width,turn=pi):
  r=a+turn
  curve=bpy.data.curves.new(text,'FONT')
  curve.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf',check_existing=True)
  curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.extrude=.013
  obj=bpy.data.objects.new(text,curve);S.collection.objects.link(obj)
  obj.location=(*xy(s,d),z);obj.rotation_euler=(pi/2,0,r)
  bpy.context.view_layer.update();k=width/obj.dimensions.x;obj.scale=(k,k,k)
  curve.materials.append(M[ivory]);bpy.context.view_layer.objects.active=obj
  obj.select_set(True);bpy.ops.object.convert(target='MESH');obj.select_set(False)
 B(L/2,-W/2,0,L,W,4.6,'924d3c')
 B(L/2,-W/2,4.6,L,W,10.2,'68564b')
 for z in [4.45,14.67]:B(L/2,-W/2,z,L+.42,W+.42,.2,ivory)
 B(L/2,-W/2,14.9,L,W,.24,steel)
 for side,d in [(1,0),(-1,-W)]:
  for j in range(14):
   s=(j+.5)*L/14
   for f in range(4):
    z=.31 if not f else 4.99+(f-1)*3.24
    h=3.32 if not f else 2.71
    B(s,d+side*.08,z,4.39,.18,h,ink)
    for k in range(4):
     B(s+(k-1.5)*1.07,d+side*.19,z+.08,1,.06,h-.16,['496580','60829a','405972','7895a8'][(k//2+j+f)%4])
    for mullion in [-1.07,0,1.07]:
     B(s+mullion,d+side*.237,z+.04,.066,.058,h-.08,ink)
    B(s,d+side*.24,z+.69*h,4.38,.07,.065,ink)
    B(s,d+side*.16,z-.09,4.55,.38,.11,steel)
   B(s-L/28,d+side*.14,.16,.38,.34,14.48,'884739')
 for s in [2.55,L-2.55]:
  B(s,.79,3.55,4.82,1.58,.22,ivory)
  B(s,.86,3.78,4.94,1.72,.085,ivory)
  B(s,.32,.2,2.4,.21,3.32,ink)
  for t in [-.56,.56]:B(s+t,.45,.32,1.02,.08,2.38,'40596a')
  B(s+2,.36,3.59,1.14,.18,.61,'215db0')
 for j in range(39):
  t=pi*j/38
  B(L-2.55+1.6*cos(t),.59,.43+2.94*sin(t)**.42,.34,.29,.36,['932441','cc3845','486044'][j%3])
 # Glazed top floor and flat parapet.
 B(L/2,-W/2,15.14,L-.7,W-.7,2.35,'45627d')
 for d in [-.35,.35-W]:
  for j in range(36):B(.37+j*(L-.74)/35,d,15.14,.085,.15,2.36,ink)
 B(L/2,-W/2,17.49,L-.36,W-.36,.23,ink)
 for j in range(4):B(10+j*16,-12,17.72,4,3,.78,'869098')
 # The next peak covers the right slope up to their intersection.
 for j,c in enumerate(['71b75d','f8ba37','dd4051']):
  d=-8+j*1.95
  h=2+j*.4
  outline=[(d-1.55,10.6)]
  if j<2:
   cross=1.15*h/(2*h+.4)
   outline.extend([(d+.4,10.6),(d+.4+cross,10.6+cross*(h+.4)/1.55)])
  else:outline.append((d+1.55,10.6))
  outline.append((d,10.6+h))
  face([(*xy(-.16,t),z) for t,z in reversed(outline)],c)
 # Cylindrical shop signs and rain pipes project from the street elevation.
 for s in [8,21,34,48,61]:
  B(s,.37,4.89,.075,.64,.078,ink)
  for j in range(20):
   t,t2=j*tau/20,(j+1)*tau/20
   for side in [-1,1]:
    face([(*xy(s+side*.06,.84),4.89),
          (*xy(s+side*.06,.84+.34*cos(t)),4.89+.34*sin(t)),
          (*xy(s+side*.06,.84+.34*cos(t2)),4.89+.34*sin(t2))],
         'a9b749' if s==21 else '315365')
 for s in [5,36,65]:
  B(s,.38,.22,.11,.14,14.4,'524c4a')
 # Orange panelled portal and painted curling dragon on the courtyard end.
 B(L+.18,-9,.2,.4,13,9.1,ivory)
 B(L+.41,-9,.25,.1,11.9,8.52,'ed852c')
 for j in range(10):B(L+.48,-14.7+j*1.26,.25,.06,.045,8.5,'bf602b')
 for j in range(1,7):B(L+.48,-9,.25+j*1.22,.06,11.86,.035,'b86734')
 B(L+.025,-12,9.3,.092,23.8,5.25,'4b6269')
 # Split all paint contours at intersections and colour each triangle once.
 from mathutils.geometry import delaunay_2d_cdt
 vertices=[];contours=[];palette=[]
 def paint(points,c,layer):
  contours.append(list(range(len(vertices),len(vertices)+len(points))))
  vertices.extend(Vector(q) for q in points)
  palette.append((layer,c))
 for j in range(58):
  t=j/57
  d=-23+17*t;z=10.4+2.47*sin(3*pi*t)
  radius=.28+.64*t
  paint([(d+radius*cos(k*pi/5),z+radius*sin(k*pi/5)) for k in range(10)],['669438','95b732','3e8766'][j%3],j)
 paint([(-9,12),(-10,14.4),(-7,13),(-5,14.4),(-5,13),(-2,12),(-3,10.8),(-7,10)],'f3ab23',60)
 paint([(-5.9,12.5),(-4.9,12.3),(-5.5,11.9)],ink,61)
 flush('Каминского 24В • Тройка')
 pts,_,tris,*_=delaunay_2d_cdt(vertices,[],contours,0,.0001)
 polygons=[[vertices[k] for k in loop] for loop in contours]
 for tri in tris:
  cx,cy=[sum(pts[k][axis] for k in tri)/3 for axis in (0,1)]
  for (_,color),poly in reversed(sorted(zip(palette,polygons))):
   if sum((b>cy)!=(d>cy) and cx<a+(cy-b)*(c-a)/(d-b)
          for (a,b),(c,d) in edges(poly+poly[:1]))%2:
    face([(*xy(L+.085,pts[k].x),pts[k].y) for k in tri],color)
    break
 flush('Тройка • Дракон')
 label(-.23,-6,9.38,'Тройка',5.38,-pi/2)
 for s in [2.55,L-2.55]:label(s+2,.49,3.9,'24В',.79)
 label(L-2.55,.55,3.15,'ВХОД',1.45)
 label(L-8,.34,3.97,'БУРГЕРЫ',3.3)
 # OSM barrier nodes and the next mapped point towards the lane.
 for gate,approach,width in [
  ('10768060847','10768060846',3.7),
  ('11908227383','11908227382',3.7),
  ('11908227387','11908227386',3.7),
  ('12000549550','12000549549',4.6),
 ]:
  X,Y=nodes[gate]
  A,D=nodes[approach]
  angle=atan2(D-Y,A-X)+pi/2
  # The gate by the Troika corner sits at the mouth, by the end of the curb.
  if gate=='12000549550':
   X,Y=(X+A)/2,(Y+D)/2
  U,V=cos(angle),sin(angle)
  def gate_box(offset,z,w,depth,h,color,solid=False):
   cx,cy=X+offset*U,Y+offset*V
   box(cx,cy,z,w,depth,h,color,angle)
   if solid:
    p=[(cx+i*w/2*U-j*depth/2*V,cy+i*w/2*V+j*depth/2*U)
       for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    blocks.append(p+p[:1])
  gate_box(-width/2,.065,.44,.47,.97,'d65b2d',True)
  gate_box(-width/2,1.035,.45,.48,.12,ink)
  gate_box(0,.98,width,.13,.115,ivory,True)
  for j in range(6):
   gate_box(width*((j+.5)/6-.5),.979,.26,.143,.117,red)
  gate_box(width/2,.065,.13,.17,.915,ink,True)
 flush('Центральный • Шлагбаумы')
 for s in [7,13,19,25,31,37,43,49,55,61]:
  for d in [4.69,11.74]:
   if d>10 and s==37:continue # park access road
   c=[ivory,'7d8996','41454c','496080','c3c6cc'][(s+int(d))%5]
   B(s-2.7,d,.105,.055,2.1,0,'cbc9c1')
   B(s,d,.36,4.36,1.83,.77,c,True)
   B(s,d,1.13,2.73,1.7,.54,'344655')
   B(s,d,1.67,2.41,1.72,.1,c)
   for k in [-1,1]:
    B(s+1.39*k,d,.14,.65,1.91,.54,ink)
    for t in [-1,1]:B(s+k*2.18,d+t*.6,.77,.07,.41,.19,red if k<0 else ivory)
 for s in [6,64]:
  B(s,3,.12,.08,.08,2.75,ink)
  B(s,3,2.2,.73,.11,.8,'255ea6')
 flush('Центральный • Парковка')
 for s in [6,64]:label(s,3.09,2.6,'P',.41)

 # Red guyed stack behind the gate by the long workshop.
 gx,gy=nodes['11908227383']
 X,Y=gx+22*v+5.2*u,gy-22*u+5.2*v
 def ring(radius,z):
  return [(X+radius*cos(k*pi/10),Y+radius*sin(k*pi/10),z) for k in range(20)]
 def taper(z,r,top,R,c):
  low,high=ring(r,z),ring(R,top)
  for k in range(20):face([low[k-1],low[k],high[k],high[k-1]],c)
 disk(X,Y,.02,1.32,.32,'998e83',20)
 base=[q[:2] for q in ring(1.32,0)]
 blocks.append(base+base[:1])
 rust='a33c2c'
 taper(.34,1.17,1.58,.65,rust)
 taper(1.58,.65,27,.43,rust)
 for z in [1.58,8,15,21,26.86]:
  radius=.65-.22*(z-1.58)/25.42
  disk(X,Y,z,radius+.045,.12,'75302a',20)
 disk(X,Y,26.99,.43,.01,ink,20)
 for k in range(8):
  t=k*pi/4
  box(X+.81*cos(t),Y+.81*sin(t),.34,.83,.09,.58,'802e23',t)
 for along,out,height in [(-4,-7,8.9),(-4,7,8.9),(11,-6,8.1),(11,6,8.1)]:
  A=Vector((X,Y,17));D=Vector((X+along*u-out*v,Y+along*v+out*u,height))
  axis=(D-A).normalized();f=axis.orthogonal().normalized()*.026;g=axis.cross(f)
  offsets=[f,g,-f,-g]
  for k in range(4):
   i,j=offsets[k-1],offsets[k]
   face([tuple(A+i),tuple(A+j),tuple(D+j),tuple(D+i)],steel)
 flush('Центральный • Красная башня')
