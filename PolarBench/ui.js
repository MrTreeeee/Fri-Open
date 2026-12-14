const el=id=>document.getElementById(id);
let rows=[];
function draw(){
  const lo=rows[0].sigma, hi=rows.at(-1).sigma;
  const x=r=>hi===lo?240:44+388*(r.sigma-lo)/(hi-lo), y=p=>242-220*p;
  let svg='<g font-size="13" fill="#466278" text-anchor="middle">';
  for(let i=0;i<=5;i++){
    const a=y(i/5);
    svg+='<path stroke="#dce6ec" d="M40 '+a+'h400"/><text x="17" y="'+(a+4)+'">'+(i/5).toFixed(1)+'</text>';
  }
  let prev=-100;
  for(const r of rows) if(x(r)-prev>52){
    prev=x(r);
    svg+='<text x="'+prev+'" y="263">'+Number(r.sigma.toPrecision(3))+'</text>';
  }
  for(const [key,color] of [['gridFER','#4266cf'],['polarFER','#008674']]){
    svg+='<polyline stroke-width="3" fill="none" stroke="'+color+'" points="'+rows.map(r=>x(r)+','+y(r[key])).join(' ')+'"/>';
    for(const r of rows) svg+='<circle fill="'+color+'" cx="'+x(r)+'" cy="'+y(r[key])+'" r="4"/>';
  }
  el('plot').innerHTML=svg+'<text x="240" y="282">σ</text></g>';
  el('data').innerHTML=rows.map(r=>'<tr>'+[r.sigma,r.gridFER.toFixed(5),r.polarFER.toFixed(5),r.totalMs].map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('');
}
el('config').onsubmit=async e=>{
  e.preventDefault();
  const levels=[...new Set(el('levels').value.trim().split(/[,，\s]+/).map(s=>s?Number(s):NaN))].sort((a,b)=>a-b);
  if(levels.length>12||levels.some(s=>!(s>=0&&s<=2))){
    el('msg').textContent='请输入 1 至 12 个 0 至 2 之间的数字。';return;
  }
  const [n,f,s]=['dim','count','seed'].map(id=>Number(el(id).value));
  rows=[]; el('save').disabled=true;
  const controls=[...el('config').elements];
  controls.forEach(c=>c.disabled=true);
  try{
    for(const level of levels){
      el('msg').textContent='运行中 · σ = '+level;
      await new Promise(resolve=>setTimeout(resolve,16));
      rows.push(run(n,f,s,level));draw();
    }
    el('msg').textContent='已完成 '+rows.length+' 个噪声点　 /　 N = '+n+'　 /　 每点 '+f+' 帧　 /　 种子 '+s+'　 /　 信息位（从 0 开始） '+build(n).info.join(', ');
    el('save').disabled=false;
  } finally {controls.forEach(c=>c.disabled=false);}
};
el('save').onclick=()=>{
  const csv=[Object.keys(rows[0]),...rows.map(Object.values)].map(a=>a.join(',')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download='results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
el('config').requestSubmit();
