# Local coordinates start at the northern corner. S along Engels, D into the building.
def noir(p):
 origin=p[0]
 angle=atan2(p[6][1]-origin[1],p[6][0]-origin[0])
 ux,uy=cos(angle),sin(angle)
 L=dist(origin,p[6]);W=dist(origin,p[1]);D=dist(p[5],p[6]);end=L-dist(p[4],p[5])
 def xy(s,d):return origin[0]+s*ux-d*uy,origin[1]+s*uy+d*ux
 def B(s,d,z,w,b,h,c):box(*xy(s,d),z,w,b,h,c,angle)
 brick='454649';edge='34363f';frame='171e29';bronze='b09a78';cap='282f3b'
 panes=['416079','334b61','405a70','50687b','385165']
 H=14.9;R=18.92
 prism(p,0,H,brick,'454954')
 B(L/2,W/2,H,L,W,R-H,frame)
 B(L/2,W/2,R,L+.18,W+.18,.17,cap)
 B(L/2,W/2,R+.17,L-.6,W-.6,.065,'525964')
 # Low roof pitches behind the parapet. The wing stops below the glazed crown.
 def pt(s,d,z):return (*xy(s,d),z)
 q=[pt(.4,.4,R+.25),pt(L-.4,.4,R+.25),pt(L-.4,W-.4,R+.25),pt(.4,W-.4,R+.25)]
 a=pt(10,W/2,R+1.36);b=pt(L-10,W/2,R+1.36)
 for poly,c in zip([[q[0],q[1],b,a],[q[1],q[2],b],[q[2],q[3],a,b],[q[3],q[0],a]],['434b56','3a404b','4a535e','3a414c']):face(poly,c)
 for j in range(1,80):
  s=j*L/80
  for sign in (-1,1):
   l=min(1,s/10,(L-s)/10)
   y0=.4 if sign==1 else W-.4
   y1=y0+sign*(W/2-.4)*l
   face([pt(s-.032,y0,R+.273),pt(s+.032,y0,R+.273),pt(s+.032,y1,R+.273+l*1.11),pt(s-.032,y1,R+.273+l*1.11)],'626976')
 for s in [18,48,80,99]:
  B(s,14.4,R+1,3.8,2.1,1.08,cap)
  B(s,14.4,R+2.08,4,2.2,.1,'727879')
  for j in range(8):B(s-1.42+j*.4,14.4,R+2.18,.21,1.6,.03,edge)
 flush('NOIR • Объём и кровля')
 def wall(name,length,fn,glazed=True):
  def F(s,o,z,w,t,h,c):fn(s,o,z,w,t,h,c)
  def panel(s,z,w,h,cols,seed):
   F(s,.075,z,w,.16,h,frame)
   for k in range(cols):
    X=s-w/2+w/cols*(k+.5)
    F(X,.169,z+.085,w/cols-.087,.05,h-.17,panes[(seed+k)%5])
   for t in [.32,.8]:F(s,.206,z+t*h,w,.056,.055,frame)
   F(s,.18,z-.05,w+.12,.33,.083,edge)
  def portal(s,width):
   F(s,.1,.15,width,.38,H-.15,frame)
   for j in range(3):panel(s,1.6+j*4.4,width-.12,4.23,7,3+j)
   for j in range(9):
    if j in [3,4,5]:z=5.1
    else:z=.15
    a=s+(j-4)*(width-.45)/8
    F(a,.68,z,.21,1.31,R+.34-z,cap)
    F(a,1.35,z,.12,.08,R+.34-z,'899096')
   F(s,1.09,4.87,width*.46,2.38,.22,frame)
   F(s,1.93,4.82,width*.4,.12,.06,'ffe4a3')
   for k in range(5):F(s,1.76-.31*k,.1,.42*width,1.1,.16*(k+1),'676971')
   panel(s,.91,width*.36,3.76,4,1)
  F(length/2,.055,0,length,.18,.23,edge)
  if glazed:
   N=round(length/1.49)
   for j in range(N):
    s=(j+.5)*length/N
    F(s,.083,H+.13,length/N-.072,.12,R-H-.27,panes[(j//3+j%2)%5])
    if j%7==3:F(s,.173,H+.16,.32,.13,2.86,frame)
   for z in [H+.04,H+.69,R-1.07,R-.11]:F(length/2,.149,z,length,.13,.105,cap)
   F(length/2,.15,H-.16,length,.38,.16,edge)
  if name=='Энгельса':
   portal(12,9.2)
   # Raised horizontal brick courses on the blind corners.
   for s in [3.25,length-3.32]:
    for j in range(93):
     F(s,.237,.27+j*.155,6.06,.023,.025,['505154','48494c','525355'][j%3])
   pitch=(length-25)/15
   for j in range(15):
    s=18.1+pitch*(j+.5)
    F(s-pitch/2,.19,.15,1.21,.53,H-.21,brick)
    for k in range(3):
     z=1.73+4.38*k
     reverse=1 if (j//2)%2 else -1
     if k>0 and (j+k)%4==0:
      panel(s,z,4.37,3.95,4,j)
      F(s+reverse*2.15,.59,z-.18,.49,1.21,4.32,bronze)
      F(s,.61,z-.13,4.36,1.29,.14,cap)
      F(s,1.23,z+.87,4.36,.09,.07,frame)
     else:
      panel(s-.81*reverse,z,2.63,3.96,2,j+k)
      panel(s+1.57*reverse,z,1.13,3.96,1,j+k+1)
    panel(s-.81*reverse,.31,2.6,.94,2,0)
    panel(s+1.57*reverse,.31,1.1,.94,1,1)
   for s in [3.25,length-3.32]:
    for k in range(3):F(s,.11,.25+4.86*k,6.12,.25,4.78,'46464c')
  elif name=='Двор':
   courtyard(xy,B,W,end,angle)
  elif name=='Юг':
   portal(21,8.52)
   for j in range(5):
    for k in range(4):panel(1.58+j*3.12,1.44+3.36*k,1.23,2.92,1,k+j)
  elif name=='Север':
   portal(13.45,9.7)
   for j in [2,6]:
    for k in range(3):F(j,.12,.22+k*4.88,3.89,.27,4.79,'47484d')
   F(16,.9,3.16,14,2.35,.35,cap)
   for j in range(14):F(9.5+j,1.95,3.5,.9,.42,.49,'577044')
  else:
   n=max(2,round(length/4.28))
   for j in range(n):
    for k in range(3):panel((j+.5)*length/n,1.53+k*4.42,2.1,3.84,2,j+k)
  flush('NOIR • '+name)
 wall('Энгельса',L,lambda s,o,z,w,t,h,c:B(s,-o,z,w,t,h,c))
 wall('Север',W,lambda s,o,z,w,t,h,c:B(-o,s,z,t,w,h,c))
 wall('Юг',W,lambda s,o,z,w,t,h,c:B(L+o,s,z,t,w,h,c))
 wall('Двор',end,lambda s,o,z,w,t,h,c:B(s,W+o,z,w,t,h,c))
 wall('Верх двора',L-end,lambda s,o,z,w,t,h,c:B(end+s,W+o,z,w,t,h,c) if z>=H-.2 else None)
 wall('Крыло',D-W,lambda s,o,z,w,t,h,c:B(L+o,W+s,z,t,w,h,c),False)
 wall('Крыло • восток',L-end,lambda s,o,z,w,t,h,c:B(end+s,D+o,z,w,t,h,c),False)
 wall('Крыло • север',D-W,lambda s,o,z,w,t,h,c:B(end-o,W+s,z,t,w,h,c),False)
 for d in [5,13,28]:
  X,Y=xy(L+3.6,d)
  disk(X,Y,.1,.21,5.1,'604e43',8)
  for j in range(5):
   z=1.4+j*1.25;r=2.12-.32*j
   pts=[(X+r*cos(i*tau/9),Y+r*sin(i*tau/9),z) for i in range(9)]
   for k in range(9):face([pts[k-1],pts[k],(X,Y,z+2.74)],['315846','356550','487362'][j%3])
 flush('NOIR • Ели у торца')
