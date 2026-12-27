import os,sys,json,random
sys.path.insert(0,os.getcwd())
from geo import *
import bpy,bmesh
from math import *
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
random.seed(31)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
M={};V=[];F=[];C=[];blocks=[]
def face(p,c):
 F.append(list(range(len(V),len(V)+len(p))));V.extend(p);C.append(c)
def flush(name):
 if not F:return
 me=bpy.data.meshes.new(name);me.from_pydata(V,[],F)
 colors=list(dict.fromkeys(C))
 for c in colors:
  if c not in M:
   m=M[c]=bpy.data.materials.new(c);m.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(c)]+[1]
   m.use_nodes=True;m.node_tree.nodes.get("Principled BSDF").inputs[0].default_value=m.diffuse_color
  me.materials.append(M[c])
 for f,c in zip(me.polygons,C):f.material_index=colors.index(c)
 ob=bpy.data.objects.new(name,me);S.collection.objects.link(ob)
 V.clear();F.clear();C.clear()
def prism(p,z,h,c,top=None):
 if len(p)<3:return
 if p[0]==p[-1]:p=p[:-1]
 if sum(x*v-y*u for (x,y),(u,v) in zip(p,p[1:]+p[:1]))<0:p=p[::-1]
 a=[(*q,z) for q in p];b=[(*q,z+h) for q in p]
 if h:
  for k in range(len(p)):face([a[k-1],a[k],b[k],b[k-1]],c)
 if len(p)==4 and not top:face(b,c)
 else:
  for tri in tessellate_polygon([[Vector(q) for q in b]]):face([b[j] for j in tri],top or c)
def box(x,y,z,w,d,h,c,r=0):
 u,v=cos(r),sin(r)
 prism([(x+i*u-j*v,y+i*v+j*u) for i in [-w/2,w/2] for j in ([-d/2,d/2] if i>0 else [d/2,-d/2])],z,h,c)
def line(a,b,w,z,c,h=0,o=0):
 x,y=a;u,v=b;r=atan2(v-y,u-x)
 box((x+u)/2-o*sin(r),(y+v)/2+o*cos(r),z,dist(a,b)+.025,w,h,c,r)
def edges(p):return zip(p,p[1:])
def disk(x,y,z,r,h,c,n=10):prism([(x+r*cos(k*tau/n),y+r*sin(k*tau/n)) for k in range(n)],z,h,c)
cream='ffedce';dark='324450';glass='446679';iron='394451';red='b85339'
extent=max(max(abs(x),abs(y)) for _,_,path in ways for x,y in path)+800
box(0,0,-1,extent*2,extent*2,1,'ccbdac')
exec(open('district.py').read())
exec(open('sovetskaya.py').read())
for i,t,p in ways:
 if t.get('leisure')=='park' or t.get('landuse')=='grass':prism(p,.01,.095 if i!='515859529' else .005,'91b461' if i!='515859529' else 'e6d3ad')
 if t.get('amenity')=='fountain':
  prism(p,.1,.4,'eee0c8','49babf')
  for a,b in edges(p):line(a,b,.4,.5,cream,.17)
 if t.get('amenity')=='parking':prism(p,.02,0,'a5a09a')
flush('01 • Площадь и сквер')
for i,t,p in ways:
 typ=t.get('highway');w={'primary':9,'secondary':8,'tertiary':10,'residential':7,'service':3.7,'unclassified':6,'footway':1.9,'path':1.6,'pedestrian':5}.get(typ)
 if not w:continue
 # Lenina: keep the walking strip between the shop fronts and curbside furniture.
 if i=='357794049':
  p=[p[0],site(15.1,23.9),site(15.1,27.7),site(15.1,102),site(14.55,112),site(14.55,246),*p[3:]]
 elif i=='1449573250':
  p=[*p[:-1],site(15.1,27.7)]
 for a,b in edges(p):
  if dist(a,b)<.1:continue
  L=dist(a,b);r=atan2(b[1]-a[1],b[0]-a[0])
  if typ=='footway' and t.get('footway')=='crossing':continue
  z=.04 if w<3 else .06 if w<6 else .12
  c='e0d3bd' if w<3 or typ=='pedestrian' else '868487' if w<6 else '62626b'
  z+=.009*((int(i)*.613+a[0]*.37)%1)
  line(a,b,w,z,c);disk(*a,z+.0008,w/2,0,c)
  if w>=7:
   for s in [-1,1]:line(a,b,.17,.138,'ede3c9',0,s*(w/2-.38))
   for k in range(int(L/7)):box(a[0]+(k*7+2)*cos(r),a[1]+(k*7+2)*sin(r),.14,3,.14,0,cream,r)
 if len(V)>45000:flush('02 • Улицы')
