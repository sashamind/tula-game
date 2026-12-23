# Convert OSM way nodes to the same local axes used by traffic.js.
import math, json, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from geo import ways
c,s=math.cos(.5703),math.sin(.5703)
paths={i:p for i,t,p in ways if t.get('railway')=='tram'}
def track(ids):
 result=[]
 for ident in ids:
  for x,y in paths[str(ident)]:
   x-=27.5;y-=17.5
   a,b=round(x*c-y*s,4),round(x*s+y*c,4)
   if a>470 or b< -460:continue
   if not result or result[-1]!=[a,b]:result.append([a,b])
 return result
with open('world/tracks.json','w') as f:
 json.dump([track([990711856,990711858,123339984]),track([403508336,403508371,990711857])],f)
