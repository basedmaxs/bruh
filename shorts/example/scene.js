import * as T from 'three'
import {group,solid,box,rod,rounded,outline,lights,projected,label,pop,arrow} from './ink.js'
import {keys,ease,ramp,mix} from './timing.js'
import {person} from './person.js'

// The example: why a zipper slider closes one way and opens the other. It starts the way the reference shorts do: with
// the problem a person has (a jacket sewn shut, then buttons), builds the part that fixes it, then explains the slider.
// Every time below comes from a spoken word (story.cue / story.cueEnd), so a new recording re-times the whole short.
const P=.16, N=45, Y0=-3.9, ZT=.10      // tooth pitch, teeth per row, first tooth y, chain depth centre
const B=.09                               // meshed distance from centre line to each tape edge
const SL=.275                             // half slider length
const smooth=(x,a,b)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)}

function canvasTex(w,h,draw){
  const cn=document.createElement('canvas');cn.width=w;cn.height=h
  const c=cn.getContext('2d');draw(c,w,h)
  const map=new T.CanvasTexture(cn);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
let seed=41
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
function fabric(base,seam){
  return canvasTex(256,1024,(c,w,h)=>{
    c.fillStyle=base;c.fillRect(0,0,w,h)
    for(let i=0;i<5000;i++){c.fillStyle=i%2?'#ffffff0c':'#0000000e';c.fillRect(rnd()*w,rnd()*h,2,1)}
    // quilted seams and a hem band
    c.strokeStyle=seam;c.lineWidth=5
    for(let y=h*.08;y<h*.9;y+=h/7.5){c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+6,w*.7,y+6,w,y);c.stroke()}
    c.fillStyle=seam;c.fillRect(0,h*.955,w,h*.045)
  })
}
function tapeTex(){
  return canvasTex(64,1024,(c,w,h)=>{
    c.fillStyle='#2f3a57';c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=4){c.fillStyle=y%8?'#3a4768':'#27304a';c.fillRect(0,y,w,2)}
  })
}
function toothGeo(){
  // seen from the front: narrow neck at the tape, wider round head at the tip (local +x)
  const s=new T.Shape(), h1=.016, h2=.034, n=.09, L=.165
  s.moveTo(-.05,-h1);s.lineTo(n-.012,-h1);s.quadraticCurveTo(n,-h1,n+.004,-h2)
  s.lineTo(L-.03,-h2);s.quadraticCurveTo(L,-h2,L,0);s.quadraticCurveTo(L,h2,L-.03,h2)
  s.lineTo(n+.004,h2);s.quadraticCurveTo(n,h1,n-.012,h1);s.lineTo(-.05,h1);s.closePath()
  const g=new T.ExtrudeGeometry(s,{depth:.064,bevelEnabled:true,bevelThickness:.008,bevelSize:.005,bevelSegments:2,curveSegments:6})
  g.translate(0,0,-.032)
  return g
}
function trapezoid(bw,tw,len){
  const s=new T.Shape()
  s.moveTo(-bw,-len);s.lineTo(bw,-len);s.lineTo(tw,len);s.lineTo(-tw,len);s.closePath()
  return s
}
function deformable(parent,geo,mat,px){
  const m=solid(parent,geo,mat,[0,0,0],false)
  outline(m,px)
  m.frustumCulled=false
  m.children.forEach(o=>o.frustumCulled=false)
  return {geo,base:geo.attributes.position.array.slice(),mesh:m}
}