flush('02 • Улицы')
for i,t,p in ways:
 if t.get('railway')=='tram':
  for a,b in edges(p):
   line(a,b,3,.145+.003*(a[0]%1),'827975')
   for o in [-.76,.76]:line(a,b,.14,.15,iron,.025,o)
flush('03 • Трамвай')
exec(open('crossings.py').read())
crossing_axes=draw_crossings()
exec(open('details.py').read())
exec(open('court.py').read())
exec(open('noir.py').read())
pal=['dfab73','d8c6a9','c47b59','e5c08b','afbab1','e7d8b7','cc957a']
for i,t,p in ways:
 x,y=center(p);gov=i=='114514976'
 if not gov and ('building' not in t or not(-340<x<170 and -245<y<255)):continue
 if p[0]!=p[-1]:continue
 n=7 if gov else int(float(t.get('building:levels','2').split(';')[0]))
 n=max(1,n);floor=3.45 if n>3 else 4.1;H=n*floor+.5
 col={'95936846':'83bfc9','95936832':'d9b891','95936847':'e4b576','173305005':'d89168','95936845':'a6533d','95936835':'a2b8c2'}.get(i,random.choice(pal))
 roof=random.choice(['655e5a','6a7778','936051','566575','9a5542']) if n<=3 else '918e84'
 col={'175633463':'b67265','95936840':'efcb62','95936832':'e2b764','173305005':'efd15e','95936847':'e09270','357562770':'914633','175633437':'a5c4d5','175633462':'a5c4d5','175633414':'c2b9a2'}.get(i,col)
 if i=='357562770':
  # Match random draws of the two short elevations.
  for end in (p[:2],p[2:4]):
   for j in range(round(dist(*end)/3.35)):
    for f in range(n):random.choice(range(4))
    if j%7==2:random.choice(range(3))
  blocks.append(p)
  exec(open('central.py').read())
  central(p)
  continue
 if i in ('95936851','95936845','175633399'):
  # Keep the existing seeded colour sequence for the rest of the quarter.
  for a,b in edges(p):
   for j in range(max(1,round(dist(a,b)/3.35))):
    for f in range(n):random.choice(range(4))
    if j%7==2:random.choice(range(3))
  blocks.append(p)
  if i=='95936851':noir(p)
  if i=='95936845':octplan=p
  continue
 if i in ('1449575213','1536413273'):continue # custom kiosks
 if i in ('95936844','175633482'):
  gateway(i=='95936844')
  continue
 if i=='175633474':n=3;H=12.8;col='c17359'
 if i=='175633464':col='508663';roof='35635a'
 if i=='175633414' :n=3;H=12.8
 if i in ('95936846','173305005','95936832','95936847'):roof='59616b'
 if gov:
  x,y=-6.5,176
  p=[(x+47*(a*.84+b*.54),y+47*(-a*.54+b*.84)) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]]
  for j,(a,b) in enumerate(edges(p)):line(a,b,16,0,"e7dac3",H+.05*(j%2),8)
 else:
  prism(p,0,H,col,roof);blocks.append(p)
 for a,b in edges(p):
  L=dist(a,b)
  if L<.4:continue
  r=atan2(b[1]-a[1],b[0]-a[0]);u,v=cos(r),sin(r)
  def part(s,o,z,w,d,h,c):box(a[0]+s*u-v*o,a[1]+s*v+u*o,z,w,d,h,c,r)
  for z,d,h,c in [(0,.26,.65,'83776c'),(floor,.32,.24,cream),(H-.28,.53,.44,cream),(H+.16,.39,.2,roof)]:line(a,b,d,z,c,h)
  if gov:
   line(a,b,.6,3,glass,H-5)
   for k in range(31):part(k*L/31,0,0,.65,1.9,H-4,cream)
   part(L/2,0,H-4,L+2,2.4,4.55,'f2eada')
   for k in range(31):part(k*L/31,0,H-4,.18,2.64,4.55,'d4caba')
   part(L/2,16,3,L-31,.42,H-7,glass)
   continue
  if (i in ('95936840','95936847','175633463') and (a,b)==(p[0],p[1])) or (i=='95936840' and (a,b)==(p[1],p[2])):
   if i!='95936847':
    for j in range(max(1,round(L/3.35))):
     for f in range(n):random.choice(range(4))
     if j%7==2:random.choice(range(3))
   continue
  if i=='175633464' and (a,b)==(p[4],p[5]):
   for j in range(round(L/3.35)):
    for f in range(n):random.choice(range(4))
    if j%7==2:random.choice(range(3))
   for j in range(13):
    s=L*(j+.5)/13
    for f in range(4):
     z=.56+3.45*f
     part(s,0,z,1.76,.36,2.58,cream)
     part(s,0,z+.12,1.46,.43,2.34,'3c5361')
     part(s,0,z+1.79,1.5,.51,.08,iron)
     for k in (range(-3,4) if not f else [0]):part(s+.2*k,0,z+.11,.045,.5,2.36,iron)
    if j in [0,5,9,12]:
     for k in range(25):part(s-L/26,0,.4+.53*k,.65,.68,.46,'719979')
   for z in [3.38,6.83,10.28,13.71]:part(L/2,0,z,L,.82,.22,cream)
   continue
  if facade():continue
  if L<2.1:continue
  count=max(1,round(L/3.35))
  for j in range(count):
   s=(j+.5)*L/count
   for f in range(n):
    door=f==0 and j%7==2;z=.21 if door else f*floor+1
    w=min(min(L/count*.7,L/count-1.42) if n<=3 and j in (0,count-1) else L/count*.7,2.4 if f==0 else 1.48);h=2.95 if door else floor-.0-1.42
    w=max(.55,w)
    part(s,0,z,w,.16,h,glass if i=='175633474' and f==2 else random.choice([glass,dark,'537383','f6c477']))
    if n<=3:
     part(s,0,z+h,w+.38,.42,.2,cream);part(s,0,z,w+.24,.38,.16,cream)
     part(s,0,z,.095,.24,h,cream)
    if door:
     part(s,0,3.25,w+.54,1.9,.27,random.choice([red,'2b726a',iron]))
  if n<4:
   for s in [.37,L-.37]:part(s,0,.6,.54,.42,H-.65,cream)
 if not gov:
  a,b=max(edges(p),key=lambda q:dist(*q));r=atan2(b[1]-a[1],b[0]-a[0]);u,v=cos(r),sin(r)
  X=[m*u+l*v for m,l in p];Y=[l*u-m*v for m,l in p];A,B=min(X),max(X);D,E=min(Y),max(Y)
  area=abs(sum(m*l-k*j for (m,j),(k,l) in edges(p)))/2
  if area>.83*(B-A)*(E-D) and (n<=4 or i=='95936832'):
   def pt(s,o,h):return (s*u-o*v,s*v+o*u,H+h)
   q=[pt(s,o,.38) for s,o in [(A,D),(B,D),(B,E),(A,E)]]
   g=(E-D)*.33;left=pt(A+g,(D+E)/2,3.2);right=pt(B-g,(D+E)/2,3.2)
   for facepts in [[q[0],q[1],right,left],[q[1],q[2],right],[q[2],q[3],left,right],[q[3],q[0],left]]:face(facepts,roof)
  elif area>300:
   for j in range(1,5):
    m=a[0]+(b[0]-a[0])*j/5;l=a[1]+(b[1]-a[1])*j/5
    part(dist(a,b)*j/5,3 if (x-m)*(-v)+(y-l)*u>0 else -3,H,2,1.5,1.05,'b0a799')
 flush('Правительство' if gov else t.get('addr:street','Дом')+' '+t.get('addr:housenumber','')+' • '+i)
