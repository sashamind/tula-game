import xml.etree.ElementTree as ET,math
root=ET.parse('tula.osm')
def tags(n):return {i.get('k'):i.get('v') for i in n.findall('tag')}
nodes={n.get('id'):((float(n.get('lon'))-37.616)*65200,(float(n.get('lat'))-54.192)*111300) for n in root.findall('node')}
ways=[(w.get('id'),tags(w),[nodes[n.get('ref')] for n in w.findall('nd')]) for w in root.findall('way')]
def center(p):return tuple(sum(a)/len(a) for a in zip(*p))
