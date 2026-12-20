function buildRoom(T){
 const renderer=new T.WebGLRenderer({antialias:true})
 const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.04,50)
 $('room').append(canvas)
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 resize();addEventListener('resize',resize)
 camera.position.set(0,1.66,3.25)
 const pi=Math.PI,rand=Math.random
 let parent=scene
 function place(o,x,y,z,p=parent){o.position.set(x,y,z);p.add(o);return o}
 function group(x,y,z){return place(new T.Group(),x,y,z)}
 const materials=new Map()
 function mat(c){
  if(c.isMaterial)return c
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}))
  return materials.get(c)
 }
 const cube=new T.BoxGeometry(),sphere=new T.DodecahedronGeometry(1)
 function mesh(geo,c,x,y,z){return place(new T.Mesh(geo,mat(c)),x,y,z)}
 function box(c,x,y,z,w,h,d){const o=mesh(cube,c,x,y,z);o.scale.set(w,h,d);return o}
 // Wrap a subdivided cube around a smaller core with continuous corner normals.
 function rounded(c,x,y,z,w,h,d,r){
  const geo=new T.BoxGeometry(1,1,1,7,7,7)
  const {position,normal}=geo.attributes
  const core=new T.Vector3(w/2-r,h/2-r,d/2-r)
  const n=new T.Vector3(),p=new T.Vector3()
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i)
   n.set(Math.sign(p.x),Math.sign(p.y),Math.sign(p.z))
   p.addScaledVector(n,-1/14).normalize()
   normal.setXYZ(i,p.x,p.y,p.z)
   n.multiply(core).addScaledVector(p,r)
   position.setXYZ(i,n.x,n.y,n.z)
  }
  const material=mat(c).clone()
  material.flatShading=false
  return mesh(geo,material,x,y,z)
 }
 function ball(c,x,y,z,r){const o=mesh(sphere,c,x,y,z);o.scale.setScalar(r);return o}
 function cone(c,x,y,z,a,b,h,n=10){return mesh(new T.CylinderGeometry(a,b,h,n),c,x,y,z)}
 function hoop(c,x,y,z,r,t){return mesh(new T.TorusGeometry(r,t,8,36),c,x,y,z)}
 function light(c,i,x,y,z,d){return place(new T.PointLight(c,i,d,1.6),x,y,z)}
 const lit=color=>new T.MeshBasicMaterial({color})
 const gold=lit(0xffdf85),cream=0xffdea5,red=0xb52332,pine=0x285641,wood=0x844324,dark=0x47241c
 const gradient=document.createElement('canvas');gradient.width=gradient.height=128
 const ctx=gradient.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff55');g.addColorStop(1,'#ffffff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const texture=new T.CanvasTexture(gradient)
 function halo(x,y,z,size,color=0xff992d,opacity=.45){
  const o=place(new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})),x,y,z)
  o.scale.setScalar(size);return o
 }
 // Screen-space markers keep the same small size at every distance.
 const markers=[],projected=new T.Vector3()
 function updateMarkers(){
  for(const m of markers){
   projected.copy(m.anchor).project(camera)
   const hidden=panel.open||state.found.includes(m.id)||(m.id===4&&state.found.length<4)
    ||Math.abs(projected.x)>1||Math.abs(projected.y)>1||Math.abs(projected.z)>1
   m.node.hidden=hidden
   if(hidden)continue
   m.x=(1+projected.x)*innerWidth/2
   m.y=(1-projected.y)*innerHeight/2
   m.node.style.transform='translate3d('+m.x+'px,'+m.y+'px,0)'
   m.node.className='marker'+(hover===m.id&&inReach(m.hit)?' active':'')
  }
 }
 const targets=[]
 function target(id,x,y,z,w,h,d){
  const hit=box(new T.MeshBasicMaterial({visible:false}),x,y,z,w,h,d)
  hit.userData.id=id;targets.push(hit)
  if(markers.some(m=>m.id===id))return
  const node=document.createElement('span')
  node.className='marker';node.hidden=true
  node.textContent=['Stocking','Hot chocolate','Book','Tickets','Mistletoe'][id]
  $('room').append(node)
  markers.push({node,id,hit,anchor:new T.Vector3(x,y+h*.53,z+d*.5)})
 }
 function mug(x,y,z,side){
  cone(cream,x,y,z,.13,.1,.23)
  cone(0x56281e,x,y+.116,z,.119,.119,.01)
  hoop(cream,x+side*.134,y,z,.065,.017)
  for(let j=-1;j<=1;j++)box(0xfff2de,x+j*.05,y+.14,z+(j?-.03:.04),.045,.042,.042).rotation.y=j
 }
 function ticket(x,y,z){
  box(cream,x,y,z,.62,.26,.014)
  for(const sign of [-1,1])box(red,x,y+sign*.106,z+.009,.62,.036,.003)
  box(0x233856,x+.19,y,z+.009,.012,.19,.004)
  for(let j=0;j<8;j++)box(dark,x+.217+j*.01,y,z+.009,.005,.135,.004)
  for(let j=0;j<4;j++)box(red,x-.19,y,z+.01,.115,.008,.003).rotation.z=j*pi/4
 }
 scene.add(new T.HemisphereLight(0xffe7dc,0xffbea5,.86))
 light(0xffc37b,12,-2,3,1,8);light(0x99bbff,6,3.9,2,-2.5,6)
 // A single cached shadow pass for the still furniture.
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const fill=place(new T.DirectionalLight(0xffdeb3,1.15),-2,5,2)
 fill.castShadow=true
 Object.assign(fill.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:18})
 fill.shadow.camera.updateProjectionMatrix()
 fill.shadow.mapSize.set(2048,2048)
 fill.shadow.normalBias=.022
 fill.shadow.autoUpdate=false;fill.shadow.needsUpdate=true
 function timber(color){
  const grain=document.createElement('canvas')
  grain.width=512;grain.height=64
  const c=grain.getContext('2d')
  c.fillStyle='#ffffff';c.fillRect(0,0,512,64)
  for(let n=0;n<95;n++){
   c.fillStyle='rgba(64,24,5,'+rand()*.12+')'
   c.fillRect(rand()*580-68,rand()*64,rand()*140,.4+rand()*1.25)
  }
  const map=new T.CanvasTexture(grain)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return new T.MeshStandardMaterial({color,map,roughness:.86})
 }
 const planks=[0xa15c37,0xa8613d,0x995431].map(timber)
 for(let i=0;i<22;i++)box(planks[i%3],0,-.08,-3.75+i*.5,10,.16,.493)
 for(let i=0;i<14;i++){
  const c=i%2?0x824429:0x904d30,y=.175+i*.35
  box(c,-1.9,y,-4,6.2,.346,.2)
  if(i<3||i>9)box(c,3.1,y,-4,3.8,.346,.2)
  box(c,0,y,7,10,.346,.2)
  for(const s of [-1,1])box(c,s*5,y,1.5,.2,.346,11)
 }
 box(dark,0,4.85,1.5,10,.2,11)
 for(let z=-3.6;z<7;z+=2.5)box(wood,0,4.44,z,10,.32,.33)
 for(let x of [-4.7,-2.9,1.2,4.74])box(wood,x,2.4,-3.77,.22,4.8,.3)
 for(let x of [2.4,3.6])box(dark,x,2.28,-3.88,.065,2.5,.11)
 box(dark,3,2.35,-3.88,3.65,.065,.11)
 scene.background=new T.Color(0x526595)
 box(lit(0x9db6eb),3,.1,-10,20,.3,12)
 for(let j=0;j<16;j++){
  const x=rand()*11-1,z=-5-rand()*6,h=1.7+rand()*2.5
  for(let k=0;k<3;k++){
   cone(lit(0x233959),x,h*(.35+k*.21),z,0,.83-.17*k,h*.49)
   cone(lit(0x8da6de),x,h*(.42+k*.21),z,0,.74-.15*k,h*.42)
  }
 }
 const flakes=new Float32Array(1800)
 for(let i=0;i<flakes.length;i+=3)flakes.set([rand()*9,rand()*6,-4.2-rand()*5],i)
 const snow=new T.BufferGeometry()
 snow.setAttribute('position',new T.BufferAttribute(flakes,3));scene.add(new T.Points(snow,new T.PointsMaterial({size:.046})))
 // Hearth and chimney
 box(dark,-1.25,.86,-3.71,2.9,1.7,.3)
 for(let j=0;j<11;j++){
  const count=j%2?4:5
  if(j<3){
   for(let s of [-1,1])box(0x977762,-1.25+s*1.15,.22+.44*j,-3.39,.61,.43,.87)
  }else for(let i=0;i<count;i++){
   const w=2.9/count
   box([0xb39175,0x947562,0x85695b,0xa07f6e][(i+j)%4],-2.7+w*(i+.5),.22+.44*j,-3.51,w-.012,.427,.88+rand()*.16)
  }
 }
 box(0x9d7760,-1.25,.1,-3.24,3.2,.2,1.65)
 box(wood,-1.25,1.92,-3.25,3.31,.22,1.18)
 const fire=light(0xff8b24,5,-1.25,.74,-2.66,4.6)
 const glow=halo(-1.25,.65,-2.56,2.8,0xff7815,.73)
 for(let j=0;j<3;j++)cone(dark,-1.25,.31+j*.06,-2.94,.11,.11,1.26).rotation.z=pi/2+.15*(j-1)
 const flames=[]
 for(let j=0;j<12;j++){
  const x=rand()-.5
  const flame=ball(lit([0xff8617,0xffbe19,0xffed70][j%3]),-1.25+x,.58,-2.93+.1*(j%3),.16)
  flame.rotation.z=-x*.56;flames.push(flame)
 }
 for(let j=0;j<24;j++){
  let a=j*pi/12
  ball(j%5?pine:red,-1.25+.56*Math.cos(a),3+.56*Math.sin(a),-2.88,.175)
  ball(pine,-2.73+j*.13,2.07,-2.9,.13)
 }
 for(let s of [-1,1]){
  const x=-1.25+s*.89
  box(red,x,1.55,-2.62,.32,.58,.17).rotation.z=-.14
  ball(red,x-.105,1.29,-2.62,.2).scale.set(.28,.17,.13)
  box(cream,x+.041,1.81,-2.61,.43,.16,.21).rotation.z=-.14
  target(0,x,1.53,-2.6,.55,.84,.32)
  ball(red,-1.25+s*.18,3.56,-2.69,.17).scale.x=.26
 }
 // Shelves
 for(let i=0;i<6;i++){
  const y=.15+i*.66
  box(wood,-3.82,y,-3.41,1.8,.08,.78)
  for(let j=0;j<9;j++){
   if(i===2&&j>=3&&j<=5)continue
   const h=.31+rand()*.24
   box([red,cream,pine,dark,0xdd833b][(i+j)%5],-4.53+.17*j,y+h/2+.04,-3.34,.155,h,.39)
  }
 }
 for(let x of [-4.71,-2.94])box(dark,x,1.75,-3.44,.11,3.48,.86)
 // Embedded JPEG also works when the page is opened directly from disk.
 const jacket=new T.TextureLoader().load(bookJacket)
 jacket.colorSpace=T.SRGBColorSpace
 jacket.anisotropy=4
 const print=new T.MeshBasicMaterial({map:jacket})
 box(0x122f46,-3.85,1.79,-3.08,.38,.56,.17)
 mesh(new T.PlaneGeometry(.38,.56),print,-3.85,1.79,-2.991)
 target(2,-3.85,1.78,-3.1,.51,.65,.6)
 // Window seat
 rounded(wood,3.45,.61,-3.29,2.86,.14,1.17,.035)
 for(let x of [2.25,4.65])box(wood,x,.3,-3.26,.13,.6,.97)
 rounded(red,4.28,1.02,-3.49,.73,.7,.33,.16).rotation.z=-.2
 for(let j=0;j<2;j++){
  parent=group(3.42+j*.11,.696+j*.022,-3.05)
  parent.rotation.order='YXZ';parent.rotation.set(-pi/2,.22-j*.5,0)
  ticket(0,0,0);parent=scene
 }
 target(3,3.46,.76,-3.05,.94,.28,.69)
 // Tree
 const tx=1.32,tz=-2.61
 cone(wood,tx,.32,tz,.41,.31,.64)
 for(let j=0;j<5;j++){
  const r=1.02-j*.146,y=1.05+j*.414
  cone(j%2?0x285a3e:0x316449,tx,y,tz,.06,r,1.09,9)
  for(let k=0;k<12;k++){
   const a=k*pi/6+j,b=r*.87
   const x=tx+b*Math.sin(a),z=tz+b*Math.cos(a)
   ball(k%2?red:gold,x,y-.34,z,k%2?.097:.043)
   if(!(k%2))halo(x,y-.34,z,.37)
  }
 }
 for(let j=0;j<5;j++){
  let a=j*2*pi/5
  cone(gold,tx+.12*Math.sin(a),3.37+.12*Math.cos(a),tz,0,.12,.32,5).rotation.z=-a
 }
 halo(tx,3.37,tz,.98);light(0xffa533,2,tx,2,-1.5,4)
 for(let j=0;j<34;j++){
  let x=-4.65+j*.28,y=3.73+.48*(x/4.65)**2
  box(dark,x,y,-2.25,.3,.023,.02).rotation.z=x*.045
  ball(gold,x,y-.06,-2.25,.05);halo(x,y-.06,-2.25,.39)
 }
 // Seating, rug and table
 box(0x8a2432,0,.013,.25,5,.02,3.85)
 for(let s of [-1,1]){
  for(let n=0;n<2;n++){
   box(cream,0,.026,.25+s*(1.78-n*.1),4.73,.006,.035)
   box(cream,s*(2.34-n*.1),.026,.25,.035,.006,3.6)
  }
  for(let j=-6;j<=6;j++)box(cream,j*.32,.027,.25+s*1.47,.135,.008,.135).rotation.y=.785
  parent=group(s*3.42,0,.2);parent.rotation.y=-s*1.18
  const c=s===1?0xb77949:0x536437
  rounded(c,0,.325,0,2,.33,1.37,.09)
  rounded(c,0,1,-.6,2,1.16,.37,.17)
  for(const side of [-1,1])rounded(c,side*.395,.57,.1,.785,.235,1.19,.105)
  for(let x of [-.92,.92])rounded(c,x,.74,0,.26,.59,1.38,.125)
  rounded(red,.28,1,-.18,.69,.67,.32,.156).rotation.set(-.22,.12,.23)
  rounded(cream,-.46,1.54,-.31,.58,.16,.75,.075)
  rounded(cream,-.46,1.16,-.02,.58,.8,.12,.055)
  parent=scene
 }
 box(timber(0x93512d),0,.57,.29,2,.14,1.18)
 for(let s of [-1,1]){
  for(let z of [-.14,.72])box(dark,s*.83,.27,z,.13,.54,.13)
  mug(s*.28,.76,.32,s)
 }
 target(1,0,.81,.3,1.09,.4,.48)
 // Soft contact shadows beneath furnishings
 function shadow(x,y,z,w,h){
  const shade=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,color:0x1d0804,transparent:true,opacity:.68,depthWrite:false}),x,y,z)
  shade.rotation.x=-pi/2
 }
 shadow(0,.035,.29,3.8,2.46)
 for(const s of [-1,1]){
  shadow(s*3.4,.032,.2,3.7,3.7)
  shadow(s*.28,.643,.32,.46,.46)
 }
 shadow(tx,.009,tz,3,2.7)
 shadow(3.47,.009,-3,3.8,2)
 // Entrance
 box(dark,0,1.6,6.81,2.42,3.2,.18)
 for(let j=-3;j<=3;j++)box(wood,j*.3,1.49,6.68,.29,2.96,.15)
 ball(gold,.76,1.35,6.56,.086)
 for(let s of [-1,1]){
  box(dark,s*4.83,2,3.47,.26,4,.29)
  box(wood,s*3,1.03,6.43,2.43,.1,.84)
  for(let j=0;j<6;j++)cone(pine,s*3+(j-3)*.33,1.41,6.43,0,.21,.62+rand()*.64)
  light(0xffbc66,4,s*3,2.5,5.7,5)
  ball(gold,s*3,2.54,6.48,.12);halo(s*3,2.54,6.33,1.1)
 }
 box(dark,0,3.96,5.4,.04,.97,.04)
 for(let j=-3;j<=3;j++){
  ball(pine,j*.109,3.23-Math.abs(j)*.05,5.4,.12).scale.set(.123,.31,.12)
  ball(red,j*.088,3.04,5.26,.075)
 }
 const mark=hoop(gold,0,.04,5.4,.83,.03);mark.rotation.x=pi/2
 const magic=halo(0,3.16,5.19,2.3)
 target(4,0,3.21,5.4,1,.86,.7)
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial)return
  o.receiveShadow=true
  o.castShadow=o.position.y<4.2&&o.position.y>0&&o.position.z>-3.88&&o.position.z<6.85
 })
 const embers=Array.from({length:15},()=>ball(gold,-1.25,.7,-2.85,.014))
 const steam=[]
 for(const side of [-1,1])for(let i=0;i<5;i++)steam.push(halo(side*.28,1,.32,.13,0xfff4e6,.14))
 let yaw=0,pitch=-.12,drag,near=false
 const keys=new Set(),ray=new T.Raycaster()
 let hover
 canvas.onpointerleave=()=>hover=undefined
 // Measure on the floor so a high stocking and a low bench are equally accessible.
 const reach=1.9
 function inReach(hit){
  const p=camera.position,q=hit.position
  const distance=Math.hypot(p.x-q.x,p.z-q.z)
  if(hit.userData.id===4)return state.found.length>=4&&distance<.86
  return distance<=reach
 }
 function pick(e){
  const marker=markers.find(m=>!m.node.hidden&&Math.hypot(e.clientX-m.x,e.clientY-m.y)<17)
  if(marker)return inReach(marker.hit)?marker.id:undefined
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  return ray.intersectObjects(targets,false).find(hit=>inReach(hit.object))?.object.userData.id
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(drag){
   yaw=drag[2]-(e.clientX-drag[0])*.005
   pitch=T.MathUtils.clamp(drag[3]-(e.clientY-drag[1])*.005,-1.38,1.38)
  }
  const id=pick(e)
  canvas.style.cursor=drag?'grabbing':id===undefined?'grab':'pointer'
  hover=drag?undefined:id
 }
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{
  if(!drag)return
  const click=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6;drag=null
  const id=pick(e)
  if(!click||id===undefined)return
  if(id===4&&!state.found.includes(4)){
   if(state.found.length===4&&near)discover(4)
   else show('<p>'+(state.found.length===4?copy.hints[4]:'Save a kiss for after the other four memories.')+'</p>',()=>panel.close(),'Keep exploring')
  }else discover(id)
 }
 addEventListener('keydown',e=>{if(!panel.open)keys.add(e.key.toLowerCase())})
 addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 addEventListener('blur',()=>{keys.clear();drag=null})
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 function clear(x,z){
  return Math.abs(x)<4.55&&z> -2.3&&z<5.99&&!(Math.abs(x)<1.24&&Math.abs(z-.29)<.82)
   &&!(Math.abs(x)>2.23&&Math.abs(z-.2)<1.48)&&Math.hypot(x-tx,z-tz)>1.2&&!(z>5.75&&Math.abs(x)>1.5)
 }
 function walk(dt){
  if(keys.size){hover=undefined;canvas.style.cursor='grab'}
  const right=down('d','arrowright')-down('a','arrowleft'),forward=down('w','arrowup')-down('s','arrowdown')
  const pos=camera.position,speed=dt*2.4
  const x=pos.x+speed*(right*Math.cos(yaw)-forward*Math.sin(yaw))
  const z=pos.z-speed*(forward*Math.cos(yaw)+right*Math.sin(yaw))
  if(clear(x,pos.z))pos.x=x
  if(clear(pos.x,z))pos.z=z
  camera.rotation.set(pitch,yaw,0,'YXZ')
  const inside=Math.hypot(pos.x,pos.z-5.4)<.86
  if(inside&&!near&&state.found.length===4)discover(4)
  near=inside&&state.found.length>=4
 }
 let last=0,preview
 function frame(ms){
  const t=ms/1000,dt=Math.min(.05,t-last);last=t
  if(!panel.open)walk(dt)
  else keys.clear()
  mark.visible=magic.visible=state.found.length===4
  embers.forEach((o,i)=>{
   const u=(t*(.43+i*.012)+i*.367)%1
   o.position.set(-1.25+.42*Math.sin(i*13+u),.59+u*.83,-2.84)
   o.scale.setScalar(.015*Math.sin(pi*u))
  })
  steam.forEach((o,i)=>{
   const u=(t*.55+i*.2)%1
   o.position.y=.9+u*.36
   o.position.x=(i<5?-.28:.28)+.034*Math.sin(t*2+u*7)
   o.material.opacity=.15*Math.sin(pi*u)
  })
  fire.intensity=5+Math.sin(9*t)*.42+rand()*.3
  glow.material.opacity=.72+.06*Math.sin(7*t)
  flames.forEach((o,i)=>o.scale.y=.27+.12*Math.sin(6*t+i)+.08*rand())
  for(let i=1;i<flakes.length;i+=3)flakes[i]=(flakes[i]+6-dt*.57)%6
  snow.attributes.position.needsUpdate=true
  renderer.render(scene,camera)
  updateMarkers()
  if(preview)preview(t)
  requestAnimationFrame(frame)
 }
 // Isolated artifact stage, rendered into the center of each discovery card.
 const stage=new T.WebGLRenderer({alpha:true,antialias:true})
 stage.setSize(320,204);stage.setPixelRatio(Math.min(devicePixelRatio,2))
 const eye=new T.PerspectiveCamera(34,320/204,.01,20)
 eye.position.set(0,.45,3);eye.lookAt(0,0,0)
 function exhibit(id,host){
  host.append(stage.domElement)
  const display=new T.Scene()
  display.add(new T.HemisphereLight(0xfff4ed,0xffbb96,2))
  parent=display
  place(new T.DirectionalLight(0xffffff,2),2,4,3)
  const model=group(0,0,0);parent=model
  let animate=()=>{}
  if(id===0){
   const velvet=0x801329
   box(velvet,0,-.45,0,1.44,.36,1)
   box(0x420f21,0,-.25,0,1.29,.09,.88)
   box(gold,0,-.42,.51,.21,.09,.03)
   const lid=group(0,-.25,-.48);parent=lid
   box(velvet,0,.15,.49,1.44,.32,1)
   box(cream,0,-.014,.49,1.24,.025,.82)
   parent=model
   const band=hoop(new T.MeshStandardMaterial({color:0xffbd46,metalness:.48,roughness:.21}),0,-.062,.11,.245,.039)
   band.rotation.y=.54
   const gem=group(0,.29,.12);parent=gem
   gem.rotation.z=-.28
   for(let s of [-1,1]){
    cone(0xc7efff,0,s*.107,0,0,.109,.215,8).rotation.z=s===1?0:pi
    ball(gold,0,s*.219,0,.021)
   }
   halo(0,.09,.12,.27,0xffffff)
   animate=t=>{lid.rotation.x=-1.75*Math.sin(Math.min(1,t/1.4)*pi/2);gem.rotation.y=t}
  }else if(id===1){
   const cups=[]
   for(let s of [-1,1]){
    parent=model;const cup=group(s*.58,0,0);cups.push(cup)
    parent=cup;cup.scale.setScalar(3.5);mug(0,0,0,s)
   }
   animate=t=>cups.forEach((cup,i)=>{
    const a=Math.sin(Math.min(t,1.6)*pi/1.6)
    cup.position.x=(i?1:-1)*(.68-.205*a);cup.rotation.z=(i?1:-1)*.105*a
   })
  }else if(id===2){
   // Printed jacket, paper block and cloth binding.
   box(cream,0,0,0,.95,1.43,.16)
   for(const side of [-1,1])box(0x132d41,0,0,.094*side,1,1.5,.025)
   box(0x102539,-.49,0,0,.046,1.5,.21)
   mesh(new T.PlaneGeometry(1,1.5),print,0,0,.109)
   animate=t=>{model.rotation.y=.19*Math.sin(t);model.rotation.x=-.12}
  }else if(id===3){
   for(let s of [-1,1]){
    parent=model;const stub=group(0,s*.31,s*.04)
    stub.scale.setScalar(3.26);stub.rotation.z=s*.18;parent=stub;ticket(0,0,0)
   }
   host.insertAdjacentHTML('afterend','<strong>Spider-Man: Brand New Day</strong><br>'+copy.date+' · '+copy.venue)
  }else{
   const black=lit(0x170e14)
   box(black,0,-.1,0,1.85,.48,1.12)
   box(black,0,.28,0,1.92,.24,1.16)
   host.insertAdjacentHTML('beforeend','<span style="position:absolute;font-size:56px">?</span>')
  }
  parent=scene
  const start=performance.now()
  preview=()=>{
   if(!host.isConnected){preview=null;display.traverse(o=>{if(o.geometry&&o.geometry!==cube&&o.geometry!==sphere&&!o.isSprite)o.geometry.dispose()});return}
   const t=(performance.now()-start)/1000
   model.rotation.y=.32*Math.sin(t*1.35)
   model.position.y=.038*Math.sin(t*2)
   animate(t);stage.render(display,eye)
  }
 }
 return {start:()=>requestAnimationFrame(frame),exhibit}
}
