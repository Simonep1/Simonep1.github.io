'use strict';
const examples=['-3,9\n-2,4\n-1,1\n0,0\n1,1\n2,4\n3,9','-3,10\n-2,5\n-1,3\n0,1\n1,2\n2,6\n3,8','-3,-5\n-2,-3\n-1,-1\n0,1\n1,3\n2,5\n3,7','-2,-2\n-1,-3\n0,0\n1,3\n2,2'];
function regression(data){
 const x=data.map(p=>p[0]),y=data.map(p=>p[1]),mx=mean(x),my=mean(y),scale=Math.max(...x.map(v=>Math.abs(v-mx)));
 if(!(scale>0)||new Set(x).size<3)throw Error('Use at least three distinct x values.');
 const u=x.map(v=>(v-mx)/scale),mu=mean(u),v=u.map(t=>t-mu),dy=y.map(t=>t-my),q=u.map(t=>t*t),mq=mean(q),sxx=dot(v,v),sst=dot(dy,dy);
 if(!(sst>0))throw Error('Y must be nonconstant for R² and Pearson correlation.');
 // Remove the intercept and linear components from the quadratic column.
 const gamma=dot(v,q.map(t=>t-mq))/sxx,z=q.map((t,i)=>t-mq-gamma*v[i]),zz=dot(z,z);
 if(!(zz>1e-14*sxx))throw Error('The quadratic fit is numerically ill-conditioned.');
 const slope=dot(v,dy)/sxx,e=dy.map((t,i)=>t-slope*v[i]),C=dot(e,z)/zz,B=slope-C*gamma,A=my-B*mu-C*mq;
 const a=A-B*mx/scale+C*(mx/scale)**2,b=(B-2*C*mx/scale)/scale,c=C/scale**2;
 const lin=t=>my+slope*((t-mx)/scale-mu),quad=t=>A+B*((t-mx)/scale)+C*((t-mx)/scale)**2;
 const ly=x.map(lin),qy=x.map(quad),sse=p=>sum(p.map((t,i)=>(y[i]-t)**2)),sl=sse(ly),sq=sse(qy),r=dot(v,dy)/Math.sqrt(sxx*sst);
 const corrFit=p=>{const m=mean(p),d=p.map(t=>t-m),ss=dot(d,d);return ss>1e-24*sst?dot(d,dy)**2/(ss*sst):NaN;};
 return {a,b,c,la:lin(0),lb:slope/scale,lin,quad,ly,qy,sst,sl,sq,r,rl:1-sl/sst,rq:1-sq/sst,cl:corrFit(ly),cq:corrFit(qy),gain:dot(e,z)**2/zz};
}
function fit(){try{
 const rows=$('data').value.trim().split(/\r?\n/).filter(t=>t.trim()).map((t,i)=>{const p=(/[,;]/.test(t)?t.trim().split(/[,;]/):t.trim().split(/\s+/)).map(s=>s.trim());if(p.length!==2||p.some(s=>!s||!Number.isFinite(Number(s))||Math.abs(Number(s))>1e8))throw Error('Invalid pair on line '+(i+1)+'. Use finite values within ±10⁸.');return p.map(Number);});
 if(rows.length<3||rows.length>5000)throw Error('Enter 3–5000 observations.');
 const s=regression(rows),xs=rows.map(p=>p[0]),xmin=Math.min(...xs),xmax=Math.max(...xs),range=xmax-xmin;
 const grid=Array.from({length:201},(_,i)=>xmin+range*i/200),lp=grid.map(x=>[x,s.lin(x)]),qp=grid.map(x=>[x,s.quad(x)]),ys=rows.concat(lp,qp).map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*.12;
 const {g,X,Y,line}=axes('scatter',xmin-range*.06,xmax+range*.06,lo-pad,hi+pad,'X','Y');line(lp,'#f5b77c');line(qp,'#7ce9c9');g.fillStyle='#edf6ff';rows.forEach(([x,y])=>{g.beginPath();g.arc(X(x),Y(y),4,0,2*Math.PI);g.fill();});
 const clean=v=>Math.abs(v)<1e-12?0:v,term=(v,suffix)=>(clean(v)<0?' − ':' + ')+fmt(Math.abs(clean(v)))+suffix;
 $('equations').textContent='Linear: ŷ = '+fmt(clean(s.la))+term(s.lb,'x')+' | Quadratic: ŷ = '+fmt(clean(s.a))+term(s.b,'x')+term(s.c,'x²');
 table('stats',[['SST',s.sst,s.sst],['SSE',s.sl,s.sq],['R²',s.rl,s.rq],['r(Y, Ŷ)²',s.cl,s.cq]]);
 $('pearson').textContent='Pearson r(X,Y) = '+fmt(s.r)+'; r² = '+fmt(s.r**2)+'. Reduction in SSE = '+fmt(s.sl-s.sq)+'; projection formula = '+fmt(s.gain)+'.';
 table('rows',rows.map(([x,y],i)=>[x,y,s.ly[i],s.qy[i],y-s.ly[i],y-s.qy[i]]));
 $('conclusion').textContent=Math.abs(s.rq-s.rl)<1e-10?'The two R² values coincide within numerical tolerance: the quadratic term does not improve the fit.':'The quadratic fit improves R² by '+fmt(s.rq-s.rl)+'. In this dataset r(X,Y)² does not equal the quadratic R².';
 $('status').textContent=rows.length+' observations. Results rounded for display.';$('results').hidden=false;
 }catch(e){$('status').textContent=e.message;$('results').hidden=true;}}
function load(){$('data').value=examples[Number($('preset').value)];fit();}
$('fit').onclick=fit;$('load').onclick=load;load();
