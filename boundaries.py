# Follow the same five half-planes as world/navigation.js, with clearance for the hero.
def street_barriers():
 cfg=json.load(open('world/limits.json'))
 ox,oy=cfg['origin']
 ex,ey=cfg['axis']
 e,n=ex/hypot(ex,ey),ey/hypot(ex,ey)
 def point(w,s):return ox-e*w-n*s,oy+n*w-e*s
 gap=.31
 left,right=cfg['minWest']-gap,cfg['maxWest']+gap
 top=cfg['minSouth']-gap
 x,y=cfg['minX']-gap,cfg['minY']-gap
 # Uchotny Lane: turn the boundary inside the two buildings, clear of the road.
 join=cfg['uchetny']['endWest']
 fence=cfg['uchetny']['south']+gap
 corners=[point(left,top),point(right,top),point(right,(ox-e*right-x)/n),
          (x,y),point(join,(oy+n*join-y)/e),point(join,fence),point(left,fence)]
 # Skip solid building footprints, including where the far boundary cuts a facade.
 bounds=[(min(q[0] for q in p),max(q[0] for q in p),min(q[1] for q in p),max(q[1] for q in p),p) for p in blocks]
 def occupied(a,b):
  for xmin,xmax,ymin,ymax,p in bounds:
   if xmin<=a<=xmax and ymin<=b<=ymax:
    if sum((v>b)!=(t>b) and a<u+(b-v)*(s-u)/(t-v) for (u,v),(s,t) in edges(p))%2:return True
  return False
 metal='35454c';cap='a6b0a9'
 def section(a,b,far):
  length=dist(a,b)
  if length<.1:return
  count=ceil(length/(2.6 if far else 3.15))
  angle=atan2(b[1]-a[1],b[0]-a[0])
  def at(t):return tuple(u+(v-u)*t/count for u,v in zip(a,b))
  height=1.86 if far else 1.17
  for i in range(count+1):
   X,Y=at(i)
   box(X,Y,.02,.15,.15,height,metal,angle)
   box(X,Y,height,.185,.185,.07,cap,angle)
   box(X,Y,height-.19,.158,.158,.09,'ffb138' if i%3==0 else 'dfddce',angle)
  for z in [.38,height-.08]:line(a,b,.088,z,metal,.09)
  for i in range(count):
   if far:
    line(at(i),at(i+1),.23,.02,'928f82',.34)
    for k in range(8):
     box(*at(i+(k+.5)/8),.4,length/count*.097,.09,1.34,['536968','607977','536968'][k%3],angle)
   else:
    # Shallow chevrons in the pedestrian railing.
    for u,v in [(0,.5),(.5,1)]:
     A,B=at(i+u),at(i+v)
     z1,z2=(.45,1.1) if u==0 else (1.1,.45)
     for off in [-.025,.025]:
      dx,dy=-sin(angle)*off,cos(angle)*off
      face([(X+dx,Y+dy,Z) for (X,Y),Z in [(A,z1),(B,z2),(B,z2+.059),(A,z1+.059)]],metal)
 # Central Lane meets Sovetskaya at its first segment. Allow for turning clearance.
 lane=next(p for ident,t,p in ways if ident=='58644473')
 (ax,ay),(bx,by)=lane[:2]
 dx,dy=bx-ax,by-ay
 def lane_entry(x,y):
  return abs((x-ax)*dy-(y-ay)*dx)<(3+.85)*hypot(dx,dy)
 # Project platforms onto their street railing, including the game's spawn stop.
 def station(x,y):return (ox-x)*n+(oy-y)*e
 stops={
  1:[station(*nodes[key]) for key in ('12294721636','4242593789')],
  6:[station(*nodes['897905627']),station(-33,-52)]
 }
 for i,(a,b) in enumerate(edges(corners+[corners[0]])):
  steps=ceil(dist(a,b)/.12)
  def sample(k):return tuple(u+(v-u)*k/steps for u,v in zip(a,b))
  start=None
  for k in range(steps+1):
   free=k<steps and not occupied(*sample(k+.5)) and not in_crossing(*sample(k+.5))
   if free and i==0 and lane_entry(*sample(k+.5)):free=False
   if free and i in stops:
    along=station(*sample(k+.5))
    if any(abs(along-stop)<5.2 for stop in stops[i]):free=False
   if free and start is None:start=k
   if not free and start is not None:
    section(sample(start),sample(k),i in (2,3,4,5))
    start=None
  flush('Граница квартала • '+['Советская','Энгельса','Запад','Юг','Стык','Учётный','Ленина'][i])