for a,b,c,d in [(78,102,81,111),(54,63,88,108),(45,60,44,55),(61,80,43,52)]:
 p=[(26-.84*u-.54*v,14+.54*u-.84*v) for u,v in [(a,c),(b,c),(b,d),(a,d),(a,c)]]
 blocks.append(p);prism(p,0,4.7,'bdb4a6','83888a')
 for A,B in edges(p):
  line(A,B,.33,4.7,'ded5c4',.33)
  line(A,B,.12,2.4,glass,1.15)
 flush('По снимку • двор '+str(a))

def tree(x,y,max_radius=10):
 h=random.uniform(4.6,8.4);disk(x,y,.1,.23,h*.65,'655043',6)
 c=random.choice(['769537','53824a','398061','92ab44','568546','bba832'])
 rings=[]
 for k,(z,w) in enumerate([(.38,.16),(.61,.36),(.9,.28),(1.12,.09)]):
  ring=[]
  for j in range(8):
   a=j*pi/4+.37*k;r=min(max_radius,w*h*random.uniform(.79,1.14));ring.append((x+r*cos(a),y+r*sin(a),h*(z+random.random()*.09)))
  if rings:
   for j in range(8):
    face([rings[-1][j-1],rings[-1][j],ring[j]],c);face([rings[-1][j-1],ring[j],ring[j-1]],c)
  rings.append(ring)
 face(ring,c)
