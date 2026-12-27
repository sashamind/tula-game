// Cup colour, drink surface, garnish.
const styles={
 classic:['#fff3dc','#64351e','steam'],espresso:['#99422b','#42231a','short'],
 filter:['#317375','#683526','steam'],cap:['#fff8ed','#c5834b','heart'],
 flat:['#933f39','#b47443','leaf'],cocoa:['#ad5345','#663421','mallow'],
 wave:['#2365ad','#2a98cf','wave'],raf:['#bd97e3','#eddbff','lavender'],
 tonic:['#e77f29','#65341e','citrus'],lime:['#acd951','#eef693','citrus'],
 matcha:['#729e42','#b6d671','ice'],tea:['#e46922','#ffab36','berry']
}
export function drinkIcon(id){
 const [cup,fill,kind]=styles[id]
 const cold=['ice','citrus','lavender'].includes(kind)
 const garnish={
  heart:'<path d="M20 21Q8 15 16 15L20 16Q27 12 27 16Z"/>',
  leaf:'<path d="M11 17Q18 11 27 18Q20 24 11 17" /><path d="M14 17l13 1" stroke="#ad653b"/>',
  mallow:'<path d="M13 13h6v6h-6zM22 14l5-1 1 5-5 1z"/>',
  wave:'<path d="M8 28q4-6 10-1t13-2v4q-6 6-13 2t-10 1"/>',
  berry:'<path d="M19 16Q14 5 9 10Z" fill="#41804b"/><circle cx="19" cy="16" r="3" fill="#f35117"/><circle cx="25" cy="17" r="3" fill="#fb7619"/>',
  lavender:'<path d="M19 15L10 3" stroke="#528258"/><path d="M10 4l5 7" stroke="#8548ad" stroke-width="5" stroke-dasharray="2 1"/>',
  citrus:'<circle cx="32" cy="12" r="7" stroke="#fff9cd" stroke-width="2" fill="'+(id==='lime'?'#86ba36':'#ff9226')+'"/><path d="M26 12h12m-6-6v12" stroke="white"/>'
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 48 48')
 svg.setAttribute('aria-hidden','true')
 svg.innerHTML=`<ellipse cx="24" cy="41" rx="19" ry="3" fill="#582c28" opacity=".2"/>
 <g stroke="#352532" stroke-width="2.1" stroke-linejoin="round" fill="${cup}" transform="${kind==='short'?'translate(5 10) scale(.76)':''}">
 ${cold?`<path d="M26 19L32 3H40" fill="none"/><path d="M10 13H37L33 40H14Z"/>
 <path d="M11 14H36L35 23H13Z" stroke="none" fill="${fill}"/>
 <path d="M16 19l7-1 1 7-7 1zM25 29l6-2 2 6-6 2z" stroke="none" fill="white" opacity=".6"/>`:
 `<path d="M30 19C49 12 48 35 30 33V28Q46 23 30 24Z"/>
 <path d="M6 17Q6 41 20 40Q34 41 34 17Z"/>
 <ellipse cx="20" cy="17" rx="14" ry="6" fill="${fill}"/>
 <path d="M16 8q-4-3 0-6m7 6q-4-3 0-6" fill="none" stroke-linecap="round" opacity=".6"/>`}
 <g fill="#fff6de" stroke="none">${garnish[kind]||''}</g></g>`
 return svg
}