function set(world){
  const floor=canvasTex(512,512,(c,w,h)=>{
    c.fillStyle='#b98a62';c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=64){c.fillStyle='#8a5f43';c.fillRect(0,y,w,3)
      for(let i=0;i<30;i++){c.fillStyle='#6e48301a';c.fillRect(rnd()*w,y+rnd()*60,40+rnd()*120,1.5)}}
  })
  floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(6,6)
  box(world,[40,.3,40],new T.MeshLambertMaterial({map:floor}),[0,-6.75,0],false)
  // wall, wainscot, chair rail
  box(world,[40,16,.2],0xead7b0,[0,1.4,-2],false)
  box(world,[40,4.2,.14],0x6f8f7a,[0,-4.5,-1.85],0x3f5548)
  for(let x=-12;x<=12;x+=.9)box(world,[.12,4,.1],0x7d9e88,[x,-4.5,-1.75],0x3f5548)
  box(world,[40,.18,.22],0x5b7a66,[0,-2.4,-1.8],0x34473b)
  for(let x=-12;x<=12;x+=1.8)box(world,[.06,12,.02],0xe2cca2,[x,3.5,-1.89],false)
  // coat rail on brackets, a second coat, a picture, a lamp
  rod(world,[-7,5.5,-.75],[7,5.5,-.75],.06,0x9aa3ad)
  for(const x of [-3.6,3.6])box(world,[.14,.14,1.2],0x8a929b,[x,5.5,-1.35])
  const coat=group(world,[4.9,.9,-1.05])
  rounded(coat,[3,7.6,1],.4,0xe2b33c,[0,0,0])
  rounded(coat,[1.4,1.1,1],.45,0xd4a22f,[0,4,.05])
  for(const x of [-.75,.75])box(coat,[.08,6.6,.02],0xb8871f,[x,-.4,.51],false)
  const pic=group(world,[-3.1,2.6,-1.86])
  box(pic,[1.9,1.5,.08],0x6d4a33,[0,0,0])
  box(pic,[1.6,1.2,.04],0xf4ead2,[0,0,.05],false)
  for(const [x,y,c] of [[-.3,-.1,0x7cae77],[.25,.15,0x5b8f5c],[.45,-.2,0x86b880]]){
    const hill=solid(pic,new T.SphereGeometry(.4,16,8,0,Math.PI*2,0,Math.PI/2),c,[x,y-.35,.07],false);hill.scale.set(1,1,.05)}
  const lamp=group(world,[-3.3,5.2,-1.8])
  box(lamp,[.3,.4,.1],0x3b3f47,[0,0,0])
  const shade=outline(solid(lamp,new T.CylinderGeometry(.22,.4,.55,24),0xf6d389,[0,.05,.35],false))
  shade.rotation.x=.3
}

// time icons: two triangles pointing right (fast forward) or left (rewind), white with a dark rim
function speedIcon(c,dir,x,y,a){
  c.save();c.globalAlpha=Math.min(1,Math.max(0,a));c.lineJoin='round';c.lineWidth=11;c.strokeStyle='#1b1c25';c.fillStyle='#ffffff'
  for(const o of [-1,1]){
    const cx=x+o*dir*30
    c.beginPath();c.moveTo(cx+dir*34,y);c.lineTo(cx-dir*22,y-40);c.lineTo(cx-dir*22,y+40);c.closePath();c.stroke();c.fill()
  }
  c.restore()
}

