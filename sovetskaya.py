# Street elevations traced from the 2025 panorama sequence.
def frontage(origin,engels=False):
 ink='272932'; ivory='f5e9d8'; gold='e5ad51'; slate='435265'
 def pos(t,d,z):
  return (*site(origin+d,t),z) if engels else (*site(t,origin-d),z)
 def bar(t,z,w,h,color,d=.24,th=.09):
  box(*pos(t,d,z),w,th,h,color,angle-pi/2 if engels else angle)
 def shape(points,d,color):
  face([pos(x,d,z) for x,z in points],color)
 def roundtop(t,z,r,h,color,d):
  shape([(t+r*cos(k*pi/12),z+h*sin(k*pi/12)) for k in range(13)],d,color)
 def pane(t,z,w,h,frame=ivory,curve=0,light=False):
  bar(t,z-.1,w+.24,h+.2,frame,.24)
  bar(t,z,w,h,'f6c477' if light else '496073',.30)
  if curve:
   roundtop(t,z+h,r=w/2+.12,h=curve+.13,color=frame,d=.31)
   roundtop(t,z+h,w/2,curve,'405468',.33)
  bar(t,z,.075,h,frame,.36)
  bar(t,z+h*.72,w,.075,frame,.365)
  bar(t,z-.16,w+.35,.12,frame,.32,.27)
 def awning(t,width,color):
  for j in range(5):
   a=j/5;b=(j+1)/5
   def edge(f,side):return pos(t+side*width/2,.32+1.23*f,3.54-.68*f*f)
   face([edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)],color)
  bar(t,2.7,width,.17,color,1.55)
  for j in range(10):
   x=t+width*((j+.5)/10-.5)
   shape([(x+width*.05*cos(k*pi/8),2.71-.085*sin(k*pi/8)) for k in range(9)],1.58,color)
 def flowers(t,z):
  bar(t,z,1.27,.23,'765141',.47,.4)
  for j in range(7):
   x=t+(j-3)*.17
   bar(x,z+.2,.21,.18+.08*(j%2),'487443',.54,.24)
   bar(x,z+.31+(j%3)*.043,.105,.1,[ivory,'ef9742','ce4539'][j%3],.69)
 def band(t,w,z,color):bar(t,z,w,.16,color,.21,.48)
 if engels or origin==20.3:
  start,end=(20.4,57.1) if engels else (164.2,199.3)
  mid=(start+end)/2
  for z in [3.56,4.59,8.48,12.34]:band(mid,end-start,z,ivory)
  for j in range(14):
   t=start+(end-start)*(j+.5)/14
   pane(t,4.88,1.18,2.28,light=j%5==1)
   pane(t,8.94,1.18,2.43,light=j%7==3)
   roundtop(t,7.58,.91,.69,ivory,.34)
   roundtop(t,7.58,.77,.53,'dfb856',.36)
   if j%2:
    for k in range(5):bar(t+(k-2)*.34,7.26,.105,.35,ivory,.39)
    bar(t,7.56,1.87,.11,ivory,.39)
   else:bar(t,7.32,.34,.32,ivory,.4)
   if j%2==0:
    for delta in [.14,.44]:bar(t-(end-start)/28+delta,.32,.205,11.91,ivory,.18,.27)
   if engels and j==12:
    bar(t,.14,1.95,2.45,'5d372a',.31)
    roundtop(t,2.58,.975,.78,'5d372a',.33)
   else:
    door=j in ([4,8] if engels else [3,6,9])
    pane(t,.24 if door else .69,1.68,3.05 if door else 2.6)
    if (engels and j<3) or (not engels and j>10):flowers(t,.43)
  if not engels:
   for j in range(17):
    f=pi*j/16
    bar(188+1.26*cos(f),.35+2.78*sin(f),.38,.43,'366a40',.64,.46)
    bar(188+1.26*cos(f),.48+2.78*sin(f),.15,.14,'e98935',.91)
 elif origin==20.1:
  for z in [4.51,8.41,12.38]:band(127.5,23.2,z,ivory)
  for j in range(5):
   t=118.25+j*4.62
   bar(t,3.54,4.08,.96,'c3ac97')
   if j<2:
    bar(t,.05,4.6,.82,'515258',.27,.26)
    bar(t,.86,3.84,2.55,ivory,.28)
    bar(t,.9,3.62,2.43,'394f5a',.36)
    for i in range(-2,3):bar(t+i*.89,2.18 if abs(i)<2 else .87,.075,1.17 if abs(i)<2 else 2.48,ink,.44)
    bar(t,2.15,3.65,.09,ink,.45)
    if not j:
     bar(t,.04,1.12,2.1,ink,.5)
     bar(t,.1,.95,1.94,'57717b',.56)
     bar(t+.38,.84,.04,.62,ivory,.64)
    else:
     tile(t,19.36,.45,3,.44,.09,'423b37',True)
     for x in [-1.32,1.32]:tile(t+x,19.36,.04,.09,.43,.42,ink)
    face([pos(t+i,depth,z) for i,depth,z in [(-2,.35,3.58),(2,.35,3.58),(2,1.98,3),(-2,1.98,3)]],ink)
    plaque(t,18.12,2.75,'МИСТЕР ЧАШКА' if not j else 'КОФЕ. ЗАВТРАКИ. ВИНО.',4,pi,ink,.52)
    bar(t,2.99,4,.06,slate,2.12)
   else:pane(t,.28,3.57,3.06,ink)
   for offset in [-.94,.94]:
    for k in range(2):
     z=5.04+k*3.93
     pane(t+offset,z,1.38,2.74,ivory,0,(j+k+offset)>5)
     bar(t+offset,z+2.81,.32,.31,ivory,.35)
   if j==3:awning(t,3.96,ink)
   for k in range(18):bar(t-2.27,.39+k*.66,.53,.62,'ae675a',.19,.25)
 elif origin==20:
  ochre='edbb60'
  for z in [4.68,8.46,12.21,12.55]:band(151.5,25,z,ochre)
  for j in range(6):
   t=141.22+4.12*j
   for z in [5,8.98]:
    for sign in [-1,1]:pane(t+sign*.82,z,1.19,2.15,ochre,.7)
    bar(t,z-.1,.22,2.44,ochre,.41)
    for k in [-.06,.08,2.03,2.2]:bar(t,z+k,.39,.11,ochre,.44)
   for k in range(12):bar(t+1.96,4.96+.59*k,.45,.5,'dfa747',.22,.21)
  for j in range(5):
   t=147.35+j*3.59
   pane(t,.23 if j==2 else .73,3.03,3.01 if j==2 else 2.51,ink)
   awning(t,3.24,'008675')
   if j!=2:bar(t,.13,3.57,.51,'315951',.21,.38)
  for j in range(24):
   def arc(k,r):return (143+r*cos(pi*k/24),2.65+r*.645*sin(pi*k/24))
   shape([arc(j,2.25),arc(j,2.56),arc(j+1,2.56),arc(j+1,2.25)],.31,ochre)
  for t in (140.48,145.52):
   bar(t,.14,.67,2.58,ochre,.17,.35)
   flowers(t,.25)
  bar(154.5,3.56,18.48,1.02,'187544',.34,.16)
  for z in [3.58,4.52]:bar(154.5,z,18.5,.055,'edcf8b',.58)
 else:
  # Lomov house: tall glazed bays, coloured inserts and the entrance medallion.
  band(71.55,64.7,12.3,ivory)
  bar(64.75,.4,43,7.46,ivory,.1,.26)
  for j in range(23):
   t=40.65+2.8*j
   pane(t,8.62,1.74,2.63,light=j%7==1)
   if 1<=j<=15:
    bar(t-1.37,.51,.51,6.99,ivory,.38,.32)
    bar(t-1.37,7.35,.78,.2,ivory,.44,.45)
    if j==8:
     pane(t,.22,2.35,2.8,'ac5b43')
     bar(t,3.16,3.22,.15,ink,.88,1.62)
     bar(t,3.4,2.95,3.98,ink,.36)
     for radius,d,color in [(1.74,.51,ink),(1.57,.54,ivory),(1.32,.56,'597777')]:
      shape([(t+radius*cos(k*tau/24),5.41+radius*sin(k*tau/24)) for k in range(24)],d,color)
     for k in range(8):
      f=k*pi/4
      shape([(t,5.41),(t+1.25*cos(f-.32),5.41+1.25*sin(f-.32)),(t+1.25*cos(f+.32),5.41+1.25*sin(f+.32))],.58,[gold,'a54839'][k%2])
     continue
    pane(t,.52,1.94,6.7,ink)
    for sign in [-1,1]:
     bar(t+sign*.36,.56,.27,2.11,'d78736',.44)
     bar(t+sign*.77,.52,.085,6.7,ink,.44)
    bar(t,2.76,1.98,1.61,ink,.44)
    for k in range(4):
     x=t+(k%2-.5)*.81;z=3.19+(k//2)*.74
     shape([(x-.38,z),(x,z+.34),(x+.38,z),(x,z-.34)],.51,[ivory,'ac533f','51877e',gold][(k+j)%4])
    bar(t,.94,2.25,.065,ink,.85)
    for e in [-1,1]:bar(t+e*.93,.21,.06,.75,ink,.85)
   else:
    pane(t,4.42,1.6,2.32,ivory,.67)
    if j<17 or j%2==0:pane(t,.27,2.32,2.81,ink)
  for j,t in enumerate([92,97.5,102]):
   bar(t,.52,2.05,.17,'754b38',.84,.77)
   for e in [-1,1]:bar(t+e*.82,.14,.12,.43,ink,.84,.68)
   for k in range(8):bar(t+(k-3.5)*.23,.66,.24,.46+.46*cos(k*.85+j),'ee893c' if j%2==0 else 'eecf49',.58)
 flush('Панорама • '+('Энгельса' if engels else 'Советская '+str(origin)))
