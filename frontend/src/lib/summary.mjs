// A privacy-preserving SVG panel shared by the admin page and the report export.
export function summary(reports, demo=false) {
  const labels={pothole:"Pothole",streetlight:"Streetlight",traffic:"Traffic signal",waste:"Waste disposal",water:"Water logging",sewage:"Open sewage",construction:"Construction",noise:"Noise",encroachment:"Encroachment"};
  const states={open:["Open","#e48d25"],in_progress:["In progress","#2673e3"],resolved:["Resolved","#098b7a"],rejected:["Rejected","#bd425d"]};
  const count=s=>reports.filter(r=>r.status===s).length;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 548" width="1040" height="548" font-family="Arial,sans-serif">';
  function box(x,y,w,h,fill,r=14){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+r+'"/>'}
  function text(x,y,value,size=22,color="#153258",weight=500){
    const safe=String(value).replace(/[&<>"']/g,"");
    svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'">'+safe+'</text>';
  }
  box(0,0,1040,548,"#eef4fa",0);box(0,0,1040,92,"#083762",0);
  svg+='<path d="M42 32c0-22 34-22 34 0 0 13-17 33-17 33S42 45 42 32" fill="#56e1db"/><circle cx="59" cy="32" r="6" fill="#083762"/>';
  text(95,57,"Urban Report",34,"white",700);
  text(737,54,demo?"Demo data  /  Admin":"Reports  /  Admin",21,"#bceeff");
  const tiles=[["All reports",reports.length,"#3166da"],...Object.entries(states).map(([key,[label,color]])=>[label,count(key),color])];
  tiles.forEach(([s,n,c],i)=>{
    const x=30+i*198;box(x,118,186,108,"#ffffff");box(x+16,139,8,20,c,4);
    text(x+36,156,s,20,"#516580");text(x+18,207,n,36,"#153258",700);
  });
  box(30,249,980,274,"white");
  text(54,292,"Recent reports",25,"#153258",700);
  text(399,292,"Coordinates",19,"#546b87");text(800,292,"Status",19,"#546b87");
  for(const [i,r] of reports.slice(0,4).entries()){
    const y=337+49*i,[lng,lat]=r.location?.coordinates||[];
    const state=Object.hasOwn(states,r.status)?states[r.status]:["Other","#496175"];
    box(54,y-26,920,1,"#e5edf6",0);
    text(54,y+6,Object.hasOwn(labels,r.category)?labels[r.category]:"City issue",21);
    text(399,y+6,[lat,lng].map(x=>Number.isFinite(x)?x.toFixed(4):"—").join(", "),19,"#486286");
    box(800,y-9,12,12,state[1],6);text(824,y+5,state[0],19);
  }
  if(!reports.length)text(54,369,"No reports yet.",22,"#4c627f");
  return svg+"</svg>";
}
