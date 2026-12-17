'use strict';
const $=id=>document.getElementById(id), sum=a=>a.reduce((s,v)=>s+v,0), mean=a=>sum(a)/a.length, dot=(a,b)=>sum(a.map((v,i)=>v*b[i])), fmt=v=>Number.isFinite(v)?Number(v.toPrecision(6)).toString():'undefined';
function axes(id,xmin,xmax,ymin,ymax,xlabel,ylabel){
 const c=$(id),g=c.getContext('2d'),W=c.clientWidth,H=c.clientHeight,L=58,R=20,T=18,B=52;
 const scale=window.devicePixelRatio||1;c.width=W*scale;c.height=H*scale;g.scale(scale,scale);
 const X=x=>L+(x-xmin)/(xmax-xmin)*(W-L-R),Y=y=>H-B-(y-ymin)/(ymax-ymin)*(H-T-B);
 g.clearRect(0,0,W,H);g.font='12px system-ui';g.lineWidth=1;
 for(let i=0;i<=5;i++){let x=xmin+(xmax-xmin)*i/5,y=ymin+(ymax-ymin)*i/5;g.strokeStyle='#26364a';g.beginPath();g.moveTo(X(x),T);g.lineTo(X(x),H-B);g.moveTo(L,Y(y));g.lineTo(W-R,Y(y));g.stroke();g.fillStyle='#a3b3c7';g.textAlign='center';g.fillText(Number(x.toPrecision(3)),X(x),H-B+18);g.textAlign='right';g.fillText(Number(y.toPrecision(3)),L-7,Y(y)+4);}
 g.fillStyle='#a3b3c7';g.textAlign='center';g.fillText(xlabel,(L+W-R)/2,H-7);g.save();g.translate(13,(T+H-B)/2);g.rotate(-Math.PI/2);g.fillText(ylabel,0,0);g.restore();
 function line(points,color){g.strokeStyle=color;g.lineWidth=2.5;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();}return {g,X,Y,line};
}
function table(id,rows){$(id).replaceChildren(...rows.map(row=>{const tr=document.createElement('tr');row.forEach(v=>{const td=document.createElement('td');td.textContent=typeof v==='number'?fmt(v):v;tr.append(td)});return tr}));}
