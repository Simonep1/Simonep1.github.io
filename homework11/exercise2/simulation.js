'use strict';
function compare(){
 const n=Number($('n').value);
 $('count').value=n;
 const {g,X,Y}=axes('path',0,10,0,.4,'Total count k','P(Y = k)');
 let b=(1-3/n)**n,p=Math.exp(-3);
 const w=(X(1)-X(0))*.45;
 for(let k=0;k<=10;k++){
   g.fillStyle='#4b9e8d';g.fillRect(X(k)-w/2,Y(b),w,Y(0)-Y(b));
   g.fillStyle='#f5b77c';g.beginPath();g.arc(X(k),Y(p),4,0,2*Math.PI);g.fill();
   p*=3/(k+1);
   b=k>=n?0:b*(n-k)/(k+1)*3/(n-3);
 }
 $('reading').textContent='For n = '+n+', the variance of Y is '+fmt(3*(1-3/n))+'. It approaches the Poisson variance of 3 as n increases. Only counts up to 10 are shown.';
 const limit=2*Math.exp(-3);
 const rows=[...new Set([n,10,100,1000])].sort((a,b)=>a-b).map(m=>{
   const prob=2*(1-1/m)*(1-2/m)*(1-3/m)**(m-3);
   return [m,prob,Math.abs(prob-limit),-2/m];
 });
 table('check',[...rows,['Limit',limit,0,0]]);
}
$('n').oninput=compare;
window.addEventListener('resize',compare);
compare();
