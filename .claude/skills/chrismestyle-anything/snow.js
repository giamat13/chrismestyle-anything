// falling snow that piles up on the buttons; the pointer digs out only what it touches, undercut snow breaks into lumps that tumble, slide and spill,
// and a sideways sweep rolls the snow into a ball that grows, can be pushed, and drops off the edge
// Source: https://github.com/GIAMAT13/chrismestyle-anything (MIT). No dependencies. Load it as a classic script, not a module.
// SNOW is the only part to adapt to the page.
const SNOW={
  targets:'button,.btn,select,input[type=search]',// what snow lies on: solid boxes with a visible top edge
  sticky:'',// a sticky header that content scrolls under, or ''
  scroller:'',// the content that scrolls under it, or ''
  overlays:'',// open menus or dialogs that must not get snow drawn over them, or ''
  key:el=>undefined,// a stable id for elements the page rebuilds (e.g. el.dataset.id), so their snow survives
};
// debug, in the console: snow() piles up 15px (and turns the overlay on), snow(99) fills, snow(-99) clears
let snowExtra=0,snowOn=false;
function startSnow(){
  document.documentElement.dataset.season='christmas';
  if(snowOn||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  snowOn=true;
  const COL=2,MAX=28,BALL=24,RATE=.15,DIG=11;/* px; RATE: px per second; DIG: pointer radius; BALL: biggest ball radius */
  const cv=document.createElement('canvas'),g=cv.getContext('2d'),born=performance.now(),cats={},rnd=(a,b)=>a+Math.random()*(b-a);
  cv.className='xmas-snow';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';document.body.append(cv);
  let W,H,last=born,path=[],px=null,py,pt,bits=[],balls=[],lumps=[];
  const size=()=>{const d=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
  size();addEventListener('resize',size);

  const sheet=(s,draw)=>{const c=document.createElement('canvas');c.width=c.height=s;draw(c.getContext('2d'));return c};
  // flakes are irregular clumps of soft blobs, slightly blue so they show on the white page; no two sprites are alike
  const blob=(c,x,y,r,a)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(203,220,241,${a})`);q.addColorStop(.5,`rgba(184,206,233,${a*.6})`);q.addColorStop(1,'rgba(176,200,230,0)');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)};
  const clumps=Array.from({length:10},()=>sheet(48,c=>{
    for(let i=0;i<9;i++){const t=rnd(0,6.3),d=rnd(0,11);blob(c,24+Math.cos(t)*d,24+Math.sin(t)*d*.8,rnd(6,12),.75)}
    for(let i=0;i<4;i++){const t=rnd(0,6.3),d=rnd(0,9),x=22+Math.cos(t)*d,y=21+Math.sin(t)*d,r=rnd(2,5),q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}
  }));
  // broken-off lumps are denser and whiter than flakes, like the pile they came from
  const chunks=Array.from({length:6},()=>sheet(48,c=>{for(let i=0;i<6;i++){const x=24+rnd(-6,6),y=24+rnd(-6,6),r=rnd(9,15),q=c.createRadialGradient(x-2,y-2,0,x,y,r);q.addColorStop(0,'#EDF4FB');q.addColorStop(.5,'rgba(220,232,246,.9)');q.addColorStop(.8,'rgba(208,223,241,.45)');q.addColorStop(1,'rgba(176,200,230,0)');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}}));
  const grain=g.createPattern(sheet(192,c=>{for(let i=0;i<5200;i++){c.fillStyle=i%2?`rgba(96,132,180,${rnd(.03,.13)})`:`rgba(255,255,255,${rnd(.2,.8)})`;const s=rnd(.4,1.2);c.fillRect(rnd(0,191),rnd(0,191),s,s)}}),'repeat');
  // light by depth under the surface (down) and by slope (across: 0 faces the light, 31 is in shade)
  const ramp=sheet(80,c=>{for(let i=0;i<32;i++){
    const k=i/31,q=c.createLinearGradient(0,0,0,80),mix=(a,b)=>`rgb(${a.map((v,j)=>v+(b[j]-v)*k|0)})`;
    q.addColorStop(0,mix([255,255,255],[222,233,246]));q.addColorStop(.1,mix([252,254,255],[212,226,243]));q.addColorStop(.45,mix([232,241,250],[199,216,237]));q.addColorStop(1,'#B4CAE5');
    c.fillStyle=q;c.fillRect(i,0,1,80);
  }});

  // z is depth: many small slow far flakes, a few big near ones
  const flake=y=>{const z=Math.random()**2.6;return{x:rnd(-60,W+60),y,z,vy:26+z*78+rnd(0,12),r:1.4+z*3.6,a:.6+z*.4,img:clumps[Math.random()*10|0],ph:rnd(0,6.3),sw:rnd(6,20),w:rnd(.7,1.7),rot:rnd(0,6.3),spin:rnd(-.9,.9)}};
  const flakes=Array.from({length:Math.min(190,Math.max(60,W/7|0))},()=>flake(rnd(-H*.2,H)));
  // wind comes in slow gusts that travel across the page
  const wind=(x,y,s)=>16*Math.sin(s*.23)+11*Math.sin(s*.61+x*.004)+7*Math.sin(s*1.3+y*.009+x*.003);

  // h is the settled snow of each column; snow that comes loose becomes lumps, and lumps that come to rest become h again
  function pile(el,r){
    const c=SNOW.key(el),n=Math.ceil(r.width/COL);
    let p=c===undefined?el._snow:cats[c];
    if(!p||p.n!==n){
      const old=p,rad=Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius)||0,r.height/2),f=()=>new Float32Array(n),seed=old?old.seed:rnd(0,99),max=Math.min(MAX,r.width*.45);
      p={n,max,seed,k:1,hot:0,next:0,h:f(),base:f(),cap:f(),t:old?old.t:born,extra:old?old.extra:0};
      for(let i=0;i<n;i++){
        const d=Math.min(i+.5,n-i-.5)*COL,e=Math.max(0,rad-d),q=1-Math.min(1,d/12);
        p.base[i]=rad-Math.sqrt(Math.max(0,rad*rad-e*e));// follows the rounded corner
        p.cap[i]=max*Math.sqrt(1-q*q)*(.9+.06*Math.sin(i*.07+seed)+.04*Math.sin(i*.19+seed*2));
        if(old)p.h[i]=old.h[i*old.n/n|0];
      }
      if(c===undefined)el._snow=p;else cats[c]=p;
    }
    p.dx=p.x===undefined?0:r.left-p.x;p.dy=p.y===undefined?0:r.top-p.y;// scrolling carries the balls along
    p.x=r.left;p.y=r.top;p.b=r.bottom;p.r=r.right;
    return p;
  }
  function bump(p,i,v){
    for(let k=-3;k<=3;k++){const j=i+k;if(j>=0&&j<p.n)p.h[j]+=Math.max(0,Math.min(p.cap[j]*p.k-p.h[j],v*(4-Math.abs(k))/4))}
  }
  // turns an area of snow into lumps; what does not fill a whole lump waits in debt
  let debt=0;
  function loosen(area,x,y,vx,vy,from){
    debt+=area;
    while(debt>0&&lumps.length<600){
      const r=1.7+Math.random()**2*2.8;debt-=Math.PI*r*r;
      lumps.push({x:x+rnd(-2,2),y:y(),vx:vx+rnd(-25,25),vy:vy+rnd(-15,15),r,a:1,img:chunks[Math.random()*6|0],rot:rnd(0,6.3),spin:0,still:0,age:0,from});
    }
    if(lumps.length>=600)debt=0;
  }
  function stepLumps(ps,dt){
    for(const s of path)for(const o of lumps){// the pointer shoves lumps aside
      const dx=o.x-s.x,dy=o.y-s.y,d=Math.hypot(dx,dy)||1;
      if(d<DIG){o.vx+=(s.vx*.6-o.vx)*.3+dx/d*30;o.vy+=(s.vy*.6-o.vy)*.3+dy/d*30;o.still=0}
    }
    const grid=new Map(),key=(x,y)=>(x/10|0)*4096+(y/10|0);
    lumps.forEach((o,i)=>{const k=key(o.x,o.y),c=grid.get(k);if(c)c.push(i);else grid.set(k,[i])});
    lumps.forEach((o,i)=>{
      for(let gx=-1;gx<=1;gx++)for(let gy=-1;gy<=1;gy++)for(const j of grid.get(key(o.x+gx*10,o.y+gy*10))||[]){
        if(j<=i)continue;
        const q=lumps[j],dx=q.x-o.x,dy=q.y-o.y,d=Math.hypot(dx,dy)||.01,over=o.r+q.r-d;
        if(over<=0)continue;
        const nx=dx/d,ny=dy/d,mo=o.r*o.r,mq=q.r*q.r,wo=mq/(mo+mq),wq=1-wo,push=Math.min(over*.35,1.2);
        o.x-=nx*push*wo;o.y-=ny*push*wo;q.x+=nx*push*wq;q.y+=ny*push*wq;
        const rel=(q.vx-o.vx)*nx+(q.vy-o.vy)*ny;
        if(rel<0){const J=rel*1.1;o.vx+=nx*J*wo;o.vy+=ny*J*wo;q.vx-=nx*J*wq;q.vy-=ny*J*wq}
      }
    });
    lumps=lumps.filter(o=>{
      const oy=o.y+o.r;
      o.vy+=900*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.rot+=o.vx*dt/o.r;o.age+=dt;
      for(const b of balls){
        const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy)||1,over=b.r+o.r-d;
        if(over<=0)continue;
        if(Math.abs(b.vx)>40){b.area+=Math.PI*o.r*o.r;return false}// sticks to a rolling ball
        o.x+=dx/d*over;o.y+=dy/d*over;const vn=(o.vx*dx+o.vy*dy)/d;if(vn<0){o.vx-=vn*dx/d;o.vy-=vn*dy/d}
      }
      for(const p of ps){
        const i=under(p,o.x);
        if(i<0||p.y<p.min)continue;
        const Y=j=>p.y+p.base[j]-p.h[j],y=Y(i);
        if(o.y+o.r<y||oy>y+10)continue;
        const L=Math.max(0,i-3),R=Math.min(p.n-1,i+3),m=Math.max(-2,Math.min(2,(Y(R)-Y(L))/((R-L)*COL||1))),len=Math.hypot(m,1),nx=m/len,ny=-1/len;
        o.y=y-o.r;
        const vn=o.vx*nx+o.vy*ny,tx=-ny,ty=nx;
        let vt=o.vx*tx+o.vy*ty;
        const hit=Math.max(0,-vn);
        vt-=Math.sign(vt)*Math.min(Math.abs(vt),hit*.45);// friction: slides on slopes steeper than about 24 degrees
        const vb=hit>60?hit*.2:0;
        o.vx=tx*vt+nx*vb;o.vy=ty*vt+ny*vb;
        o.still=Math.hypot(o.vx,o.vy)<30?o.still+dt:0;
        if(o.still>.08){
          const room=p.cap[i]*p.k-p.h[i];
          if(room>.5){bump(p,i,Math.PI*o.r*o.r/(COL*4));p.hot=performance.now()+600;return false}
          o.vx+=(i<p.n/2?-1:1)*rnd(40,110);o.vy-=rnd(10,50);o.still=0;// no room: it rolls on until it drops off the edge
        }
        break;
      }
      if(o.age>5)o.a-=dt;
      return o.a>0&&o.y<H+10&&o.x>-20&&o.x<W+20;
    });
  }
  function grow(p,now,dt){
    const {n,h}=p,wait=(now-p.t)/1000,add=(wait>1?wait*RATE:0)+snowExtra-p.extra;
    if(add)p.hot=now+600;
    if(add)for(let i=0;i<n;i++){
      h[i]=Math.max(0,h[i]+add*(.85+.15*Math.sin(i*.17+p.seed)));
    }
    if(wait<=1&&Math.random()<n*RATE*wait/2)bump(p,Math.random()*n|0,.5);
    p.t=now;p.extra=snowExtra;
    for(let i=0;i<n;i++)h[i]=Math.min(h[i],p.cap[i]*p.k);
    for(let i=1;i<n;i++){
      const d=h[i]-h[i-1],hi=d>0?i:i-1,side=d>0?-1:1;
      if(Math.abs(d)>7&&Math.random()<.2){// a cliff breaks off and topples to its open side
        const take=Math.min(h[hi],Math.abs(d)*.5);h[hi]-=take;p.hot=now+600;
        loosen(take*COL,p.x+(hi+side*2)*COL,()=>p.y+p.base[hi]-h[hi]-rnd(0,take),side*rnd(20,80),0,p);
      }
      const m=Math.abs(d)>3?(d-Math.sign(d)*3)*.1:Math.abs(d)>1.2?d*.02:0;h[i]-=m;h[i-1]+=m;
    }
  }
  function puff(p,i,z,vx,vy){if(bits.length<500)bits.push({x:p.x+i*COL,y:p.y+p.base[i]-z,vx,vy,r:1+Math.random()**3*5,a:rnd(.6,1),img:clumps[Math.random()*10|0],rot:rnd(0,6.3),spin:rnd(-5,5),from:p})}
  function dig(p){
    const {h}=p,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
    for(const s of path){
      if(s.y<p.y-MAX*2-DIG||s.y>p.b||s.x<p.x-DIG||s.x>p.r+DIG)continue;
      for(let i=Math.max(0,Math.ceil((s.x-p.x-DIG)/COL));i<p.n&&p.x+i*COL<s.x+DIG;i++){
        const dx=p.x+i*COL-s.x,c=Math.sqrt(Math.max(0,DIG*DIG-dx*dx)),z=p.y+p.base[i]-s.y,z0=z-c,z1=z+c;
        const a=clamp(z0,0,h[i]),b=clamp(z1,0,h[i]),cut=b-a,above=h[i]-b,x=p.x+i*COL,floor=p.y+p.base[i];
        if(cut<=0)continue;
        p.hot=performance.now()+600;h[i]=a;
        if(above>.3)loosen(above*COL,x,()=>floor-rnd(b,b+above),s.vx*rnd(.05,.25),0,p);
        const rolled=Math.abs(s.vx)>60&&roll(s,cut*COL*.7,p);
        loosen(cut*COL*(rolled?.3:.9),x,()=>floor-rnd(a,b),s.vx*rnd(.2,.6),s.vy*.4-rnd(0,120),p);
        if(Math.random()<cut/14)puff(p,i,rnd(a,b),s.vx*rnd(.1,.45)+rnd(-50,50),s.vy*.25-rnd(10,130));
      }
    }
  }
  // balls: size comes from the area of the snow they took
  const radius=b=>Math.min(BALL,Math.sqrt(b.area/Math.PI)),under=(p,x)=>{const i=(x-p.x)/COL|0;return x>=p.x&&i<p.n?i:-1};
  function roll(s,area,p){
    let b=balls.find(b=>Math.abs(b.x-s.x)<b.r+DIG+16&&Math.abs(b.y-s.y)<b.r+DIG+16);
    if(!b){
      if(balls.length>7)return false;
      b={x:s.x+Math.sign(s.vx)*DIG,y:s.y,vx:s.vx*.5,vy:0,area:20,r:2.5,rot:0,on:p,age:0};balls.push(b);
    }
    b.area+=area;b.age=0;return true;
  }
  function burst(b){
    loosen(b.area,b.x,()=>b.y+rnd(-b.r,b.r),b.vx*.5,-60,null);for(const o of lumps.slice(-60))if(!o.age){o.x+=rnd(-b.r,b.r)*.7;o.vx+=rnd(-130,130);o.vy-=rnd(0,140)}
    for(let i=0;i<b.r&&bits.length<500;i++){const t=rnd(0,6.3),d=rnd(0,b.r);bits.push({x:b.x+Math.cos(t)*d,y:b.y+Math.sin(t)*d,vx:b.vx*.4+Math.cos(t)*rnd(20,170),vy:-rnd(20,220),r:1+Math.random()**2*5,a:1,img:clumps[Math.random()*10|0],rot:t,spin:rnd(-5,5)})}
  }
  function stepBall(b,ps,dt){
    b.area=Math.min(b.area,Math.PI*BALL*BALL);b.r+=(radius(b)-b.r)*Math.min(1,dt*14);
    if(b.on&&!ps.includes(b.on))b.on=null;
    if(b.on){b.x+=b.on.dx;b.y+=b.on.dy}
    for(const s of path){
      const dx=b.x-s.x;
      if(Math.hypot(dx,b.y-s.y)>b.r+8)continue;
      if(s.vx*dx>0)b.vx+=(s.vx-b.vx)*.5;
      b.x+=Math.sign(dx||s.vx)*Math.min(4,b.r+8-Math.abs(dx));
      if(s.vy<-250){b.vy=s.vy*.45;b.on=null}
      b.age=0;
    }
    const oy=b.y+b.r,move=b.vx*dt;
    b.x+=move;b.rot+=move/Math.max(3,b.r);b.age+=dt;
    if(b.on&&under(b.on,b.x)<0)b.on=null;// over the edge
    if(b.on){
      const p=b.on,i=under(p,b.x),w=b.r*.6/COL|0;
      for(let j=Math.max(0,i-w);j<=Math.min(p.n-1,i+w);j++){// a rolling ball picks up the snow it presses
        const take=p.h[j]*Math.min(.4,Math.abs(move)*.02);
        if(take>.01){p.h[j]-=take;b.area+=take*COL;p.hot=performance.now()+600}
      }
      const L=Math.max(0,i-4),R=Math.min(p.n-1,i+4),Y=j=>p.y+p.base[j]-p.h[j];
      b.y+=(Y(i)+1.5-b.r-b.y)*Math.min(1,dt*18);
      b.vx+=Math.max(-1,Math.min(1,(Y(R)-Y(L))/((R-L)*COL)))*160*dt;
      b.vx*=Math.exp(-1.6*dt);b.vy=0;
    }else{
      b.vy+=900*dt;b.y+=b.vy*dt;
      for(const p of ps){
        const i=under(p,b.x);
        if(i<0||p.y<p.min||b.vy<=0)continue;
        const y=p.y+p.base[i]-p.h[i];
        if(oy<=y+4&&b.y+b.r>=y){
          if(b.vy>400){burst(b);return false}
          b.on=p;b.y=y-b.r;
          for(let k=0;k<6;k++)puff(p,i,p.h[i],rnd(-90,90),-rnd(20,110));
          break;
        }
      }
    }
    if(b.age>20)b.area-=b.area*.25*dt;// a forgotten ball melts away
    return b.area>8&&b.y<H+40&&b.y>-300&&b.x>-60&&b.x<W+60;
  }
  const ballSkin=sheet(96,c=>{
    c.beginPath();for(let i=0;i<=60;i++){const t=i/60*2*Math.PI,r=45+1.3*Math.sin(t*3)+.9*Math.sin(t*7+1);c.lineTo(48+Math.cos(t)*r,48+Math.sin(t)*r)}
    c.fillStyle='#F6FAFE';c.fill();c.clip();
    for(let i=0;i<26;i++)blob(c,rnd(4,92),rnd(4,92),rnd(5,14),.22);
    c.fillStyle=grain;c.fillRect(0,0,96,96);
  });
  const ballLight=sheet(96,c=>{const q=c.createRadialGradient(34,30,4,48,48,46);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(.5,'rgba(222,234,247,.15)');q.addColorStop(1,'rgba(120,154,200,.45)');c.fillStyle=q;c.beginPath();c.arc(48,48,45.5,0,7);c.fill()});
  function drawBall(b){
    const s=b.r/45;
    g.save();
    if(b.on&&b.on.min>0){g.beginPath();g.rect(0,b.on.min,W,H);g.clip()}
    g.translate(b.x,b.y);g.scale(s,s);
    g.save();g.rotate(b.rot);g.drawImage(ballSkin,-48,-48);g.restore();// the light stays put while the ball turns
    g.drawImage(ballLight,-48,-48);
    g.restore();
  }
  function land(o,oy,ps,v){
    for(const p of ps){
      const i=(o.x-p.x)/COL|0;
      if(o.x<p.x||i>=p.n||o.from===p||p.y<p.min)continue;
      const y=p.y+p.base[i]-p.h[i];
      if(oy<=y&&o.y>=y){bump(p,i,v);return true}
    }
  }
  // one filled shape per run of columns that has snow between lo(i) and hi(i)
  function strip(g,p,lo,hi){
    for(let i=0;i<p.n;i++){
      if(hi(i)-lo(i)<.5)continue;
      const a=i;while(i<p.n&&hi(i)-lo(i)>=.5)i++;
      const X=j=>(j+.5)*COL,Y=j=>p.base[j]-(hi(Math.max(a,j-1))+hi(j)*2+hi(Math.min(i-1,j+1)))/4;
      g.beginPath();g.moveTo(X(a)-1,p.base[a]-lo(a)+1);
      for(let j=a;j<i;j++)g.lineTo(X(j),Y(j));
      g.lineTo(X(i-1)+1,p.base[i-1]-lo(i-1)+1);
      for(let j=i-1;j>=a;j--)g.lineTo(X(j),p.base[j]-lo(j)+1);
      g.closePath();
      g.save();
      g.shadowColor='rgba(84,120,170,.55)';g.shadowBlur=5*(devicePixelRatio||1);g.fillStyle='#D8E5F3';g.fill();// soft edge instead of an outline
      g.shadowColor='transparent';g.clip();
      let tilt=0;
      for(let j=a;j<i;j++){
        const l=Math.max(a,j-5),r=Math.min(i-1,j+5);
        tilt+=((Y(r)-Y(l))/((r-l)*COL||1)-tilt)*.35;
        g.drawImage(ramp,Math.max(0,Math.min(31,9+tilt*16))|0,0,1,80,j*COL,Y(j)-1,COL+1,80);
      }
      g.fillStyle=grain;g.fillRect(0,-MAX*2,p.n*COL+4,MAX*2+60);
      g.restore();
    }
  }
  // each pile is a cached picture: redrawn every frame only while it moves, otherwise about once a second
  function paintPile(p,now){
    const d=devicePixelRatio||1,w=(p.n*COL+20)*d|0,t=(MAX*2+40)*d|0;
    if(!p.cv){p.cv=document.createElement('canvas');p.g=p.cv.getContext('2d')}
    if(p.cv.width!==w||p.cv.height!==t){p.cv.width=w;p.cv.height=t;p.next=0}
    if(now>p.hot&&now<p.next)return;
    p.next=now+rnd(700,1300);
    p.g.setTransform(d,0,0,d,0,0);p.g.clearRect(0,0,w,t);p.g.translate(10,MAX*2);
    strip(p.g,p,()=>0,i=>p.h[i]);
  }
  const move=e=>{
    const now=performance.now();
    if(px===null||now-pt>200||e.type==='pointerdown'){px=e.clientX;py=e.clientY;pt=now-16}
    const dx=e.clientX-px,dy=e.clientY-py,dt=Math.max(8,now-pt)/1000,n=Math.ceil(Math.hypot(dx,dy)/5)||1,lim=v=>Math.max(-900,Math.min(900,v/dt));
    for(let i=1;i<=n;i++)path.push({x:px+dx*i/n,y:py+dy*i/n,vx:lim(dx),vy:lim(dy)});
    px=e.clientX;py=e.clientY;pt=now;
  };
  addEventListener('pointermove',move,{passive:true});addEventListener('pointerdown',move,{passive:true});

  requestAnimationFrame(function frame(now){
    const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
    const sticky=SNOW.sticky&&document.querySelector(SNOW.sticky),bar=sticky?sticky.getBoundingClientRect().bottom:-1e9,menus=(SNOW.overlays?[...document.querySelectorAll(SNOW.overlays)]:[]).map(m=>m.getBoundingClientRect()),ps=[];
    for(const el of document.querySelectorAll(SNOW.targets)){
      const r=el.getBoundingClientRect();
      if(!r.width||r.bottom<0||r.top>H+MAX)continue;
      const list=SNOW.scroller&&el.closest(SNOW.scroller);
      if(list&&r.bottom<bar||menus.some(m=>r.left<m.right&&r.right>m.left&&r.top>m.top&&r.top<m.bottom))continue;
      const p=pile(el,r);p.min=list?bar:-1e9;ps.push(p);// the scroller's content passes under the sticky header
    }
    for(const p of ps){
      p.k=1;// a button right above leaves less room, so its label stays readable
      for(const q of ps)if(q.min===p.min&&q.b<=p.y+1&&q.x<p.r&&q.r>p.x)p.k=Math.min(p.k,(p.y-q.b+5)/p.max);
      dig(p);grow(p,now,dt);
    }
    stepLumps(ps,dt);
    balls=balls.filter(b=>stepBall(b,ps,dt));
    balls=balls.filter(b=>{// touching balls join into the bigger one
      const o=balls.find(o=>o!==b&&o.area>b.area&&Math.hypot(o.x-b.x,o.y-b.y)<(o.r+b.r)*.8);
      if(o)o.area+=b.area;return !o;
    });
    path=[];
    g.clearRect(0,0,W,H);
    for(const p of ps){
      g.save();
      if(p.min>0){g.beginPath();g.rect(0,p.min,W,H);g.clip()}
      paintPile(p,now);
      g.drawImage(p.cv,p.x-10,p.y-MAX*2,p.cv.width/(devicePixelRatio||1),p.cv.height/(devicePixelRatio||1));
      g.restore();
    }
    balls.forEach(drawBall);
    const dot=o=>{const c=Math.cos(o.rot)*o.r/12,s=Math.sin(o.rot)*o.r/12;g.save();g.globalAlpha=o.a;g.translate(o.x,o.y);g.transform(c,s,-s,c,0,0);g.drawImage(o.img,-24,-24);g.restore()};
    for(const o of lumps){o.r*=1.5;dot(o);o.r/=1.5}// drawn larger than they collide, so a heap looks solid
    const sec=now/1000;
    for(const f of flakes){
      const oy=f.y,t=sec*f.w+f.ph;
      f.y+=f.vy*(1+.18*Math.sin(t*1.7))*dt;f.x+=(wind(f.x,f.y,sec)*(.5+f.z)+Math.cos(t)*f.sw)*dt;f.rot+=f.spin*dt;
      if(f.x<-70)f.x=W+60;else if(f.x>W+70)f.x=-60;
      if(f.y>H+12||land(f,oy,ps,Math.min(1.5,f.r*.3)))Object.assign(f,flake(-12));else dot(f);
    }
    bits=bits.filter(b=>{
      const oy=b.y,drag=Math.max(0,1-(5/b.r)*dt);// powder hangs in the air and fades, clumps drop
      b.vy=(b.vy+800*dt)*drag;b.vx=b.vx*drag+wind(b.x,b.y,sec)*dt/b.r;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.spin*dt;
      if(b.r<2)b.a-=.5*dt;
      if(b.a<=0||b.y>H+6||land(b,oy,ps,b.r*.3))return false;
      dot(b);return true;
    });
    requestAnimationFrame(frame);
  });
}
function snow(px=15){startSnow();snowExtra+=px;return snowOn?`${px>0?'+':''}${px}px of snow`:'Snow is off: the system asks for reduced motion'}
