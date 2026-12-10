'use strict';
const variance=a=>{const m=mean(a);return mean(a.map(v=>(v-m)**2));};
function density(id,a,f,theoreticalMax){
 const max=Math.max(...a,theoreticalMax)*1.03,bins=32,w=max/bins,counts=Array(bins).fill(0);
 a.forEach(v=>counts[Math.min(bins-1,Math.floor(v/w))]++);
 const bars=counts.map(n=>n/(a.length*w)),curve=Array.from({length:401},(_,i)=>[max*i/400,f(max*i/400)]);
 const top=Math.max(...bars,...curve.map(p=>p[1]))*1.12;
 const {g,X,Y,line}=axes(id,0,max,0,top,'Time','Density');
 g.fillStyle='#4b9e8d';bars.forEach((v,i)=>g.fillRect(X(i*w)+1,Y(v),Math.max(1,X(w)-X(0)-2),Y(0)-Y(v)));line(curve,'#f5b77c');
}
function simulate(){try{
 const l=Number($('rate').value),n=Number($('runs').value),k=Number($('order').value);
 if(!Number.isFinite(l)||l<.05||l>20||!Number.isInteger(n)||n<100||n>30000||!Number.isInteger(k)||k<1||k>30)throw Error('Use λ from 0.05 to 20, 100–30000 repetitions and k from 1 to 30.');
 const exp=()=>-Math.log1p(-Math.random())/l,wait=[],arr=[],trajectory=[];
 for(let i=0;i<n;i++){let t=0,w=0;for(let j=0;j<k;j++){w=exp();t+=w;if(i===0)trajectory.push(t);}wait.push(w);arr.push(t);}
 const steps=[[0,0]];trajectory.forEach((t,i)=>steps.push([t,i],[t,i+1]));
 // Display the first trajectory through its k-th arrival.
 axes('path',0,Math.max(trajectory[k-1],1e-12),0,k,'Time','N(t)').line(steps,'#7ce9c9');
 let factorial=1;for(let j=1;j<k;j++)factorial*=j;
 density('waiting',wait,t=>l*Math.exp(-l*t),6/l);
 density('arrival',arr,t=>l*Math.pow(l*t,k-1)*Math.exp(-l*t)/factorial,(k+5*Math.sqrt(k))/l);
 table('moments',[['Mean W',mean(wait),1/l],['Variance W',variance(wait),1/l**2],['Mean Tₖ',mean(arr),k/l],['Variance Tₖ',variance(arr),k/l**2]]);
 $('conclusion').textContent='For this run, the empirical mean waiting time is '+fmt(mean(wait))+' (expected '+fmt(1/l)+'), while the mean arrival time is '+fmt(mean(arr))+' (expected '+fmt(k/l)+'). Differences are due to sampling variability.';
 $('status').textContent=n+' independent trajectories; arrival number '+k+'. Empirical variances use divisor n.';$('results').hidden=false;
 }catch(e){$('status').textContent=e.message;$('results').hidden=true;}}
$('simulate').onclick=simulate;simulate();
