# One continuous axis per OSM crossing. Distances below follow the street grid in metres.
def draw_crossings():
 cfg=json.load(open('world/limits.json'))
 ox,oy=cfg['origin']
 ex,ey=cfg['axis']
 e,n=ex/hypot(ex,ey),ey/hypot(ex,ey)
 def point(w,s):return ox-e*w-n*s,oy+n*w-e*s
 # Road edges, then ends of the paved approaches. Keep the signal poles outside the stripes.
 spans={
  '345641544':(False,24.2,-11.3,7.8,-16.1,11.5),
  '986147224':(True,17.4,-10,10.2,-21.5,17.5),
  '986147222':(True,-24.6,-9.6,9.3,-19.3,16.4),
  '491869057':(True,200.3,-9.8,10.1,-23.4,17.5),
  '491869159':(False,-23.2,205.5,212.5,201.3,216),
  '1037927660':(False,232,106.7,112.7,106.7,114.9)
 }
 openings=[]
 for ident,t,path in ways:
  if t.get('highway')!='footway' or t.get('footway')!='crossing':continue
  if ident in spans:
   vertical,axis,lo,hi,start,stop=spans[ident]
   def at(d):return point(axis,d) if vertical else point(d,axis)
   a,b=at(lo),at(hi)
   for edge,end in [(lo,start),(hi,stop)]:
    if abs(edge-end)>.1:
     line(at(edge),at(end),3.95,.099,'e3d3bb',.019)
     if abs(edge-end)>1:
      sign=1 if end>edge else -1
      for j in range(3):
       line(at(edge+sign*(.39+j*.15)),at(edge+sign*(.49+j*.15)),3.68,.125,'e4b453',.013)
   first,last=at(start),at(stop)
  else:
   a,b=first,last=path[0],path[-1]
  L=dist(a,b)
  if L<.9:continue
  angle=atan2(b[1]-a[1],b[0]-a[0])
  count=max(1,round((L-.42)/.97))
  pitch=(L-.42)/count
  for k in range(count):
   offset=.21+(k+.5)*pitch
   box(a[0]+offset*cos(angle),a[1]+offset*sin(angle),.162,.49*pitch,4,0,'fff5db',angle)
  openings.append((first,last,2.52))
 flush('02 • Пешеходные переходы')
 return openings

def in_crossing(x,y):
 for (a,b),(u,v),radius in crossing_axes:
  dx,dy=u-a,v-b
  t=max(0,min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
  if hypot(x-a-t*dx,y-b-t*dy)<=radius:return True
 return False
