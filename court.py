def courtyard(xy,B,W,end,angle):
 # s increases to the south. The visitor faces the facade with north to their right.
 def boxF(s,d,z,w,t,h,c):B(s,W+d,z,w,t,h,c)
 iron='191f25';trim='333338';gold='ffce71';ivory='fff1cc'
 def letters(s,d,z,text,width,color):
  curve=bpy.data.curves.new('Sign','FONT')
  curve.font=bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf',check_existing=True)
  curve.body=text;curve.align_x='CENTER';curve.align_y='CENTER';curve.extrude=.006
  obj=bpy.data.objects.new('NOIR • '+text,curve);S.collection.objects.link(obj)
  obj.location=(*xy(s,W+d),z);obj.rotation_euler=(pi/2,0,angle+pi)
  bpy.context.view_layer.update()
  scale=width/max(obj.dimensions.x,.01)
  obj.scale=(scale,scale,scale)
  curve.materials.append(M[color])
  bpy.context.view_layer.objects.active=obj
  obj.select_set(True);bpy.ops.object.convert(target='MESH');obj.select_set(False)
 def thuja(s,d,h):
  x,y=xy(s,W+d)
  disk(x,y,.13,.49,.56,'393a3b',10)
  rings=[]
  for k,(height,r) in enumerate([(0,.34),(.31,.47),(.7,.29),(1,.075)]):
   ring=[(x+r*cos(a*.7854+k*.22),y+r*sin(a*.7854+k*.22),.69+h*height) for a in range(8)]
   if rings:
    for m in range(8):face([rings[-1][m-1],rings[-1][m],ring[m],ring[m-1]],['274638','486739','577844','779547'][k])
   rings.append(ring)
  face(ring,'779547')
 # Store the same local frame and stair profile for the game.
 import json
 base=.16;deck=.96;depth=3.68;steps=5;run=.35;center=39.3;width=5.25
 with open('walkway.json','w') as f:
  json.dump(dict(origin=xy(0,W),ux=cos(angle),uy=sin(angle),end=end,depth=depth,steps=steps,run=run,center=center,width=width,rise=deck-base),f)
 boxF(end/2,6,.05,end,12,.093,'97918a')
 boxF(end/2,depth/2,.143,end,depth,deck-.143-.055,'776f66')
 for k in range(8):
  boxF(end/2,(k+.5)*depth/8,deck-.055,end,depth/8-.004,.055,['c1b6a4','c8beae','e3d6b8','bfb3a1'][k%4])
 for s in range(1,97,2):boxF(s,depth/2,deck,.025,depth,.006,'9e9585')
 for k in range(4):boxF(end/2,4.7+k*1.1,.145,end,.22,.022,'cabfae')
 for left,right in [(0,center-width/2),(center+width/2,end)]:
  mid=(left+right)/2
  count=ceil((right-left)/2.45)
  for j in range(count+1):
   boxF(left+(right-left)*j/count,depth,.94,.078,.078,1.04,iron)
  for z in [1.22,1.56,1.94]:
   boxF(mid,depth,z,right-left,.085,.075,trim if z<1.9 else 'a36a40')
  boxF(mid,depth,.83,right-left,.21,.15,'ded0b7')
  boxF(mid,depth,.18,right-left,.12,.12,'4a4847')
  for j in range(1,int((right-left)/2)+1):
   boxF(left+j*2,depth+.005,.30,.027,.02,.53,'504e4a')
 for d in [.4,1.9,depth]:boxF(0,d,.94,.08,.08,1.04,iron)
 for z in [1.22,1.56,1.94]:boxF(0,depth/2,z,.085,depth,.075,trim)
 for k in range(steps):
  top=deck-(deck-base)*(k+1)/steps
  d=depth+(k+.5)*run
  boxF(center,d,.11,width,run,top-.11,'998c7b')
  boxF(center,d+run/2-.039,top,width,.078,.014,'ebddc2')
 for side in (-1,1):
  for k in range(steps):
   boxF(center+side*(width/2+.15),depth+(k+.5)*run,.14,.30,run,1.02-.14*k,'514f4c')
 flush('NOIR • Общий тротуар и лестница')
 pitch=end/16
 for j in range(16):
  s=(j+.5)*pitch
  # Broad and narrow window strips alternate across the masonry piers.
  side=1 if j%2 else -1
  if j==6:side=1
  boxF(s-pitch/2,.086,.16,1.54,.35,14.57,'41454b')
  for k in range(3):
   z=[.19,5.31,10.05][k]
   h=[4.82,4.43,4.51][k]
   if k==0:z=deck+.01;h=4.04
   for slot,(offset,w) in enumerate([(.79*side,2.39),(-1.48*side,1.17)]):
    a=s+offset
    boxF(a,.046,z,w+.14,.14,h,iron)
    for m in range(2-slot):
     mid=a+w*((m+.5)/(2-slot)-.5)
     c=['4c6575','688193','384959','5a7281'][(j+k+m)%4] if k else ['503f39','704b37','433b39','463d39'][(j+m)%4]
     boxF(mid,.125,z+.06,w/(2-slot)-.065,.051,h-.13,c)
     if not k:
      boxF(mid,.164,z+h-.81,w/(2-slot)-.08,.04,.74,trim)
      boxF(mid,.18,z+.08,w/(2-slot)-.12,.044,.46,'322c29')
      if slot==0:
       boxF(mid,.185,z+2.35,.034,.04,.56,iron)
       boxF(mid,.193,z+2.28,.19,.05,.14,gold)
    for ht in ([2.2,h-.8] if not k else [1.01,h-1.08]):
     boxF(a,.201,z+ht,w,.075,.069,iron)
    if not k and not slot:
     for e in [-1,1]:boxF(a+e*.132,.22,z+.45,.036,.105,1.21,'dac396')
  for row in range(53):
   zz=.28+row*.27
   boxF(s-pitch/2,.271,zz,1.51,.018,.023,'494c51')
   if (j*7+row)%3==0:
    boxF(s-pitch/2+.39*cos(row*7+j),.276,zz+.05,.48,.015,.16,'46484d')
  for z in [3.3,8.35,12.79]:
   boxF(s-pitch/2,.31,z,.155,.13,.34,'1d2126')
   boxF(s-pitch/2,.32,z-.10,.16,.15,.084,gold)
  if j in [1,3,5,6,9,11,13,15]:
   boxF(s-pitch/2,.31,2.28,1.08,.17,1.21,iron)
   boxF(s-pitch/2,.405,2.34,.98,.04,1.09,ivory)
  if j in [6,9,11]:
   boxF(s+.79*side,.236,3.92,2.4,.08,.56,iron)
 flush('NOIR • Витрины и подсветка')
 for c,strength in [(ivory,.52),(gold,.86)]:
  shader=M[c].node_tree.nodes.get('Principled BSDF')
  shader.inputs['Emission Color'].default_value=M[c].diffuse_color
  shader.inputs['Emission Strength'].default_value=strength
 letters(6.5*pitch+.79,.292,4.18,'PIMS',1.47,ivory)
 letters(9.5*pitch+.79,.292,4.18,'SURF COFFEE',2.12,ivory)
 letters(11.5*pitch+.79,.292,4.18,'МИДИЙНОЕ МЕСТО',2.21,ivory)
 for j in [6,9,11]:letters(j*pitch,.441,2.89,{6:'PIMS',9:'SURF',11:'МЕСТО'}[j],.79,iron)
 for s in [3,7,12,16,24,30,35.6,43,48,54,60.9,66.1,73,78,84,90,95]:
  thuja(s,4.33,1.6+.32*sin(s))
 for j in range(9):
  s=32.1+j*2.88
  boxF(s,10.49,.164,.094,5.23,.02,'f4e3bf')
  if j in [2,6,8]:continue
  s+=1.44
  blocks.append([xy(s+i,W+10.55+k) for i,k in [(-1,-2.23),(1,-2.23),(1,2.23),(-1,2.23),(-1,-2.23)]])
  paint=['4c505b','f2ebdd','899399','893c31','c6c1ba','414652','585956','ddd4ba'][j]
  boxF(s,10.55,.47,1.92,4.38,.73,paint)
  boxF(s,10.76,1.2,1.77,2.87,.56,'314153')
  boxF(s,10.76,1.76,1.71,2.27,.1,paint)
  for sign in [-1,1]:
   boxF(s+.64*sign,8.34,.84,.45,.05,.2,'ffe5b6')
   for d in [9.18,11.91]:boxF(s+.883*sign,d,.18,.22,.68,.57,'272831')
 flush('NOIR • Туи и парковка')
