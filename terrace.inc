 # Recessed second floor. Lower storey extends to the original courtyard line.
 for lo,hi,front in [(0,32,0),(32,78,-11),(78,L,0)]:
  mid=(lo+hi)/2
  B(mid,(front-W)/2,0,hi-lo,W+front,19.5,brick)
  B(mid,(front-W)/2,19.5,hi-lo,W+front+.22,.24,steel)
  B(mid,(front-W)/2,19.74,hi-lo-.36,W+front-.4,.07,'77787a')
 B(55,-5.5,0,46,11,5.48,brick)
 B(55,-5.5,5.48,46,11,.055,'827f77')
 for j in range(46):
  for k in range(11):
   B(32.5+j,-.5-k,5.535,.982,.982,.029,['b1aca4','aaa8a3','b9b6ae','a8a6a2'][(j*19+k+j*k)%4])
 B(55,-10.98,5.54,46,.18,13.96,'eee6d6')
 for j in range(10):
  s=34.3+4.6*j
  glazing(s,-10.86,5.64,3.98,4.27,4)
  for f in range(2):glazing(s,-10.86,11.75+4.13*f,3.66,2.57,4)
  if j in [1,2,6,9]:
   B(s-2.21,-10.83,6.1,.25,.09,7+j*.48,'d65b47')
   B(s-1.42,-10.82,10.48,.88,.09,.96,'cf5247')
 # Open stair throat beside the tower, low parapet with a counter on the yard side.
 B(33.18,.72,5.32,2.34,1.45,.24,orange)
 B(34.34,.68,5.55,.085,1.37,1.06,orange)
 B(56.15,-.11,5.56,43.7,.26,.95,'50443d')
 B(56.15,-.25,6.51,43.7,.57,.09,wood)
 for j in range(39):
  s=34.7+j*1.1
  rod((s,-.26,5.92),(s,-.54,6.5),.033,orange)
 for s in [37,45,53,70,75]:
  B(s,-.9,5.57,3.3,.62,.41,'65422c')
  for j in range(4):B(s,-.68-.15*j,5.98,3.3,.135,.063,wood)
 # Slatted counters near the glazing.
 for s in [45,62]:
  for j in range(8):B(s,-9.2,5.58+.14*j,4.45,2.1,.126,'54392d')
  B(s,-9.2,6.7,4.63,2.29,.1,'b89267')
  for x0 in [-2.15,2.15]:
   for d0 in [-10.17,-8.23]:B(s+x0,d0,6.79,.084,.084,1.69,black)
  for j in range(21):B(s-2.24+.224*j,-9.2,8.48,.127,2.56,.072,'885c3c')
 # End mural, nested linework and the microphone emblem.
 for j in range(8):
  radius=4.98-j*.4
  for k in range(32):
   def corner(m):
    t=m*pi/16
    return (77.94,-5.5+radius*cos(t),12.4+radius*sin(t)+1.4*(1 if sin(t)>=0 else -1))
   rod(corner(k),corner(k+1),.038,white)
 B(77.9,-5.5,11.35,.11,1.43,2.95,white)
 B(77.89,-5.5,9.95,.13,.21,1.5,white)
 B(77.89,-5.5,9.88,.13,1.85,.15,white)
 flush('ОКТАВА • Веранда второго этажа')
 # Open steelwork and a partial canopy. Keep the route below it visible in play.
 for s in [52,58,64,70]:
  B(s,-2,5.55,.17,.17,4.62,orange)
  for z in [9.56,10.23]:rod((s,-10.82,z),(s,-2,z),.072,orange)
  for j in range(12):
   rod((s,-2-j*.735,9.56+.67*(j%2)),(s,-2-(j+1)*.735,10.23-.67*(j%2)),.039,orange)
 for j in range(9):B(61,-2.16-j*1.04,10.27,18.42,.12,.12,orange)
 for j in range(24):B(61,-2.16-j*.37,10.4,18.42,.31,.06,'865639')
 flush('ОКТАВА • Навес веранды')
 for s in [35,41,47,51,57,63,69,75]:
  for j in range(14):
   def bulb(k):return (s+k*.12,-.1-k*.755,9.91-.97*sin(pi*k/14))
   rod(bulb(j),bulb(j+1),.016,black)
   m,n,z=bulb(j)
   B(m,n,z-.144,.128,.128,.159,'ffdb8d')
 flush('ОКТАВА • Гирлянды веранды')