export function build(world,story){
  const {cue,cueEnd}=story
  const end=story.seconds
  // ---- the beats, each tied to a word of voice/READ_THIS.txt ----
  const tPush=cue('push'), tLock=cue('lock'), tBump=cue('bump'), tHead=cue('head'), tNeck=cue('neck')
  const tSlide=cue('slide'), tHalf=cue('half'), tDrops=cue('drops'), tGreat=cue('great'), tNinety=cue('ninety')
  const tJob0=cue("that's"), tJob=cueEnd('job'), tInside=cue('inside'), tTwoIn=cue('two',1,tInside), tOneOut=cue('one',1,tInside), tOut=cueEnd('out')
  const tPull=cue('pull'), tWedge=cue('wedge'), tPushes=cue('pushes'), tOpen=cueEnd('open')
  const tSame=cue('same'), tFork=cue('fork'), tTwo=cue('two',1,tSame), tDir=cueEnd('directions')
  // the opening act (before the first "push"): sewn shut, buttons, the teeth are glued on
  const tSew=cue('sew'), tNever=cue('never'), tSwap=cue('swap'), tButtons=cue('buttons'), tLate=cue('late')
  const tMin=cueEnd('minute'), tWant=cue('want'), tGlue=cue('glue'), tTeeth=cue('teeth'), tEdge=cueEnd('edge'), tWorks=cue('works')
  const t0=tEdge+0.1                     // the teeth macro (the old first shot) starts here
  const plan={
    // slider centre along the zipper (world y): bottom stop -3.8, top stop 3.1
    slider:[[0,3.5],[tGlue+0.1,3.5],[tGlue+0.8,-3.8],[tJob0,-3.8],[tJob,-0.6],[tInside,-0.6],[tOut,0.6],[tPull+0.15,0.6],[tOpen,-0.8],[tFork-0.45,-0.8],[tFork+0.7,3.1],
      [tTwo,3.1],[tTwo+0.4,1.6],[Math.max(tDir,tTwo+0.45),1.6],[Math.max(tDir,tTwo+0.45)+0.75,3.1]],
    // how far each row sits out inside the pinched stretch (0 = meshed, 0.08 = tips touching)
    near:[[0,0],[tGlue-0.1,0],[tGlue+1.0,0.32],[tPush,0.32],[tLock-0.05,0.08],[tLock+0.2,0.15],[tBump-0.45,0.15],[tBump,0.08],[tBump+0.4,0.17],[tDrops-0.3,0.17],[tDrops+0.35,0]],
    pinch:[[0,1],[tNinety+0.5,1],[tNinety+1.0,0]],
    // right row's extra shift: 0.08 = lined up with the left row (fails), 0 = half a tooth down (meshes)
    shift:[[0,0.08],[tSlide+0.25,0.08],[cueEnd('tooth')+0.2,0]],
    shots:{pullback:tGreat-0.3,wide:tNinety,macro:tInside-0.15,reverse:tPull-0.1,back:tSame-0.2},
    wedge:tWedge,
  }
  const sun=lights(world,6)
  world.add(sun.target)
  set(world)

  // ---- state shared by the zipper pieces (updated at the start of every pose) ----
  let S=-3.8, near=.6, pinchW=1, shift=.08
  function sliderSpread(y){
    const yb=S-SL, yt=S+SL
    if(y<yb)return 0
    if(y<=yt)return .22*Math.pow((y-yb)/(2*SL),.8)  // a curve, so the heads clear the wedge's tip
    return .22+.53*Math.tanh((y-yt)*.32/.53)
  }
  function spreadAt(y){
    const win=(1-smooth(Math.abs(y-.6),.55,1.9))*pinchW
    return mix(sliderSpread(y),near,win)
  }
  const slope=y=>(spreadAt(y+.01)-spreadAt(y-.01))/.02

  // ---- jacket ----
  const jacket=group(world)
  const side=0x2f8a84
  rounded(jacket,[4.7,8.4,1.3],.35,side,[0,0,-.8])
  box(jacket,[1.9,8.2,.02],0x6f6890,[0,0,-.12],false)  // lining: light enough to show the teeth's ink
  for(const s of [-1,1]){
    rod(jacket,[s*2.3,3.5,-.75],[s*2.75,-2.7,-.55],.58,side)
    rod(jacket,[s*2.75,-2.6,-.55],[s*2.79,-3.1,-.54],.6,0x2a7772)
    rounded(jacket,[.95,.13,.08],.03,0x2c7f79,[s*1.45,-2.0,.1])
  }
  const panelMat=new T.MeshLambertMaterial({map:fabric('#3ea39c','#2f8a84')})
  const panels=[-1,1].map(s=>({s,...deformable(jacket,new T.BoxGeometry(1,8.4,.12,16,120,1),panelMat,2.2)}))
  const collars=[-1,1].map(()=>rounded(jacket,[1.05,.6,.2],.08,0x34958f,[0,4.4,0]))
  rod(jacket,[0,4.3,-.75],[0,5.45,-.75],.035,0x9aa3ad)

  // ---- tapes ----
  const tapeMat=new T.MeshLambertMaterial({map:tapeTex()})
  const tapes=[-1,1].map(s=>({s,...deformable(world,new T.BoxGeometry(.30,8.4,.02,1,240,1),tapeMat,1.4)}))
  tapes.forEach(t=>t.mesh.position.z=ZT)

  // ---- teeth ----
  const tg=toothGeo(), nubGeo=new T.SphereGeometry(.02,12,8)
  const brass=new T.MeshPhongMaterial({color:0xe0ac4c,shininess:45,specular:0x6b5a33})
  const rows=[-1,1].map(()=>Array.from({length:N},()=>{
    const tooth=outline(solid(world,tg,brass,[0,0,ZT],false),2.6)
    const nub=outline(solid(tooth,nubGeo,brass,[.125,0,.04],false),1.8)
    nub.scale.set(1.3,1,.45)
    return tooth
  }))

  // ---- slider: back plate, front plate with pull tab, side lips, and the wedge between the plates ----
  const slider=group(world)
  const steel=new T.MeshPhongMaterial({color:0x8c96a3,shininess:60,specular:0x8899aa})
  const plateGeo=new T.ExtrudeGeometry(trapezoid(.22,.39,SL),{depth:.024,bevelEnabled:true,bevelThickness:.004,bevelSize:.006,bevelSegments:2})
  outline(solid(slider,plateGeo,steel,[0,0,.027],false),1.8)
  const front=group(slider)
  outline(solid(front,plateGeo,steel,[0,0,.149],false),1.8)
  rounded(front,[.12,.36,.025],.01,0x7a8592,[0,.02,.185])
  const lipLen=Math.hypot(.17,2*SL), lipAng=Math.atan2(.17,2*SL)
  for(const s of [-1,1]){
    box(slider,[.02,lipLen,.026],steel,[s*.305,0,.068]).rotation.z=-s*lipAng
    box(front,[.02,lipLen,.026],steel,[s*.305,0,.132]).rotation.z=-s*lipAng
  }
  const pull=group(front,[0,.07,.19])
  for(const x of [-.045,.045])rod(pull,[x,0,0],[x,0,.06],.01,0x7a8592,false)
  rod(pull,[-.05,0,.06],[.05,0,.06],.012,0x7a8592)
  const tab=group(pull,[0,0,.06])
  tab.rotation.x=-.35
  rounded(tab,[.17,.46,.024],.01,0x8c96a3,[0,-.25,0])
  rounded(tab,[.09,.12,.03],.01,0x6b7582,[0,-.4,0])
  const ds=new T.Shape();ds.moveTo(0,-.06);ds.lineTo(.1,SL);ds.lineTo(-.1,SL);ds.closePath()
  const wedgeMat=new T.MeshPhongMaterial({color:0x5f6b78,shininess:40})
  const wedge=solid(slider,new T.ExtrudeGeometry(ds,{depth:.09,bevelEnabled:false}),wedgeMat,[0,0,.055],0x1d1820)
  const lane=(cam,x,y)=>projected(slider,cam,[x,y,.1])

  // ---- the opening act: a person, a seam of stitches, a placket with six buttons ----
  const pg=group(world,[-4.1,-6.6,1.2]); pg.scale.setScalar(4.4)      // metres -> this room: the jacket is 8.4 tall, a person 7.7
  const man=person(pg,{shirt:'#d9473d',pants:'#4a5568',hair:'#5a3a26',skin:'#f1c8a0',look:'open'})
  const stitches=group(world,[0,0,.1])
  for(let k=0;k<30;k++)rod(stitches,[-.34,-3.3+k*.215,0],[.34,-3.18+k*.215,0],.03,0xd6453d)
  const placket=group(world,[0,0,.1])
  box(placket,[.7,7.2,.05],0x37948d,[0,0,0],false)
  const btnT=[0,1,2,3,4,5].map(k=>tButtons+k*0.66)
  const btns=btnT.map((tk,k)=>{
    const b=group(placket,[0,-2.6+k*.8,.06])
    solid(b,new T.CylinderGeometry(.2,.2,.07,22),0xf3e3bf,[0,0,0],0x3b3326).rotation.x=Math.PI/2
    for(const dx of [-.05,.05])for(const dy of [-.05,.05])solid(b,new T.CylinderGeometry(.025,.025,.08,8),0x3b3326,[dx,dy,.01],false).rotation.x=Math.PI/2
    return b
  })

  const sh=plan.shots
  const shot=t=>t<sh.pullback?'A':t<sh.macro?'B':t<sh.reverse?'C':t<sh.back?'D':'E'

  // ---- sound: every effect at a beat, a ratchet tick each time the slider passes a tooth ----
  const sounds=[[tPush-0.1,'pop',.12],[tLock-0.05,'tick',.32],[tBump,'tick',.36],[tSlide+0.25,'tick',.1],[tDrops+0.35,'pop',.3],
    [sh.pullback,'whoosh',.14],[tNinety+0.5,'pop',.2],[sh.macro,'whoosh',.1],[tWedge,'ding',.12],[sh.back,'whoosh',.1],[Math.max(tDir,tTwo+0.45)+0.75,'chime',.18],
    [tSew+0.7,'thud',.14],[tNever,'thud',.12],[tSwap-0.02,'crack',.22],[tMin-0.9,'pop',.12],[tMin,'ding',.1],[tGlue+0.8,'zip',.16],[tWorks+0.3,'ding',.1],
    ...btnT.map(tk=>[tk,'pop',.1])]
  let lastTooth=Math.floor(keys(0,plan.slider)[0]/.08), lastTick=-1
  for(let f=1;f<story.frames;f++){
    const t=f/60, kk=Math.floor(keys(t,plan.slider)[0]/.08)
    if(kk!==lastTooth&&t-lastTick>=.035&&t>=tJob0-0.1){sounds.push([t,'tick',.07]);lastTick=t}
    lastTooth=kk
  }
  return {
    sounds,
    music:'pad',
    pose(t,camera,f){
      S=keys(t,plan.slider)[0]; near=keys(t,plan.near)[0]; pinchW=keys(t,plan.pinch)[0]; shift=keys(t,plan.shift)[0]
      // opening act: stitches until "swap", buttons until the teeth are glued on, the person tugs, fumbles, steps back
      const tug=ramp(t,tSew+0.9,tSew+1.1)*(1-ramp(t,tNever+1.2,tNever+1.4)), wob=Math.sin((t-tSew)*7)
      jacket.rotation.z=.018*tug*wob
      stitches.visible=t<tSwap+0.08
      placket.visible=t>tSwap+0.2&&t<tGlue+0.65
      placket.scale.y=Math.max(.001,1-ramp(t,tGlue+0.1,tGlue+0.6))
      btns.forEach((b,k)=>b.scale.setScalar(Math.max(.001,pop(t,btnT[k])*(1-ramp(t,tGlue,tGlue+0.5)))))
      pg.visible=t<tEdge+0.2||t>tDir+0.45
      const pgx=keys(t,[[0,-3.0],[tSwap-0.2,-3.0],[tSwap+0.7,-1.5],[tGlue-0.3,-1.5],[tGlue+0.9,-4.4],[tDir+0.4,-2.3]])[0]
      pg.position.x=pgx
      pg.scale.setScalar(4.4*(t<tEdge+0.2?1:Math.max(.001,pop(t,tDir+0.4))))
      const bk=Math.min(5,Math.max(0,(t-tButtons)/0.66)), by=-2.6+0.8*bk+0.05*Math.sin(t*15)
      // hands: the wrist is placed so that the fingertips land on the point (a hand is about 0.5 to 0.7 long in this room)
      const shR=[pgx-.23,-.4,1.93], shL=[pgx+.23,-.4,.47]        // the shoulders in the room (the person is turned a little toward the camera)
      const reach=(tip,len,sh)=>{const d=tip.map((v,i)=>v-sh[i]),L=Math.hypot(...d)||1;return tip.map((v,i)=>v-d[i]/L*len)}
      let hL=null, hR=null, hd=[0,0,0], gp={}, pn={}, pm={}
      if(t<tSwap){
        const o=-.4*tug*Math.abs(wob)
        hR=reach([-1.8+o,-1.3,.15],.45,shR); gp={R:.9,L:.3}; pm={R:[0,0,-1]}       // a fist closed on the edge of the jacket, tugging
        hd=[.5*Math.sin(t*6)*ramp(t,tNever+.3,tNever+.5)*(1-ramp(t,tNever+1.6,tNever+1.8)),0,0]
      }else if(t<tMin+0.6){hL=reach([.04,by,.22],.5,shL); pn={L:1}; pm={L:[1,0,0]}; hd=[0,.15,0]}      // the far hand, palm toward the button, thumb toward the camera: thumb and finger pinch a button
      else if(t>tDir+0.45){hR=reach([-.6,-.3+.08*Math.sin(t*3),1.1],.7,shR); gp={R:.1}; pm={R:[0,1,.2]}; hd=[.3,0,0]}   // the arm out, an open palm up, presenting the jacket
      man.set({pelvis:[0,.95,0],yaw:t<tEdge+0.2?-.3:-.55,lean:t>=tSwap&&t<tGlue?.12:.03,head:hd,hands:{L:hL,R:hR},grip:gp,pinch:pn,palm:pm,feet:{L:null,R:null}})
      // the glued-on teeth grow in from the bottom, the tapes unroll, the slider waits until the macro shot
      rows.forEach(row=>row.forEach((tooth,k)=>{const a=ramp(t,tGlue+0.9+k*.025,tGlue+0.9+k*.025+.25);tooth.visible=a>0;tooth.scale.setScalar(Math.max(.001,a))}))
      tapes.forEach(tp=>{tp.mesh.visible=t>=tGlue+0.5;tp.mesh.scale.y=Math.max(.001,ramp(t,tGlue+0.5,tGlue+1.3))})
      slider.visible=t>=t0
      for(const s of [-1,1]){
        rows[s<0?0:1].forEach((tooth,k)=>{
          const y=Y0+k*P+(s>0?.08+shift:0), sp=spreadAt(y), a=Math.atan(slope(y))
          tooth.position.set(s*(B+sp),y,ZT)
          tooth.rotation.z=s<0?a:Math.PI-a
        })
      }
      for(const tp of tapes){
        const p=tp.geo.attributes.position.array
        for(let i=0;i<p.length;i+=3){
          const y=tp.base[i+1]+(tp.s>0?shift:0)
          p[i]=tp.s*(.24+spreadAt(y))+tp.base[i]; p[i+1]=y
        }
        tp.geo.attributes.position.needsUpdate=true
      }
      for(const pn of panels){
        const p=pn.geo.attributes.position.array
        for(let i=0;i<p.length;i+=3){
          const x0=pn.base[i], y=pn.base[i+1], u=pn.s<0?x0+.5:.5-x0
          const inner=B+spreadAt(y)+.26
          p[i]=pn.s*(mix(2.3,.35,u)+(inner-.35)*u*u*u)
        }
        pn.geo.attributes.position.needsUpdate=true
        pn.geo.computeVertexNormals()
      }
      collars.forEach((c,i)=>{const s=i?1:-1;c.position.set(s*(B+spreadAt(4.1)+.62),4.42,.02);c.rotation.z=-s*.35})
      slider.position.set(0,S,0)
      const sc=shot(t)
      const peel=sc==='C'||sc==='D'?ease(t,sh.macro+.15,sh.macro+.85):0
      front.position.set(.6*peel,.12*peel,.32*peel); front.rotation.y=-.6*peel; front.visible=peel<.999
      const glow=ease(t,plan.wedge-.25,plan.wedge+.1)-ease(t,plan.wedge+1.8,plan.wedge+2.6)
      wedgeMat.color.setHex(0x5f6b78); glow<.5 ? wedgeMat.color.lerp(new T.Color(0xe6dcae),glow*2) : wedgeMat.color.setHex(0xe6dcae).lerp(new T.Color(0xffc335),(glow-.5)*2)   // grey -> cream -> yellow: a straight grey/yellow blend passes through mud brown

      let row, fov=36, focus=[0,.6,.1], span=1.2
      if(t<t0){
        row=keys(t,[
          [0,-.8,-.2,25.5,-.9,-.9,0],[tNever,-.5,-.4,20.5,-1.1,-1.3,0],[tNever+0.15,-.5,-.4,20.5,-1.1,-1.3,0],
          [tNever+0.18,-1.5,.4,7.2,-3.0,.55,1.2],[tSwap-0.13,-1.5,.4,7.2,-3.0,.55,1.2],
          [tSwap-0.1,-.6,-.4,15.5,-1.0,-.6,0],[tLate-0.03,-.45,0,14,-.7,0,0],
          [tLate,.9,.6,8.5,-.1,.5,.2],[tLate+1.5,.9,.6,8.5,-.1,.5,.2],[tLate+1.53,.2,.5,12.5,.1,.45,0],[tMin,.2,.5,12.5,.1,.45,0],[tWant,.2,.5,12.5,.1,.45,0],
          [tGlue-0.2,.5,.9,8.5,0,.55,.1],[t0,.6,1.05,1.9,0,.62,.1]])
        focus=[0,-1,0]; span=16
      }else if(sc==='A'||sc==='B'){
        row=keys(t,[
          [t0,.6,1.05,1.9,0,.62,.1],[tLock,.5,.95,1.75,0,.6,.1],
          [tBump-0.03,.5,.95,1.75,0,.6,.1],[tBump,.95,.1,.9,0,.62,.1],[tBump+1.0,.85,.2,.85,0,.62,.1],[tBump+1.03,.47,.92,1.68,0,.6,.1],[tHead-0.4,.45,.9,1.6,0,.6,.1],
          [tHead+0.5,.05,.74,1.0,-.12,.6,.1],[tNeck-0.38,.05,.74,1.0,-.12,.6,.1],[tNeck-0.35,-.4,.5,.95,-.12,.6,.1],[tNeck+0.5,-.4,.5,.95,-.12,.6,.1],[tNeck+0.53,.05,.74,1.0,-.12,.6,.1],
          [tSlide-0.2,.05,.74,1.0,-.12,.6,.1],[tSlide+0.5,0,.62,1.9,0,.6,.1],[tHalf-0.03,0,.62,1.9,0,.6,.1],[tHalf,.45,.25,1.35,0,.6,.1],[tHalf+1.0,.45,.25,1.35,0,.6,.1],[tHalf+1.03,0,.62,1.9,0,.6,.1],[tDrops-0.6,0,.62,1.9,0,.6,.1],
          [tDrops+0.3,.45,.45,1.7,0,.6,.1],[sh.pullback,.45,.45,1.7,0,.6,.1],[sh.pullback+0.7,.9,.3,4.2,0,.5,.05],[sh.wide,1.6,-.3,15.5,0,.4,0],[sh.macro,1.4,-.2,14.5,0,.4,0]])
        fov=mix(36,40,ease(t,sh.pullback,sh.wide))
        if(t>=t0&&t>sh.pullback+0.6){focus=[0,.3,0];span=6}
      }else if(sc==='C'){
        row=[.55,S+.35,2.2,0,S,.1]; focus=[0,S,.1]
      }else if(sc==='D'){
        const k=keys(t,[[sh.reverse,-.45,.3,2.0,.05],[tWedge-0.7,-.45,.3,2.0,.05],[tWedge,-.2,.25,1.25,.1],[tWedge+1.8,-.2,.25,1.25,.1],[sh.back-0.8,-.45,.3,2.0,0]])
        row=[k[0],S+k[1],k[2],0,S+k[3],.1]; focus=[0,S,.1]
      }else{
        row=keys(t,[[sh.back,1.4,-.2,14.5,0,.4,0],[tDir-0.4,1.0,.3,12,0,.8,0],[tDir+0.4,.2,-.4,25,-.7,-.5,0],[end,-.2,-.4,25.5,-.8,-.5,0]]); fov=40; focus=[0,.3,0]; span=t>tDir-0.5?16:6
      }
      camera.fov=fov
      camera.position.set(row[0],row[1],row[2])
      camera.lookAt(row[3],row[4],row[5])
      sun.target.position.set(...focus)
      sun.position.set(focus[0]-5,focus[1]+9,focus[2]+4)
      const sc2=sun.shadow.camera
      if(sc2.right!==span){Object.assign(sc2,{left:-span,right:span,top:span,bottom:-span});sc2.updateProjectionMatrix()}
    },
    overlay(c,t,camera,inset,f){
      const sc=shot(t)
      if(t<t0){
        if(t>=tSew+0.6&&t<tNever+0.12)label(c,'SEWN SHUT',540,330,120,'#ffc335',pop(t,tSew+0.6))
        if(t>=tLate&&t<tLate+1.4)speedIcon(c,1,540,250,ramp(t,tLate,tLate+.15))
        if(t>=tMin-0.9&&t<tGlue-0.3)label(c,'1 MIN EACH',540,300,120,'#ffc335',pop(t,tMin-0.9))
        if(t>=tTeeth&&t<tEdge+0.3)label(c,'METAL TEETH',540,330,100,'#ffc335',pop(t,tTeeth))
      }
      if(t>=tNinety&&t<tNinety+1.4)speedIcon(c,1,880,300,ramp(t,tNinety,tNinety+.15))
      if(t>=tPull-0.05&&t<tPull+0.9)speedIcon(c,-1,540,250,ramp(t,tPull-0.05,tPull+.1))
      if(t>=tHead-0.05&&t<tSlide-0.2){
        const tooth=rows[0][28]
        const [hx,hy]=projected(tooth,camera,[.13,0,.04]), [nx,ny]=projected(tooth,camera,[.045,0,.04])
        const a=pop(t,tHead), b=pop(t,tNeck)
        label(c,'HEAD',hx+60,hy-330,96,'#ffc335',a)
        if(a>.5)arrow(c,[hx+60,hy-270],[hx+8,hy-40],'#ffc335',20)
        if(t>=tNeck){label(c,'NECK',nx-10,ny-250,96,'#ffc335',b);if(b>.5)arrow(c,[nx-5,ny-190],[nx,ny-28],'#ffc335',20)}
      }
      if(t>=tHalf&&t<tDrops-0.4)label(c,'½',540,330,190,'#ffc335',pop(t,tHalf))
      if(t>=tNinety&&t<tJob0)label(c,'×90',540,300,170,'#ffc335',pop(t,tNinety))
      if(sc==='C'&&t>=tTwoIn){
        const k=ramp(t,tTwoIn,tTwoIn+0.3)
        for(const s of [-1,1]){const a=lane(camera,s*.36,.62),b=lane(camera,s*.2,.3);arrow(c,a,[mix(a[0],b[0],k),mix(a[1],b[1],k)],'#57c4ff',26)}
        if(t>=tOneOut){const a=lane(camera,0,-.33),b=lane(camera,0,-.62),k2=ramp(t,tOneOut,tOneOut+0.3);arrow(c,a,[mix(a[0],b[0],k2),mix(a[1],b[1],k2)],'#57c4ff',26)}
      }
      if(sc==='D'){
        if(t>=plan.wedge&&t<plan.wedge+1.5){const [x,y]=projected(wedge,camera,[0,.15,.09]);label(c,'WEDGE',x,y-380,110,'#ffc335',pop(t,plan.wedge))}
        if(t>=tPushes&&t<sh.back){
          const k=ramp(t,tPushes,tPushes+0.3)
          const a=lane(camera,0,-.62),b=lane(camera,0,-.33);arrow(c,a,[mix(a[0],b[0],k),mix(a[1],b[1],k)],'#ff7a59',26)
          for(const s of [-1,1]){const a2=lane(camera,s*.2,.3),b2=lane(camera,s*.36,.62);arrow(c,a2,[mix(a2[0],b2[0],k),mix(a2[1],b2[1],k)],'#ff7a59',26)}
        }
      }
    }
  }
}
