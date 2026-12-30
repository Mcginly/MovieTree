// One transparent layer in the original painting's coordinates. The CSS panorama
// handles the crop and zoom of both layers, including the portrait layout.
function createSceneMotion(canvas) {
  const ctx = canvas.getContext('2d');
  const {sin, cos, PI} = Math;
  const W = 793, H = 496;
  const unit = x => x - Math.floor(x);
  const pulse = x => .5 + .5 * sin(x);
  const flicker = t => .53 + .21*sin(t*5) + .14*sin(t*11.3) + .12*cos(t*19);
  const particles = Array.from({length:160}, () => ({
    x: Math.random(), y: Math.random(), depth: Math.random(), phase: Math.random()*2*PI
  }));

  // Cache smooth light falloff and long curtains of light as small textures.
  function texture(w,h,paint) {
    const tile = document.createElement('canvas');
    tile.width=w; tile.height=h;
    const c=tile.getContext('2d');
    c.fillStyle=paint(c);
    c.fillRect(0,0,w,h);
    return tile;
  }
  function glow(color) {
    return texture(96,96,c=>{
      const g=c.createRadialGradient(48,48,0,48,48,48);
      g.addColorStop(0,color);
      g.addColorStop(.2,color+'a0');
      g.addColorStop(.55,color+'36');
      g.addColorStop(1,color+'00');
      return g;
    });
  }
  const gold=glow('#ffb044'), ice=glow('#bcefff'), fire=glow('#ff5a0a');
  function light(x,y,rx,ry,strength,tile=gold) {
    ctx.globalAlpha=Math.max(0,Math.min(strength,1));
    ctx.drawImage(tile,x-rx,y-ry,rx*2,ry*2);
  }
  function twinkle(x,y,r,a,tile=gold) {
    light(x,y,r,r,a*.72,tile);
    light(x,y,r*.87,1,a,ice);
    light(x,y,1,r,a,ice);
  }
  function stars(t,skyline) {
    particles.forEach(p=>{
      const x=W*p.x,y=p.y*skyline;
      if(skyline<150 && (x<270 || x>650))return;
      const a=pulse(t*(1+p.depth)+p.phase);
      light(x,y,1+p.depth,1+p.depth,a*.85,ice);
      if(p.depth>.9)twinkle(x,y,5,a**5,ice);
    });
  }

  const villageLights=[[751,99],[728,111],[772,146],[716,154],[749,172],[763,177],
    [728,205],[786,219],[743,237],[717,246],[702,275],[736,282],[763,287],[780,300],
    [683,312],[659,350],[762,342],[718,361],[782,373],[726,405],[652,433],[733,449]];
  function village(t) {
    stars(t,95);
    // Ripples lengthen towards the viewer below each window on the far bank.
    for(const x of [464,487,503,519,534,560,582,600]){
      for(let i=0;i<14;i++){
        const z=(i+.5)/14, phase=3*t+i*2.2+x;
        const a=pulse(phase+sin(i+t))*(1-z);
        light(x+sin(phase)*z*6,358+z*65+sin(phase)*1.4,2+z*8,1.2,a*.95);
      }
    }
    // Train windows and headlamp passing behind the distant snowy pines.
    const progress=unit((t+3)/38);
    const trainX=277+progress*750;
    if(trainX<680){
      for(let i=0;i<16;i++){
        const x=trainX-i*4;
        if(x<312 || x>628 || i%4===3)continue;
        const y=353-3*sin(x*.031);
        light(x,y,2,1.6,.9);
        if(!i){light(x,y,11,6,.98);light(x+6,y,16,2,.6);}
      }
    }
    for(let i=0;i<6;i++){
      const x=320+unit(t*.023+i/6)*340;
      light(x,365+sin(i*6+t*.3)*5,80,10,.11*sin((x-320)*PI/340),ice);
    }
    light(47,185,55,75,.16+.36*pulse(t*1.5));
    light(46,315,58,77,.12+.42*pulse(t*1.1+2));
    const lantern=flicker(t*.7);
    light(130,313,51,51,.28+lantern*.55);
    light(123,401,100,22,.16+lantern*.4);
    villageLights.forEach(([x,y],i)=>{
      const wave=pulse(t*2.4-y*.029+sin(i*12)*1.8);
      twinkle(x,y,8+8*wave,.1+.9*wave**3);
    });
    twinkle(744,55,35,.32+.65*pulse(t*2));
    // Large defocused flakes pass in front of the finer fullscreen snowfall.
    for(const p of particles.slice(0,19)){
      const z=p.depth, y=unit(p.y+t*(.06+.17*z));
      light(p.x*W+22*sin(4*y+p.phase)+12*sin(t*.72),y*H,3+6*z,3+6*z,
        (.13+.26*z)*sin(y*PI)*snowAmount,ice);
    }
  }

  function ray(color,edge) {
    return texture(3,128,c=>{
      const g=c.createLinearGradient(0,0,0,128);
      g.addColorStop(0,color+'00');
      g.addColorStop(.55,color+'3b');
      g.addColorStop(.84,color+'91');
      g.addColorStop(.94,edge);
      g.addColorStop(1,edge+'00');
      return g;
    });
  }
  const green=ray('#498ddc','#34ffc5'),violet=ray('#883bea','#65d6ed');
  const sky=new Path2D('M0 0H793V118Q698 89 627 245L565 279 438 304 275 278 174 249 191 157 275 99Q276 37 211 49L29 144 0 170Z');
  function polar(t) {
    ctx.save();
    ctx.clip(sky);
    stars(t,300);
    // Two layers of tilted auroral rays, each wave travelling at its own speed.
    ctx.transform(1,0,-.32,1,0,0);
    for(let layer=0;layer<2;layer++){
      for(let x=0;x<910;x+=2){
        const bend=x*.014+t*.48+layer*3;
        const fold=sin(x*.037+1.9*sin(bend)-t*.63);
        const foot=100+layer*65+42*sin(bend)+14*fold+10*sin(x*.028+t);
        const length=124+32*fold+18*cos(x*.52+t*.7);
        ctx.globalAlpha=auroraAmount*(.18+.32*pulse(bend*2)+.24*pulse(x*.53+t))*(layer?.65:1);
        ctx.drawImage(layer?violet:green,x,foot-length,2.2,length);
      }
    }
    ctx.restore();
    // A meteor crosses the open sky before fading behind the ridge.
    const u=unit((t+7)/11);
    if(u<.16){
      const p=u/.16,x=635-318*p,y=6+p*185;
      const tail=ctx.createLinearGradient(x,y,x+109,y-63);
      tail.addColorStop(0,'#e8ffff');tail.addColorStop(1,'#72baff00');
      ctx.globalAlpha=sin(p*PI);ctx.strokeStyle=tail;ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+109,y-63);ctx.stroke();
      twinkle(x,y,12,sin(PI*p),ice);
    }
    twinkle(265,65,17,pulse(t*1.2)**9,ice);
    light(684,196,44,70,.3+.32*pulse(t));
    light(189,366,40,52,.3+.4*flicker(t));
    light(749,360,22,32,.22+.4*flicker(t+3));
  }

  const beam=texture(128,1,c=>{
    const g=c.createLinearGradient(0,0,128,0);
    for(const [x,a] of [[0,'00'],[.16,'77'],[.5,'ff'],[.84,'77'],[1,'00']])g.addColorStop(x,'#ffdea1'+a);
    return g;
  });
  function theatre(t) {
    for(const side of [-1,1]){
      const start=396+side*162, target=396+side*138*sin(.41*t+.62*side);
      const intensity=.76+.19*sin(t*.72+side);
      // The cone fans out from above the proscenium to a pool on the stage.
      for(let y=0;y<400;y+=2){
        const v=y/400,r=6+v*88;
        ctx.globalAlpha=intensity*(.09+.19*v);
        ctx.drawImage(beam,start+(target-start)*v-r,y,2*r,2);
      }
      light(target,399,122,14,.62*intensity);
      for(const p of particles){
        const v=unit(p.y+t*(.016+p.depth*.034));
        const x=120+550*p.x+13*sin(t*.68+p.phase);
        const distance=Math.abs(x-(start+(target-start)*v))/(6+88*v);
        if(distance>=1)continue;
        const size=1+p.depth**3*2;
        light(x,v*400,size,size,(1-distance)*(.6+.4*sin(t*2+p.phase)));
      }
      for(const y of [83,248])light(396+side*342,y,42,50,.38+.35*flicker(t+side*y));
    }
    for(const x of [209,294,395,494,582]){
      const v=pulse(2.2*t-x*.019);
      light(x,406,32,29,.3+.65*v);
      light(x,391,25,62,.08+.22*v);
    }
  }

  const candles=[[25,44],[49,56],[70,72],[151,123],[168,126]];
  const fairyLights=[[776,31],[746,73],[773,113],[733,139],[749,160],[721,181],
    [778,204],[736,220],[709,235],[763,249],[687,285],[736,292],[722,333],[754,364]];
  const hearthOpening=new Path2D('M15 383V309C16 254 116 245 117 312V384Z');
  function hearth(t) {
    const heat=flicker(t);
    light(64,363,180,180,.28+.59*heat,fire);
    light(89,449,152,27,.09+.49*heat);
    light(575,350,100,100,.16*heat,fire);
    ctx.save();
    ctx.clip(hearthOpening);
    // Translucent tongues of flame follow the logs and bend in the updraft.
    for(let i=0;i<13;i++){
      const phase=i*2.4, age=unit(t*(.81+.19*sin(i))+i*.381);
      const x=25+i*5.65, y=386-35*age;
      const length=(31+42*sin(i*PI/12))*(.56+.58*pulse(phase+6*t));
      const width=4+8*sin(age*PI), drift=10*sin(phase+t*5);
      const g=ctx.createLinearGradient(0,y,0,y-length);
      g.addColorStop(0,'#ffefa900');g.addColorStop(.26,'#fff6b0');
      g.addColorStop(.63,'#ff9816');g.addColorStop(1,'#ff510000');
      ctx.fillStyle=g;ctx.globalAlpha=.8*sin(PI*age);
      ctx.beginPath();ctx.moveTo(x-width,y);
      ctx.bezierCurveTo(x-width*1.5,y-length*.42,x+drift,y-length*.55,x-drift,y-length);
      ctx.bezierCurveTo(x+width+drift,y-length*.58,x+width*1.5,y-length*.3,x+width,y);
      ctx.fill();
    }
    for(const p of particles.slice(0,34)){
      const age=unit(t*(.39+.46*p.depth)+p.phase);
      const x=24+69*p.x+8*sin(age*5+p.phase),y=377-116*age;
      light(x,y,1.4,2+2*p.depth,sin(PI*age));
    }
    ctx.restore();
    candles.forEach(([x,y],i)=>{
      const a=flicker(t*.85+i);
      light(x,y,17+12*a,26+11*a,.3+.55*a);
      light(x+1.6*sin(6*t+i),y-5,2.8,7+4*a,.95);
    });
    fairyLights.forEach(([x,y],i)=>twinkle(x,y,14,pulse(t*1.55+2.4*i)**3));
  }

  let auroraAmount=0,snowAmount=0,last=-Infinity;
  const renderers={village,polar,theatre,hearth};
  return function paint(now,settings){
    if(!settings.motion){
      if(last!==-Infinity)ctx.clearRect(0,0,W,H);
      last=-Infinity;
      return;
    }
    if(now-last<1000/30)return;
    last=now;
    ctx.clearRect(0,0,W,H);
    auroraAmount=settings.aurora/100;
    snowAmount=settings.snow/100;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    renderers[settings.atmos](now/1000);
    ctx.restore();
  };
}
