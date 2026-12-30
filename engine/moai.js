// Three screen prints for the right wall of Surf, in a shared 5:6 format.
export function moaiPrint(T,index){
 const canvas=document.createElement('canvas')
 canvas.width=500;canvas.height=600
 const c=canvas.getContext('2d')
 const [stone,shade,edge]=[
  ['#ad7960','#573b39','#e1b284'],
  ['#87918a','#3e5355','#ddd0ab'],
  ['#9f7b76','#584457','#e6b98f']
 ][index]
 const dark='#1c2531'
 function poly(color,...xy){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
  c.closePath();c.fill()
 }
 c.fillStyle='#000'
 c.fillRect(0,0,500,600)
 if(index===2){c.translate(500,0);c.scale(-1,1)}
 if(index===1){
  poly(shade,35,600,62,495,160,452,124,201,156,88,236,64,348,89,379,203,342,455,443,500,465,600)
  poly(stone,156,88,236,64,315,90,331,191,299,425,229,455,159,425,134,193)
  for(const s of [-1,1]){
   c.save();c.translate(231,0);c.scale(s,1)
   poly(shade,0,206,50,157,110,184,68,263,23,232)
   poly(dark,12,199,57,173,104,188,51,195,23,217)
   poly(edge,0,175,55,137,102,168,53,156,0,199)
   c.restore()
  }
  poly(edge,231,173,255,294,279,321,185,321,205,296)
  poly(shade,231,173,255,294,279,321,232,310)
  poly(dark,185,321,279,321,231,339)
  poly(dark,168,386,212,366,251,366,290,386,234,378)
  poly(edge,190,391,272,391,231,402)
  poly(stone,62,495,160,452,226,488,196,600,35,600)
 }else{
  c.translate(index===2?14:-14,index===2?65:0)
  poly(shade,35,600,61,493,137,442,97,181,125,86,195,56,314,79,346,175,309,207,371,315,321,326,322,418,269,448,270,480,411,548,433,600)
  poly(stone,195,56,314,79,346,175,220,196,196,345,229,439,151,391,120,168)
  poly(edge,201,151,314,127,346,175,228,175)
  poly(dark,220,196,346,175,295,220,246,247)
  poly(stone,220,196,246,247,299,221,321,326,322,418,268,431,214,393)
  poly(edge,298,198,371,315,304,311,278,287)
  poly(dark,278,287,304,311,371,315,301,338)
  poly(shade,219,272,281,347,232,369)
  poly(dark,249,380,283,359,328,366,327,374,284,372)
  poly(edge,265,388,319,382,306,395)
  poly(edge,118,205,169,193,179,357,145,344)
  poly(shade,134,219,158,213,167,326,152,318)
  poly(stone,61,493,137,442,270,480,165,538,90,600,35,600)
  poly(edge,137,442,270,480,178,477)
 }
 const map=new T.CanvasTexture(canvas)
 map.encoding=T.sRGBEncoding
 map.anisotropy=4
 return new T.Mesh(new T.PlaneGeometry(1.37,1.65),new T.MeshBasicMaterial({map}))
}