for i,t,p in ways:
 if t.get('landuse')=='grass':
  x,y=center(p)
  if -220<x<100 and -200<y<200:
   tree(x,y)
   for a,b in edges(p):
    for j in range(1,int(dist(a,b)/9)):
     f=j*9/dist(a,b);tree(x*.24+.76*(a[0]*(1-f)+b[0]*f),y*.24+.76*(a[1]*(1-f)+b[1]*f))
for n in root.findall('node'):
 if tags(n).get('natural')=='tree':tree(*nodes[n.get('id')])
parked=[]
for X,Y,u,v,L in [(26,12,-.54,-.84,263),(26,19,-.84,.54,270),(-154,130,-.54,-.84,245)]:
 for side in (-1,1):
  for j in range(20,L,10):
   d=side*(8 if X<0 else 13);x=X+j*u-v*d;y=Y+j*v+u*d
   if X<0 and side==-1:x+=2.2*v;y-=2.2*u
   # Keep the Sovetskaya corner lamp on the pavement, east of the tram switch.
   if Y==19 and side==1 and j==210:x-=5.6*u+2.7;y-=5.6*v+4.2
   # Shift street furniture along the curb, keeping the crossing approach clear.
   if in_crossing(x,y):
    for shift in (3.4,-3.4,4.7,-4.7):
     if not in_crossing(x+shift*u,y+shift*v):
      x+=shift*u;y+=shift*v
      break
   west=(27.5-x)*.842+(y-17.5)*.54
   south=(27.5-x)*.54+(17.5-y)*.842
   if (219<west<230 and 18<south<56) or (205<west<210 and 28<south<38) or (9<west<15 and min(abs(south-s) for s in [36,62,96])<5):continue
   # Keep the shopfronts clear, planting the trees on the opposite verge.
   if Y==19 and side==1 and 115<west<180 and j%30:
    if random.random()<.77:tree(x+v*32+u*5,y-u*32+v*5)
   elif j%30==0:
    if Y==19 and side==1 and j==120:x-=6*u;y-=6*v
    disk(x,y,.1,.14,5,iron,6);disk(x,y,5,.45,.65,'ffd689',6);disk(x,y,5.65,.55,.18,iron,6)
   elif random.random()<.77:tree(x,y)
   if random.random()<.37:
    x+=v*d*.53;y-=u*d*.53;r=atan2(v,u)
    parked.append((x,y,r,random.choice([cream,iron,red,'d9a13a','77989a'])))
flush('04 • Деревья и улица')
for x,y,r,paint in parked:
 box(x,y,.36,4.35,1.94,.85,paint,r);box(x,y,1.21,2.52,1.78,.6,glass,r);box(x,y,1.81,2.36,1.78,.1,cream,r)
flush('StaticCars')
for x,y in [(-120,-67),(-109,-44),(-132,-54),(-102,-63)]:
 box(x,y,.45,3,.72,.21,'995938',-.57);box(x,y,.15,2,.48,.32,iron,-.57)
flush('05 • Транспорт и скамейки')
for k in range(2):
 x=-72.50+k*8.6;y=79.98-k*5.5
 box(x,y,.1,8,2.3,1,red,-.57);box(x,y,1.1,8,2.32,1.5,glass,-.57);box(x,y,2.6,8,2.35,.27,cream,-.57)
flush('StaticTram')
exec(open('park.py').read())
exec(open('murals.py').read())
exec(open('oktava.py').read())
oktava(octplan)
street_work()
exec(open("engels.py").read())
engels()
exec(open('boundaries.py').read())
street_barriers()
json.dump(blocks,open('walls.json','w'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('Tula.glb'),export_yup=True)
bpy.ops.object.light_add(type='SUN',location=(0,0,180));sun=bpy.context.object;sun.rotation_euler=(.58,-.54,-.35);sun.data.energy=3.6;sun.data.angle=.11
S.world=bpy.data.worlds.new('Sky');S.world.color=(.52,.62,.8)
bpy.ops.object.camera_add(location=(-95,-458,446));S.camera=cam=bpy.context.object;cam.rotation_euler=(pi/4,0,0);cam.data.type='ORTHO';cam.data.ortho_scale=352;cam.data.clip_end=1600
S.render.engine='CYCLES';S.cycles.samples=7;S.cycles.use_denoising=True;S.render.resolution_x=1800;S.render.resolution_y=1400;S.view_settings.view_transform='Standard'
S.render.filepath='//Tula.png'
bpy.context.preferences.filepaths.save_version=20
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Tula.blend'))
bpy.ops.render.render(write_still=True)
