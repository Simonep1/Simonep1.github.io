'use strict';
let draw;
function simulate(){
 const [x,t,mu,s,theta,k,eta,seed]=['x','t','mu','s','theta','k','eta','seed'].map(id=>Number($(id).value));
 let state=seed;
 const uniform=()=> (state=state*48271%2147483647)/2147483647;
 const normal=()=> Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform());
 const h=t/500, q=Math.exp(-k*h), noise=eta*Math.sqrt(-Math.expm1(-2*k*h)/(2*k));
 const drift=(mu-s*s/2)*h,vol=s*Math.sqrt(h);
 const A=[],B=[],pa=[[0,x]],pb=[[0,x]];
 for(let j=0;j<3000;j++){
   let a=x,b=x;
   for(let i=1;i<=500;i++){
     const z=normal();
     a*=Math.exp(drift+vol*z);
     b=theta+q*(b-theta)+noise*z;
     if(!j){pa.push([i*h,a]);pb.push([i*h,b]);}
   }
   A.push(a);B.push(b);
 }
 const values=[theta,...pa.map(p=>p[1]),...pb.map(p=>p[1])];
 const min=Math.min(...values),max=Math.max(...values),pad=Math.max(1,(max-min)*.09);
 draw=()=>{
   const {g,line}=axes('path',0,t,min-pad,max+pad,'Time','Level');
   g.setLineDash([6,5]);line([[0,theta],[t,theta]],'#8393a9');g.setLineDash([]);
   line(pa,'#7ce9c9');line(pb,'#f5b77c');
 };
 draw();
 const variance=a=>{const m=mean(a);return mean(a.map(v=>(v-m)**2));};
 const m=x*Math.exp(mu*t);
 table('moments',[['GBM mean',mean(A),m],['GBM variance',variance(A),m*m*Math.expm1(s*s*t)],
 ['OU mean',mean(B),theta+(x-theta)*Math.exp(-k*t)],['OU variance',variance(B),-eta*eta*Math.expm1(-2*k*t)/(2*k)]]);
 $('reading').textContent='At t = '+t+', GBM ends at '+A[0].toFixed(2)+' and OU at '+B[0].toFixed(2)+'. The OU path finishes '+Math.abs(B[0]-theta).toFixed(2)+' units from its target of '+theta+'.';
}
$('settings').onsubmit=e=>{e.preventDefault();simulate();};
$('again').onclick=()=>{$('seed').value=1+Math.floor(Math.random()*2147483646);$('settings').requestSubmit();};
window.addEventListener('resize',()=>draw());
simulate();
