// Packed print densities only. The original photograph is not distributed.
export function mountPortrait(canvas, packed, notify) {
  const dust = document.createElement("canvas")
  dust.width = dust.height = 160
  const noise = dust.getContext("2d"), data = noise.createImageData(160,160)
  for(let k=0;k<data.data.length;k+=4){
    data.data.fill(Math.random()*255,k,k+3)
    data.data[k+3]=190
  }
  noise.putImageData(data,0,0)
  canvas.parentElement.style.setProperty("--dust","url("+dust.toDataURL()+")")
  const screen = atob(packed), ctx = canvas.getContext("2d")
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const root = document.documentElement
  const clamp = n => Math.min(1, Math.max(0, n))
  const plate = document.createElement("canvas"), ink = plate.getContext("2d")
  let width, height, scale, step, dark, points, title, base, accent
  let paused = reduced.matches, visible = false, start = 0, last = 0, frameId
  let x = -999, y = -999, down = 0, phase = 0, radius = 0, demo = 0
  function compose() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    scale = Math.min(2, Math.max(1.5, devicePixelRatio), 3500/width)
    dark = root.dataset.theme !== "light"
    base = dark ? "#08070b" : "#f3efdb"
    accent = dark ? "#9451ff" : "#37118d"
    canvas.width = plate.width = width * scale
    canvas.height = plate.height = height * scale
    for (const g of [ink,ctx]) g.setTransform(scale,0,0,scale,0,0)
    const mobile = width < 760
    const size = Math.min(width*(mobile?1.35:.54),height*(mobile?.84:.93))
    step = size/146
    const left = width*(mobile?.49:.442)-size*.49, top = mobile ? Math.max(152, height*.18) : height*.068
    points = []
    let seed = 42
    const random = () => (seed=seed*16807%2147483647)/2147483647
    const reverse = new Path2D(), dots = new Path2D()
    ink.fillStyle = dark ? "#9151ff" : base
    for(let k=0;k<219*146;k++){
      const v=screen.charCodeAt(k>>1), darkness=(k%2?v&15:v>>4)/15
      if(!darkness)continue
      const row=Math.floor(k/146), col=k%146+(row%2)*.5
      const u=col/146, a=left+col*step, b=top+row*step
      if(b>height+step || random()>u*5)continue
      const shade=dark?1-(1-darkness)*Math.min(1,u*5):darkness
      if(shade>.55)reverse.rect(a-step*.6,b-step*.6,step*1.2,step*1.2)
      const r=step*(.1+.55*shade+.06*(random()-.5))
      ink.fillRect(a-step*.52,b-step*.52,step*1.04,step*1.04)
      dots.moveTo(a+r,b);dots.arc(a,b,r,0,Math.PI*2)
      if(random()<.16+.63*(1-shade)){
        points.push({a,b,dx:(random()-.55)*size*1.9,dy:(random()-.57)*size*1.25,z:random(),shade})
      }
    }
    ink.fillStyle=dark?"#050309":"#191716";ink.fill(dots)
    const fadeEnd = Math.min(height,top+1.5*size)
    if(mobile || fadeEnd<height){
      const fade=ink.createLinearGradient(0,fadeEnd-size*.23,0,fadeEnd)
      fade.addColorStop(0,base+"00")
      fade.addColorStop(1,base)
      ink.fillStyle=fade
      ink.fillRect(0,fadeEnd-size*.23,width,size*.24)
    }
    const font=Math.min(width*(mobile?.235:.116),height*.188)
    title=(g,color)=>{
      g.font='1000 '+font+'px "Helvetica Neue",Arial,sans-serif'
      g.letterSpacing=-font*.055+'px'
      g.fillStyle=g.strokeStyle=color;g.lineWidth=font*.022;g.lineJoin="round"
      const baseline=height-Math.max(height*.06,mobile?18:60)
      const tx=width*.96-g.measureText("HUANG").width
      for(const [word,h] of [["VIOLA",baseline-font*.81],["HUANG",baseline]]){
        g.strokeText(word,tx,h);g.fillText(word,tx,h)
      }
    }
    title(ink,accent);ink.save();ink.clip(reverse);title(ink,"#f6eeff");ink.restore()
    draw(0)
    canvas.dataset.ready="true"
  }
  function draw(now){
    ctx.fillStyle=base;ctx.fillRect(0,0,width,height)
    ctx.globalAlpha=1-phase
    ctx.drawImage(plate,0,0,width,height)
    ctx.globalAlpha=1
    if(radius>1){
      const halo=ctx.createRadialGradient(x,y,0,x,y,radius)
      halo.addColorStop(0,base+"b3");halo.addColorStop(.54,base+"88");halo.addColorStop(1,base+"00")
      ctx.fillStyle=halo;ctx.fillRect(x-radius,y-radius,2*radius,2*radius)
    }
    if(radius>1||phase>0){
      ctx.fillStyle=accent
      for(const p of points){
        const dx=p.a-x,dy=p.b-y
        const near=radius>1?Math.max(0,1-(dx*dx+dy*dy)/(radius*radius)):0
        if(!near&&!phase)continue
        const drift=phase*(1.25-p.z*.5)
        const wave=Math.sin(now*.002+p.z*24)
        const a=p.a+p.dx*drift+wave*phase*14+near*(dx*1.7+wave*12)
        const b=p.b+p.dy*drift+near*(dy*1.7+wave*9)
        const r=step*(.22+p.z*.65)
        ctx.globalAlpha=(1-.68*p.shade)*Math.max(phase,near)
        ctx.fillRect(a,b,r,r)
      }
      ctx.globalAlpha=1
      ctx.globalAlpha=phase;title(ctx,accent);ctx.globalAlpha=1
    }
  }
  function release(){down=0;x=y=-999;radius=0}
  function stopDemo(){demo=0;release();notify(paused,false)}
  function tick(now){
    if(paused||!visible||document.hidden)return
    const dt=Math.min(55,now-last);last=now
    if(demo){
      const e=now-demo
      if(e<1900){x=width*(.59-.25*e/1900);y=height*(.45+.12*Math.sin(e*.003))}
      else if(e<3850){if(!down)down=now}
      else if(e<5250)release()
      else stopDemo()
    }
    const old=phase, prior=radius
    phase=clamp(phase+dt*(down&&now-down>210?1/1050:-1/820))
    radius+=((x>=0?Math.min(width*.17,height*.135):0)-radius)*(1-Math.exp(-dt/85))
    if(old||phase||prior||radius||start){draw(now);start=0}
    if(demo||down||phase||radius)frameId=requestAnimationFrame(tick)
  }
  function run(){cancelAnimationFrame(frameId);start=1;frameId=requestAnimationFrame(tick)}
  function move(e){
    if(paused||demo)return
    const rect=canvas.getBoundingClientRect()
    x=e.clientX-rect.left;y=e.clientY-rect.top;run()
  }
  function reset(){stopDemo();phase=0;run()}
  function pause(flag){
    paused=flag;canvas.parentElement.classList.toggle("still",paused)
    reset();draw(0)
  }
  function end(){if(!demo){release();run()}}
  const events={
    pointermove:move,pointerdown(e){
      if(e.button!==0||paused)return
      if(demo)stopDemo()
      canvas.setPointerCapture(e.pointerId);move(e);down=performance.now()
    },
    pointercancel:end,pointerup:end,pointerleave:end,lostpointercapture:end,
    contextmenu:e=>e.preventDefault()
  }
  for(const [key,fn] of Object.entries(events))canvas.addEventListener(key,fn)
  const resize=new ResizeObserver(compose),theme=new MutationObserver(compose)
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)reset();else run()})
  const change=()=>pause(reduced.matches)
  resize.observe(canvas);theme.observe(root,{attributes:true,attributeFilter:["data-theme"]});view.observe(canvas)
  reduced.addEventListener("change",change);document.addEventListener("visibilitychange",reset)
  compose();pause(paused)
  return {
    pause:()=>pause(!paused),
    demo(){if(demo){reset();return}pause(false);demo=performance.now();notify(false,true);run()},
    dispose(){
      resize.disconnect();theme.disconnect();view.disconnect();cancelAnimationFrame(frameId)
      reduced.removeEventListener("change",change);document.removeEventListener("visibilitychange",reset)
      for(const [key,fn] of Object.entries(events))canvas.removeEventListener(key,fn)
    }
  }
}
