'use strict'
const T=THREE,V=T.Vector3,$=s=>document.getElementById(s),world=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,1800),renderer=new T.WebGLRenderer({antialias:true})
document.body.prepend(renderer.domElement)
onresize=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,$('quality').selectedIndex===0?1:$('quality').selectedIndex===1?1.5:2));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};onresize()
const sun=new T.DirectionalLight(0xffddb0,2.4),ambient=new T.HemisphereLight(0xfffaff,0x9c919a,1.65)
sun.position.set(-80,100,50);world.add(sun,ambient)
let seed=83
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const mat=c=>new T.MeshStandardMaterial({color:c}),cube=new T.BoxGeometry()
function mesh(parent,g,m,x=0,y=0,z=0){let a=new T.Mesh(g,m.isMaterial?m:mat(m));parent.add(a);a.position.set(x,y,z);return a}
function box(p,c,x,y,z,w,h,d){let a=mesh(p,cube,c,x,y,z);a.scale.set(w,h,d);return a}
const paths=[
[[0,5,0],[0,7,320],[130,13,465],[350,18,430],[440,12,270],[330,8,90],[490,10,-160],[415,19,-400],[220,15,-440],[42,6,-280]],
[[0,12,0],[8,15,310],[127,35,467],[300,48,490],[415,53,355],[315,38,220],[444,28,120],[640,17,35],[680,12,-207],[557,10,-420],[312,9,-455],[163,16,-295],[18,13,-213]],
[[0,33,0],[45,44,310],[256,63,490],[485,51,457],[585,38,292],[465,16,210],[304,15,310],[190,25,193],[343,39,36],[563,48,-100],[528,52,-302],[355,39,-496],[135,18,-413],[190,11,-218],[34,20,-148]]
]
const routes=[],routeNames=['Neon District','Azure Coast','Ember Canyon']
// Extra circuits have their own centerlines, grades, trackside assets and surfaces.
paths.push(
 [[0,38,0],[0,57,265],[106,83,451],[293,98,503],[391,103,370],[245,92,247],[422,74,164],[672,57,240],[800,42,88],[642,30,-122],[715,24,-367],[562,32,-536],[315,50,-511],[190,69,-338],[380,65,-220],[254,49,-105],[59,34,-196]],
 [[0,12,0],[0,12,425],[32,12,491],[285,12,496],[371,12,449],[375,14,230],[451,19,157],[724,25,132],[790,21,40],[792,13,-368],[720,12,-463],[498,12,-456],[440,12,-394],[429,12,-198],[357,12,-138],[275,12,-215],[259,12,-461],[167,12,-564],[39,12,-518],[0,12,-397]],
 [[0,10,0],[4,11,586],[111,14,753],[364,20,840],[719,17,781],[873,10,570],[861,9,256],[700,15,20],[656,18,-258],[749,12,-587],[632,11,-765],[377,14,-827],[157,15,-735],[46,12,-520]]
)
routeNames.push('Glacier Pass','Meridian Port','Windward Valley')
function district(){
 const port=track===4,alpine=track===3
 const border=alpine?0xdfe8f3:port?0x474c52:0x758e43
 const samples=Array.from({length:280},(_,i)=>point(L*i/280))
 const lots=[],rails=[],hills=[],groves=[],platforms=[]
 const free=(p,r)=>!samples.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<r+36)
 const instances=(geometry,data,flat=false)=>{
  if(!data.length)return
  const m=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({flatShading:flat,roughness:.88}),data.length),o=new T.Object3D()
  data.forEach(([p,w,h,d,color,a=0],i)=>{o.position.copy(p);o.rotation.y=a;o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(color))})
  terrain.add(m)
 }

 box(terrain,port?0x186780:border,340,-2,0,4200,2,4400)
 for(let i=0;i<105;i++){
  let a=i*2.4,r=1240+rand()*380,h=alpine?350+rand()*560:95+rand()*220
  let p=new V(355+r*Math.sin(a),-28,r*Math.cos(a))
  if(!port)hills.push([p,290,h,330,alpine?(i%3?0xa7b5c3:0xe7eef9):0x617945,a])
 }
 const n=Math.round(L/18)
 for(let i=0;i<n;i++){
  const s=i*L/n,a=Math.atan2(dir(s).x,dir(s).z)
  for(let f of [-1,1]){
   rails.push([at(s,(edgeWidth(s,f)+.18)*f,1),.16,alpine?3.4:2.2,.18,alpine?0xea3825:0x364554,a])
   rails.push([at(s,(edgeWidth(s,f)+.18)*f,alpine?2.56:1.96),.19,.21,.2,0xffdb65,a])
   if(port){
    if(f>0||i%11<5){
     for(let row=0;row<3;row++){
      const x=f*(27+row*3.2),height=1+Math.floor(rand()*4)
      for(let j=0;j<height;j++){
       const hue=[0x974239,0x165b73,0xe2b65b,0x234768,0x85988d][Math.floor(rand()*5)]
       lots.push([at(s,x,1.32+2.75*j),3,2.7,14,hue,a])
       for(let z of [-6.9,6.9])rails.push([at(s,x,2.43+2.75*j).addScaledVector(dir(s),z),2.88,.18,.1,0xb5c0c7,a])
      }
     }
    }
    if(i%13===0&&f<0){
     const root=new T.Group();terrain.add(root);root.position.copy(at(s,-32,-10));root.rotation.y=a
     for(let k of [-1,1]){
      box(root,0xe6992d,0,24,7*k,2,52,2)
      box(root,0xffb235,-8,49,7*k,54,2,2)
      box(root,0x383d43,-26,37,7*k,.13,24,.13)
     }
     box(root,0xda651c,-26,24,0,3,3,15);box(root,0x203947,0,45,0,6,5,17)
    }
   }else if(alpine){
    for(let k=0;k<6;k++){
     const x=f*(28+rand()*66),p=at(s+k*2,x,-Math.abs(x)*.19),h=7+rand()*23
     if(!free(p,2))continue
     groves.push([p,h*.21,h,h*.21,0x213f39,i],[p.clone().add(new V(0,h*.16,0)),h*.172,h*.86,h*.172,0xf6fcff,i])
    }
    if(i%3===0){
     let p=at(s,f*(75+rand()*158),-32)
     if(free(p,55))hills.push([p,50,110+rand()*156,55,rand()<.53?0xb4c3cd:0x647684,i])
    }
   }else{
    const x=f*(50+rand()*145),p=at(s,x,-9)
    if(free(p,23)){
     platforms.push([p,40,12,40,[0x919749,0xc8a95c,0x989744,0x6a853a][i%4],a])
     if(i%3===0)groves.push([p.clone().add(new V(0,6,0)),5,18,5,0x35542d,i])
    }
    if(i%10===0&&free(p,42)){
     const rotor=new T.Group();rotor.position.set(p.x,77,p.z);rotor.rotation.order='YXZ';rotor.rotation.y=.41
     terrain.add(rotor);(terrain.userData.rotors??=[]).push(rotor)
     mesh(terrain,new T.CylinderGeometry(1,2.1,80,10),0xe3e7ed,p.x,37,p.z)
     mesh(rotor,new T.SphereGeometry(2.3,12,8),0xf2f2ef,0,0,2)
     for(let j=0;j<3;j++){
      let blade=new T.Group();rotor.add(blade);blade.rotation.z=j*2.0944
      mesh(blade,new T.CylinderGeometry(.14,1.65,33,5),0xf7f3ed,0,17,3).scale.z=.31
      box(blade,0xe15d2f,0,32,3,.48,1.36,.3)
     }
    }
   }
  }
 }
 instances(cube,lots);instances(cube,platforms);instances(cube,rails)
 instances(new T.ConeGeometry(1,1,9),groves,true)
 instances(new T.IcosahedronGeometry(1,1),hills,true)
}

let routeScale=1,routeKey=-1,net=null,race=null
let curve,L,terrain,road,arch,track=-1,course,ramps,cells
const sign=document.createElement('canvas');sign.width=1024;sign.height=112
let ctx=sign.getContext('2d');ctx.fillStyle='#111826';ctx.fillRect(0,0,1024,112);ctx.font='italic 900 84px Arial';ctx.textAlign='center';ctx.fillStyle='#fff3ce';ctx.fillText('APEX   /   VELOCITY',512,86)
const unlit=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
function texture(w,h,fn){
let el=document.createElement('canvas');el.width=w;el.height=h;fn(el.getContext('2d'),w,h)
let m=new T.CanvasTexture(el);m.colorSpace=T.SRGBColorSpace;return m}
function loadTrack(index){
 routeScale=[1,1.5,2][tab===1?0:$('lengthSelect').selectedIndex]||1
 const key=index+6*(routeScale===1?0:routeScale===1.5?1:2)
 if(key===routeKey)return
 routeKey=key
 if(terrain)terrain.visible=false
 track=index
 if(routes[key]){
  ;({curve,L,terrain,road,course,ramps,cells}=routes[key]);terrain.visible=true;updateMap();return
 }
 seed=83+index*1743
 terrain=new T.Group();world.add(terrain)
 curve=new T.CatmullRomCurve3(paths[index].map(a=>new V(...a).multiplyScalar(routeScale)),true)
 curve.arcLengthDivisions=3200;L=curve.getLength()
 buildTerrain();dressCircuit()
 routes[key]={terrain,curve,L,road,course,ramps,cells}
 updateMap()
}

const wrap=s=>((s%L)+L)%L,point=s=>curve.getPointAt(wrap(s)/L),dir=s=>curve.getTangentAt(wrap(s)/L),side=t=>new V(t.z,0,-t.x).normalize(),at=(s,x=0,y=0)=>point(s).addScaledVector(side(dir(s)),x).add(new V(0,y,0))
// The same cross section drives the ground mesh, tire sampling and outer rail.
const terrainTypes=['CONCRETE','GRAVEL','SAND','SNOW','CONCRETE','GRASS']
function edgeWidth(s,f){
 const u=wrap(s)
 let width=[24,25,28,24,24,35][track]
 const narrow=(start,end)=>{
  const delta=Math.max(0,start-u,u-end)
  width=Math.min(width,9.94+.26*delta)
 }
 if(track===0)for(const start of [110,1050,1810])narrow(start-5,start+205)
 if(track===1)for(const start of [85,1310,2150])narrow(start-4,start+116)
 // Keep inner edges away from the center of a hairpin.
 const table=terrain.userData.widths
 if(table){
  let p=u/L*table.length,i=Math.floor(p)
  width=Math.min(width,T.MathUtils.lerp(table[i][f>0?1:0],table[(i+1)%table.length][f>0?1:0],p-i))
 }
 return width
}
function groundDrop(x){return -Math.max(0,Math.abs(x)-7.82)*.018}
function surfaceAt(s,x,y=0){return at(s,x,y+groundDrop(x))}
function runoffs(){
 const n=1200*routeScale
 const widths=terrain.userData.widths=Array.from({length:n},(_,i)=>{
  let k=bend(i*L/n-5)
  return [-1,1].map(f=>Math.min(40,.68/Math.max(.001,k*f)))
 })
 for(let j=0;j<2;j++){
  for(let sign of [-1,1])for(let i=0;i<n;i++){
   let index=sign===1?i:n-1-i
   for(let f of [0,1])widths[index][f]=Math.min(widths[index][f],widths[(index-sign+n)%n][f]+L/n*.27)
  }
 }
 const base=[0x303948,0x9e8f79,0xc78c52,0xe3ecf8,0x657179,0x728949][track]
 for(let f of [-1,1]){
  const pos=[],colors=[],idx=[],rail=[],trim=[],railIndex=[]
  for(let i=0;i<=n;i++){
   let s=i*L/n,w=edgeWidth(s,f),right=side(dir(s)).multiplyScalar(f),p=point(s)
   for(let j=0;j<=8;j++){
    const x=7.82+(w-7.82)*j/8
    const v=p.clone().addScaledVector(right,x);v.y+=groundDrop(x)
    pos.push(v.x,v.y,v.z)
    colors.push(...new T.Color(base).multiplyScalar(.77+rand()*.32).toArray())
    let a=i*9+j
    if(i&&j)idx.push(a-10,a-1,a,a-10,a,a-9)
   }
   for(let h of [0,1.02])rail.push(...surfaceAt(s,w*f,h).toArray())
   for(let h of [.82,.96])trim.push(...surfaceAt(s,(w-.04)*f,h).toArray())
   if(i){let a=i*2;railIndex.push(a-2,a,a+1,a-2,a+1,a-1)}
  }
  function build(arr,indices,material,col){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(arr,3))
   if(col)geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
   geo.setIndex(indices);geo.computeVertexNormals()
   mesh(terrain,geo,material)
  }
  build(pos,idx,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1}),colors)
  build(rail,railIndex,matBoth(track?0x51565c:0x18273a))
  build(trim,railIndex,unlit(track?0xffcf68:f>0?0x10e6fe:0xff286d))
 }
}
function matBoth(color){return new T.MeshStandardMaterial({color,side:T.DoubleSide})}

function ribbon(a,b,h,k,colors,n=1200*routeScale,skip=1){
let pos=[],col=[],idx=[]
for(let i=0;i<n;i+=skip){
let s=i*L/n,e=(i+1)*L/n,j=pos.length/3,c=new T.Color(colors[i%colors.length]).multiplyScalar(.96+.06*rand())
for(let v of [at(s,a,h),at(e,a,h),at(s,b,k),at(e,b,k)]){pos.push(...v.toArray());col.push(...c.toArray())}
idx.push(j,j+1,j+2,j+2,j+1,j+3)}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
return mesh(terrain,g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78}))
}
// A second camera below the local road plane captures lights, cars and towers.
const mirror=new T.PerspectiveCamera(),pool=new T.WebGLRenderTarget(640,384),proj=new T.Matrix4()
// A local depth pass keeps shadows sharp near the player on the outdoor courses.
const sunDepth=new T.WebGLRenderTarget(1024,1024,{depthTexture:new T.DepthTexture(1024,1024)})
const occluder=new T.MeshDepthMaterial({side:T.DoubleSide}),lightView=new T.OrthographicCamera(-65,65,65,-65,1,340),lightMatrix=new T.Matrix4()
function sunPass(){
 const u=road.material.uniforms
 u.shadeAmount.value=0
 if(!track||wet||!$('quality').selectedIndex)return
 const focus=point(me.s+34)
 lightView.position.copy(focus).addScaledVector(sun.position.clone().normalize(),180)
 lightView.lookAt(focus);lightView.updateMatrixWorld()
 lightMatrix.multiplyMatrices(lightView.projectionMatrix,lightView.matrixWorldInverse)
 const bg=world.background,env=world.environment
 world.background=null;world.environment=null;world.overrideMaterial=occluder
 const hidden=[]
 world.traverseVisible(o=>{if(o.isSprite||o.isLine||o===rubber||o===road||o.material?.transparent){hidden.push(o);o.visible=false}})
 renderer.setRenderTarget(sunDepth);renderer.render(world,lightView)
 for(let o of hidden)o.visible=true
 world.overrideMaterial=null;world.background=bg;world.environment=env
 u.shadeAmount.value=.58
}

function nature(){
const coast=track===1
const land=coast?0x586d58:0x9b5235,rock=coast?0x938675:0xc77345
const seafloor=box(terrain,coast?0x247b92:0xb06945,240,-5,0,4200,8,4200)
if(coast){
 const waterMat=new T.ShaderMaterial({uniforms:{clock:{value:0}},vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;uniform float clock;void main(){
 float w=sin(p.x*.25+p.z*2.+sin(p.x*.7+clock)+clock)*sin(p.x*.34+p.z*1.85+clock);
 float d=length(cameraPosition-p);
 vec3 ocean=mix(vec3(.012,.25,.32),vec3(.37,.65,.83),smoothstep(100.,1100.,d));
 gl_FragColor=vec4(ocean+.55*pow(max(0.,w),12.),1.);
 #include <colorspace_fragment>
 }`})
 seafloor.material=waterMat;terrain.userData.water=waterMat
}
function scatter(geo,entries,flat=false){
 if(!entries.length)return
 let m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:flat,roughness:.95}),entries.length),o=new T.Object3D()
 entries.forEach(([p,x,y,z,c,r=0],i)=>{o.position.copy(p);o.rotation.set(0,r,0);o.scale.set(x,y,z);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c))});terrain.add(m)}
let rocks=[],trunks=[],trees=[],distant=[],poles=[],wires=[]
const samples=Array.from({length:260},(_,i)=>point(i*L/260))
for(let i=0;i<155;i++){
 let a=i*2.4,r=900+rand()*660,h=100+rand()*470
 distant.push([new V(310+r*Math.sin(a),-80,r*Math.cos(a)),160+rand()*170,h,260,rand()<.5?land:rock,a])
}

for(let i=0;i<660*routeScale;i++){
 let s=rand()*L,f=rand()<.5?-1:1,r=6+rand()*26,h=coast?6+rand()*28:14+rand()*80
 if(coast&&f<0&&s<L*.78)continue
 if(!coast&&f<0&&Math.sin(s/133)<.23)continue
 let p=at(s,f*(16+r+rand()*32),-5)
 if(samples.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<r+29))continue
 rocks.push([p,r,h,r,rand()<.45?rock:coast?0x637460:0x9e4932,rand()*5])
 if(!coast)rocks.push([p.clone().add(new V(0,h*.34,0)),r*1.035,h*.095,r*1.035,0xd48a58,i])
}
scatter(new T.IcosahedronGeometry(1,1),distant,true)
scatter(coast?new T.DodecahedronGeometry(1,1):new T.CylinderGeometry(.7,1,2,8,2),rocks,true)
for(let i=0;i<320*routeScale;i++){
 let s=rand()*L,f=rand()<.78?1:-1,h=coast?4+rand()*11:2+rand()*4,x=f*(edgeWidth(s,f)+3.8+rand()*3.2)
 if(Math.sin(s*.018)>.7)continue
 trunks.push([at(s,x,h*.4-1),.32,h+3,.32,0x554439])
 for(let j=0;j<3;j++)trees.push([at(s,x,h*(.54+.17*j)),h*(.21-.038*j),h*.54,h*(.21-.038*j),coast?[0x16402f,0x255339,0x43653e][j]:0x645528,i])
}
scatter(cube,trunks);scatter(new T.ConeGeometry(1,1,10),trees)
for(let i=0;i<200;i++){
 let s=L*i/200,ang=Math.atan2(dir(s).x,dir(s).z)
 for(let f of [-1,1])poles.push([at(s,f*(edgeWidth(s,f)+.11),.5),.19,1.35,.19,0x383d42,ang])
 if(!coast&&i%2===0){
  poles.push([at(s,30,5),.32,11,.32,0x452a21,ang],[at(s,30,9.7),4,.25,.3,0x412a21,ang])
  for(let j of [-1,1])for(let k=0;k<6;k++)wires.push(at(s+k*L/600,30+j*1.6,9.9-Math.sin(k*Math.PI/6)*1.25),at(s+(k+1)*L/600,30+j*1.6,9.9-Math.sin((k+1)*Math.PI/6)*1.25))
 }
}
scatter(cube,poles)
if(wires.length)terrain.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(wires),new T.LineBasicMaterial({color:0x292125})))
if(coast)for(let s of [85,1310,2150]){
 for(let i=0;i<2;i++){
  let gate=new T.Group();terrain.add(gate);gate.position.copy(point(s+i*112));gate.lookAt(point(s+i*112+1))
  for(let f of [-1,1]){
   box(gate,0xe8e3d2,11*f,9,0,1.55,49,2)
   for(let j=1;j<8;j++)for(let sign of [1,-1]){
    let start=at(s+i*112,11*f,32-j*.9),end=at(s+i*112+j*sign*7,10*f,.4)
    let line=mesh(terrain,new T.CylinderGeometry(.076,.076,start.distanceTo(end),6),0xd4cfc4)
    line.position.lerpVectors(start,end,.5);line.quaternion.setFromUnitVectors(new V(0,1,0),end.sub(start).normalize())
   }
  }
  box(gate,0xf2eddb,0,25,0,22,1.5,2)
 }
}
}
function markers(){
const arrows=[-1,1].map(f=>new T.MeshBasicMaterial({map:texture(256,128,c=>{
 c.fillStyle='#151a23';c.fillRect(0,0,256,128)
 c.fillStyle='#ffbe30';for(let i=0;i<3;i++){
 let x=40+i*84;c.beginPath();for(let [u,v] of [[-40,8],[0,8],[40,64],[0,120],[-40,120],[0,64]])c.lineTo(x+u*f,v);c.fill()}
})}))
for(let s=12;s<L;s+=20){
 let k=bend(s)
 if(Math.abs(k)<.007)continue
 let f=Math.sign(k),g=new T.Group();terrain.add(g);g.position.copy(at(s,-f*edgeWidth(s,-f),1.96));g.lookAt(at(s-12,0,1.96))
 mesh(g,new T.PlaneGeometry(4,1.72),arrows[f>0?0:1])
}
}

// Roadside marker lights, split gantries, distance boards and spectators.
function dressCircuit(){
 const accent=[0x18cfff,0x39f8d1,0xffac32,0x62c7ff,0xff6541,0xc6ff36][track]
 const rows=[],lights=[]
 const add=(list,s,x,y,w,h,d,color)=>list.push([s,x,y,w,h,d,color])
 const count=Math.floor(L/15)
 for(let j=0;j<count;j++){
  const s=j*L/count,k=bend(s),f=k>0?-1:1
  for(const edge of [-1,1]){
   const x=edge*(edgeWidth(s,edge)-.16)
   add(lights,s,x,.94,.16,.1,1.3,j%4?accent:0xffffff)
   if(j%7===0){
    add(rows,s,x,2.3,.13,4.6,.14,0x334558)
    add(lights,s,x,4.5,.19,.64,.17,accent)
   }
  }
  if(j%2===0&&Math.abs(k)>.004){
   const x=f*(edgeWidth(s,f)-.18)
   add(rows,s,x,1.8,2.4,1.26,.16,0x071220)
   for(let z=0;z<5;z++)for(let t of [-1,1])add(lights,s,x-f*(.3-z*.17),1.8+t*z*.1,.25,.19,.22,accent)
  }
 }
 for(let i=0;i<6;i++){
  const s=(i+.54)*L/6
  if(ramps.some(r=>Math.abs(s-r.s)<110))continue
  const g=new T.Group();terrain.add(g);g.position.copy(point(s));g.lookAt(point(s+2))
  const half=Math.max(edgeWidth(s,-1),edgeWidth(s,1))+1
  for(const f of [-1,1])box(g,0x26364a,f*half,5,0,.55,10,.65)
  box(g,0x213046,0,10,0,half*2,.65,.7);box(g,unlit(accent),0,9.62,0,half*2,.09,.75)
  const map=texture(768,112,c=>{
   c.fillStyle='#0c1420';c.fillRect(0,0,768,112);c.font='italic 900 53px Arial';c.textAlign='center'
   c.fillStyle='#ffffff';c.fillText(routeNames[track].toUpperCase()+'   /   '+(s/1000).toFixed(1)+' KM',384,76)
  })
  mesh(g,new T.PlaneGeometry(14,2),new T.MeshBasicMaterial({map}),0,10,0).rotation.y=Math.PI
 }
 for(const f of [-1,1])for(let i=0;i<30;i++){
  const s=10+i*1.5,x=edgeWidth(s,f)+1.6
  for(let tier=0;tier<4;tier++){
   const y=tier*.77
   add(rows,s,f*(x+tier*1.3),y+.6,1.38,1.25,1.6,0x263346)
   if(rand()<.88){
    add(rows,s,f*(x+tier*1.3),y+1.66,.46,.86,.48,[0xf38332,accent,0xf9faff,0x313953,0xc73e63][Math.floor(rand()*5)])
    add(rows,s,f*(x+tier*1.3),y+2.23,.29,.32,.29,0xd5a178)
   }
  }
 }
 for(const list of [rows,lights]){
  const inst=new T.InstancedMesh(cube,list===lights?unlit(0xffffff):mat(0xffffff),list.length),o=new T.Object3D()
  list.forEach(([s,x,y,w,h,d,color],i)=>{
   o.position.copy(at(s,x,y));o.rotation.y=Math.atan2(dir(s).x,dir(s).z);o.scale.set(w,h,d);o.updateMatrix()
   inst.setMatrixAt(i,o.matrix);inst.setColorAt(i,new T.Color(color))
  })
  terrain.add(inst)
 }
}

function buildTerrain(){
road=ribbon(-7.82,7.82,0,0,[0x131728])
road.material=new T.ShaderMaterial({uniforms:{shadeAmount:{value:0},depthMap:{value:sunDepth.depthTexture},lightMatrix:{value:lightMatrix},reflectedScene:{value:pool.texture},projector:{value:proj},water:{value:.56},day:{value:track?1:0},stopLamp:{value:0},driver:{value:new V()},heading:{value:new V()},mist:{value:new T.Color()}},vertexShader:`
uniform mat4 projector;
varying vec4 screenPoint;
varying vec3 p;
void main(){p=position;screenPoint=projector*vec4(p,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
`,fragmentShader:`
varying vec4 screenPoint;
varying vec3 p;
uniform sampler2D reflectedScene,depthMap;
uniform float shadeAmount;
uniform mat4 lightMatrix;
uniform float water,day,stopLamp;
uniform vec3 driver,heading;
uniform vec3 mist;
float hash(vec2 a){return fract(52.982*fract(dot(a,vec2(.06711,.00584))));}
void main(){
vec2 uv=screenPoint.xy/screenPoint.w*.5+.5;
float grain=hash(floor(p.xz*54.));
float ripple=hash(floor(p.xz*12.));
float d=distance(p,cameraPosition);
uv.y+=(grain-.5)*.026+(ripple-.5)*.023;
uv.x+=(grain-.5)*.006;
vec3 r=texture2D(reflectedScene,uv).rgb*.5+texture2D(reflectedScene,uv+vec2(0,.016)).rgb*.25+texture2D(reflectedScene,uv-vec2(0,.016)).rgb*.25;
vec3 off=p-driver;
vec2 local=vec2(dot(off,vec3(heading.z,0.,-heading.x)),dot(off,heading));
float patchNoise=sin(p.x*.81+sin(p.z*1.3))*sin(p.z*.65+cos(p.x*.74));
float wetness=clamp(water+patchNoise*.12,0.,1.);
float tex=.76+grain*.31+ripple*.19+patchNoise*.055;
vec3 c=mix(vec3(.012,.014,.022),vec3(.093,.092,.089),day)*tex+r*wetness*(.44+.56*ripple);
float beam=exp(-pow(abs(abs(local.x)-.81)/(1.25+.1*abs(local.y)),2.))*smoothstep(1.,3.,local.y)*(1.-smoothstep(4.,32.,local.y));
c+=vec3(.16,.21,.26)*beam*(1.-day*.87)*tex;
float rear=exp(-abs(abs(local.x)-.7)*2.9)*smoothstep(1.2,2.6,-local.y)*(1.-smoothstep(2.7,6.2,-local.y));
c+=vec3(.54,.01,.019)*rear*(.16+stopLamp)*tex;

if(shadeAmount>0.){
 vec3 uvz=(lightMatrix*vec4(p,1.)).xyz*.5+.5;
 float fade=1.-smoothstep(.38,.5,max(abs(uvz.x-.5),abs(uvz.y-.5)));
 float lit=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  float depth=texture2D(depthMap,uvz.xy+vec2(float(i),float(j))*.000977).x;
  lit+=step(uvz.z-.00074,depth)/9.;
 }
 c*=1.-(1.-lit)*shadeAmount*fade;
}
gl_FragColor=vec4(mix(c,mist,smoothstep(30.,210.,d)),1.);
#include <colorspace_fragment>
}`})
// Three 4.6 m lanes with interruptions every twelve metres.
for(let f of [-1,1]){
 let x=f*2.3
 ribbon(x-.065,x+.065,.022,.022,[0xffffff],Math.round(L/12)*3,3).material=unlit(0xe7ebde)
 ribbon(7.08*f,7.72*f,.028,.028,[0xf5f0e5,0xbf4033],Math.floor(L/2.7))
}
for(let f of [-1,1]){
ribbon(f*6.88,f*6.97,.024,.024,[0xdefaff])
}
runoffs()
if(track>=3)district();else if(track) nature();else {
const windows=texture(256,1024,c=>{
c.fillStyle='#070f23';c.fillRect(0,0,256,1024)
for(let y=0;y<1024;y+=12)for(let x=0;x<256;x+=10){
c.fillStyle=rand()<.69?'#101f39':rand()<.13?'#ffd6ac':rand()<.5?'#5488ac':'#c2edff'
c.fillRect(x,y,8,rand()*6+2)}
for(let x=0;x<256;x+=64){c.fillStyle='#060b19';c.fillRect(x,0,4,1024)}
})
function blocks(list,material){
let m=new T.InstancedMesh(cube,material,list.length),o=new T.Object3D()
list.forEach(([p,w,h,d,c,r],i)=>{o.position.copy(p);o.scale.set(w,h,d);o.rotation.y=r||0;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c))});terrain.add(m)}
const arches=[],towers=[],lights=[],steel=[]
for(let i=0;i<360*routeScale;i++){
let s=rand()*L,f=i%2?1:-1,x=f*(34+rand()*145),h=27+rand()**2*228,w=13+rand()*21,a=rand()*3,c=[0x19dfff,0x568aff,0xf83495,0xc3ebff][i%4]
let p=at(s,x,h/2-15)
if(Array.from({length:150},(_,k)=>point(k*L/150)).some(q=>Math.hypot(q.x-p.x,q.z-p.z)<w*.74+26))continue
towers.push([p,w,h,w,rand()<.5?0x799dce:0xeeeeff,a])
lights.push([at(s,x,h-15),w+.2,.45,w+.2,c,a])
if(i%3===0){lights.push([at(s,x,h-5),.3,21,.3,c]);for(let f of [-1,1])lights.push([p.clone().add(new V(f*w*.5,0,w*.5).applyAxisAngle(new V(0,1,0),a)),.4,h,.4,c])}
}
for(let i=0;i<200;i++){
let s=L*i/200,f=i%2?1:-1,a=Math.atan2(dir(s).x,dir(s).z)
steel.push([at(s,(edgeWidth(s,f)+.2)*f,4),.2,8,.2,0x334766,a])
lights.push([at(s,(edgeWidth(s,f)-1.3)*f,8),3.3,.14,.32,i%4<2?0x77eeff:0xff539b,a],[at(s,(edgeWidth(s,f)+.04)*f,4),.08,7,.1,0x5585dd,a])
}
blocks(towers,new T.MeshBasicMaterial({map:windows}));blocks(steel,mat(0xffffff))
// Segmented luminous arches follow the actual track curvature.
for(let start of [110,1050,1810]){
for(let j=0;j<34;j++){
let s=start+j*6,origin=point(s),u=side(dir(s)),forward=dir(s)
for(let k=0;k<24;k++){
let a=(k+.5)*Math.PI/24,axis=u.clone().multiplyScalar(-Math.sin(a)).add(new V(0,Math.cos(a),0))
let o=origin.clone().addScaledVector(u,10.6*Math.cos(a)).add(new V(0,10.6*Math.sin(a),0))
let rot=new T.Matrix4().makeBasis(axis,new V().crossVectors(forward,axis).normalize(),forward)
let m=new T.Matrix4().makeRotationFromEuler(new T.Euler().setFromRotationMatrix(rot))
arches.push([o,m,(j+k)%11<2?0xff285e:j%4?0x00cfff:0xb3ffff])
}}}
blocks(lights,unlit(0xffffff))
for(let backing of [true,false]){
let inst=new T.InstancedMesh(cube,unlit(0xffffff),arches.length)
arches.forEach(([o,m,c],i)=>{let p=o.clone();if(backing)p.addScaledVector(new V().setFromMatrixColumn(m,1),-.36)
inst.setMatrixAt(i,m.clone().scale(backing?new V(1.58,.34,6.6):new V(1.34,.12,.24)).setPosition(p));inst.setColorAt(i,new T.Color(backing?0x09162d:c))});terrain.add(inst)}
}
markers()
arch=new T.Group();terrain.add(arch);arch.position.copy(point(0));arch.lookAt(point(-1))
for(let x of [-23,23])box(arch,0x222831,x,3,0,.6,6,.7)
box(arch,new T.MeshBasicMaterial({map:new T.CanvasTexture(sign)}),0,6,0,17,1.86,.8);box(arch,0x262b36,0,6,.57,47,.58,.34)
for(let i=0;i<28;i++)for(let j=0;j<2;j++)box(arch,(i+j)%2?0xffffff:0x101010,i*.5-6.75,.035,j*.5,.5,.02,.5)
ramps=[];cells=[];course=new T.Group()
terrain.add(course)
function trackObject(s,x){
let g=new T.Group();g.position.copy(at(s,x,.04));g.lookAt(at(s+1,x,.04));course.add(g);return g}
const rampFace=texture(768,128,c=>{c.fillStyle='#11182b';c.fillRect(0,0,768,128);c.font='italic 900 82px Arial';c.textAlign='center';c.fillStyle='#ccff37';c.fillText('▲  JUMP  ▲',384,96)})
const jumpSign=new T.MeshBasicMaterial({map:rampFace})
const hot=unlit(0xff235e),lime=unlit(0xd6ff34),ice=unlit(0x39eeff),dark=mat(0x111629)
const jumps=[[215,0],[550,-4],[905,4],[1280,0],[1590,-4],[2070,4],[2330,0]]
if(routeScale>1)jumps.push([380,4],[1100,-4],[1830,0])
if(routeScale===2)jumps.push([722,0],[1430,4],[2200,-4])
for(let [s,x] of jumps.sort((a,b)=>a[0]-b[0])){
s*=L/2454;let g=trackObject(s-8,x),deck=new T.Group();g.add(deck);deck.rotation.x=-Math.atan(2/16);deck.position.y=1
box(deck,dark,0,-.115,0,5.4,.23,16.12)
for(let f of [-1,1]){
box(deck,hot,f*2.56,.025,0,.25,.09,16.1)
for(let j=0;j<5;j++)box(deck,lime,f*1.05,.039,-6+j*3,2.53,.06,.5).rotation.y=f*.5}
const banner=mesh(g,new T.PlaneGeometry(5.5,.92),jumpSign,0,5.9,7)
banner.rotation.y=Math.PI
ramps.push({s,x,g})}
for(let n=0;n<4*routeScale;n++){
 let s=(n+.55)*L/(4*routeScale),x=4.6*[-1,0,1,0][n]
 if(ramps.some(r=>Math.abs(r.s-s)<48))s+=64
 const group=trackObject(s,x)
 for(let f of [-1,1]){
  box(group,ice,f*1.65,.055,0,.078,.03,13)
  for(let j=-2;j<=2;j++)box(group,j===0?unlit(0xf5ffff):ice,f*.7,.058,j*2.5,1.69,.045,.27).rotation.y=f*.48
 }
 cells.push({g:group,strip:true,s,x,lap:-1})
}
for(let i=0;i<28*routeScale;i++){
let s=(62+i*85)*L/(2454*routeScale),x=4.6*[-1,1,0,1,-1,0][i%6]
if(ramps.some(r=>Math.abs(s-r.s)<32))continue
let g=trackObject(s,x),core=new T.Group();g.add(core)
mesh(core,new T.OctahedronGeometry(.59),ice).scale.set(.72,1.36,.72)
mesh(core,new T.TorusGeometry(.92,.044,6,28),ice)
box(g,ice,0,.03,0,1.6,.04,.23)
cells.push({g,core,s,x,lap:-1})}

}
const studio=texture(1024,512,c=>{
let g=c.createLinearGradient(0,0,0,512)
for(let [x,col] of [[0,'#0b1731'],[.3,'#598fcf'],[.46,'#e3faff'],[.5,'#070914'],[1,'#101629']])g.addColorStop(x,col)
c.fillStyle=g;c.fillRect(0,0,1024,512)
for(let i=0;i<90;i++){c.fillStyle=['#ffffff','#00ccff','#ff327f','#091434'][i%4];c.fillRect(rand()*1024,80+rand()*170,2+rand()*12,rand()*120)}
c.fillStyle='white';c.fillRect(100,94,750,25)})
studio.mapping=T.EquirectangularReflectionMapping;world.environment=studio
const naturalLight=texture(1024,512,c=>{
 let g=c.createLinearGradient(0,0,0,512)
 for(let [offset,col] of [[0,'#4582c3'],[.39,'#e9f7ff'],[.46,'#fff7da'],[.49,'#31383a'],[1,'#5a5652']])g.addColorStop(offset,col)
 c.fillStyle=g;c.fillRect(0,0,1024,512)
 for(let k=0;k<88;k++){
  c.fillStyle=k%3?'#475548':'#887465'
  let x=rand()*1024,y=rand()*42;c.fillRect(x,250-y,rand()*18,15+y)}
})
naturalLight.mapping=T.EquirectangularReflectionMapping
// Independent turntable scene with a planar floor reflection.
const showroom=new T.Scene(),stage=new T.Group(),floorProjection=new T.Matrix4()
showroom.add(stage)
const backdrop=texture(16,512,(c,w,h)=>{
let grad=c.createLinearGradient(0,0,0,h)
for(let [y,col] of [[0,'#0d1520'],[.24,'#374354'],[.42,'#a5afb7'],[.55,'#f8e8cb'],[1,'#2a323a']])grad.addColorStop(y,col)
c.fillStyle=grad;c.fillRect(0,0,w,h)})
showroom.background=backdrop
showroom.environment=texture(1024,512,c=>{
const g=c.createLinearGradient(0,0,0,512)
for(let [p,v] of [[0,'#9ba6ac'],[.16,'#262934'],[.38,'#454e64'],[.47,'#edf0fb'],[.51,'#252731'],[1,'#11151b']])g.addColorStop(p,v)
c.fillStyle=g;c.fillRect(0,0,1024,512)
for(let i=0;i<5;i++){c.fillStyle=i===3?'#ffe9c5':'white';c.fillRect(i*201,98,119,64);c.fillRect(i*201,169,120,4);c.fillRect(i*201,190,9,65)}
})
showroom.environment.mapping=T.EquirectangularReflectionMapping
showroom.add(new T.HemisphereLight(0xfffaf2,0x666676,1.34))
for(let [x,y,z,hue,v] of [[6,6,3,0xffeddb,2.3],[-3,2,-5,0xaed6ff,3.2],[-4,4,4,0xffffff,.97]]){
 let light=new T.DirectionalLight(hue,v);light.position.set(x,y,z);showroom.add(light)
}
const showroomFloor=mesh(showroom,new T.PlaneGeometry(150,150),new T.ShaderMaterial({
uniforms:{ref:{value:pool.texture},P:{value:floorProjection}},
vertexShader:`varying vec4 r;varying vec3 p;uniform mat4 P;
void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;r=P*q;gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:`varying vec4 r;varying vec3 p;uniform sampler2D ref;
void main(){
vec2 uv=r.xy/r.w*.5+.5;
float d=length(p.xz);
float grain=fract(sin(dot(floor(p.xz*90.),vec2(12.99,78.23)))*4375.54);
vec3 col=texture2D(ref,uv+vec2(0.,.012*(grain-.5))).rgb;
float occlusion=smoothstep(.5,1.6,length(p.xz*vec2(.9,.46)));
vec3 base=mix(vec3(.025,.034,.046),vec3(.24,.26,.29),smoothstep(0.,8.,d));
base=mix(base,vec3(.84,.75,.6),smoothstep(6.,28.,d));
vec3 c=mix(base,col,.27*(1.-smoothstep(4.,11.,d)))*(.18+.82*occlusion);
float edge=1.-smoothstep(.008,.017,abs(d-3.29));
c+=edge*vec3(.36,.34,.27);
gl_FragColor=vec4(c*(.98+.04*grain),1.);
#include <colorspace_fragment>
}`}))
showroomFloor.rotation.x=-Math.PI/2
let orbit=.79,drag=null,orbitTime=0
function renderStudio(){
mirror.copy(camera);mirror.position.y*=-1;mirror.up.set(0,-1,0)
mirror.lookAt(0,-.64,0);mirror.updateMatrixWorld()
floorProjection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
showroomFloor.visible=false;renderer.setRenderTarget(pool);renderer.render(showroom,mirror)
showroomFloor.visible=true;renderer.setRenderTarget(buffer);renderer.render(showroom,camera)
renderer.setRenderTarget(null);renderer.render(post,flat)
}

const shade=texture(128,128,c=>{let grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#000');grad.addColorStop(.72,'#000e');grad.addColorStop(1,'#0000');c.fillStyle=grad;c.fillRect(0,0,128,128)})
const glint=texture(128,128,c=>{
let grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#fff');grad.addColorStop(.15,'#ffffff91');grad.addColorStop(.5,'#ffffff25');grad.addColorStop(1,'#fff0');c.fillStyle=grad;c.fillRect(0,0,128,128)})
const cars=Array.from({length:6},()=>{const g=new T.Group();world.add(g);return {g,s:0,x:0,v:0}}),me=cars[0]
let rainGeo=new T.BufferGeometry(),drops=[]
for(let i=0;i<1200;i++){let x=rand()*48-24,y=rand()*24,z=rand()*48-24;drops.push(x,y,z,x+.05,y+.55,z)}
rainGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.34}));world.add(rain)
let state='menu',keys={},view=0,time=0,slide=0,wet=false,kind=0,maxV,acc,mode,rank=6,muted=false,audio,gain,tone,save={money:0,levels:[0,0,0],best:{}}
try{save=JSON.parse(localStorage.apexV1)||save}catch{}
function persist(){if(net?.user){net.save();return}try{localStorage.apexV1=JSON.stringify(save)}catch{}}
const eventNames=['Grid race','Time attack','Free ride','Stunt run','Sprint','Checkpoint']
const rounds=[
 [0,4,0,'First light'],[1,1,0,'Salt air'],[2,3,2,'Red dust'],[0,5,1,'Cloudburst'],[1,4,1,'Undertow'],[2,0,0,'Canyon crown'],[3,1,0,'Snow line'],[4,5,1,'Freight run'],[5,0,2,'Final stretch']
]
const eventButtons=document.querySelectorAll('[data-event]')
let recommended=99,approach=99,draft=0,flight=1.34
function planBend(grip,braking,car=me){
 const cap=simulation?9.6:43
 const distance=simulation?360:290
 const decel=braking*(simulation?.72:.92)
 const profile=terrain.userData.bends??=Float32Array.from({length:Math.ceil(L/3)},(_,j)=>Math.abs(bend(j*3-4)))
 let safe=150,turn=150
 for(let d=0;d<distance;d+=6){
  let k=profile[Math.floor(wrap(car.s+d)/3)]
  if(k<.00045)continue
  const entry=Math.sqrt(cap*grip/k)
  let v=Math.sqrt(entry*entry+2*decel*Math.max(0,d-car.v*.33))
  if(v<safe){safe=v;turn=entry}
 }
 if(car===me){approach=safe;recommended=turn}
 return safe
}
let flatTrack=false,simulation=false,tab=0,round=0,limit=45,remaining=0,gate=1
const paintwork=lineup.map((v,i)=>/^#[0-9a-f]{6}$/i.test(save.paint?.[i])?save.paint[i]:null)
const coats=lineup.map((v,i)=>[0,1,2].includes(save.coats?.[i])?save.coats[i]:0)
function updatePaint(){
 let hex=paintwork[kind]
 $('paint').value=hex||lineup[kind][8]
 $('hex').value=$('paint').value.toUpperCase()
 $('finish').selectedIndex=coats[kind]
 for(let b of document.querySelectorAll('[data-color]'))b.className=(b.dataset.color===(hex||''))?'selected':''
 paintCar(hex)
}
function savePaint(hex){
 paintwork[kind]=hex?hex.toLowerCase():null
 save.paint=paintwork;save.coats=coats;save.lastCar=kind
 updatePaint();persist()
}
function chooseTab(n){
 tab=n
 if(n===1){let [course,event,sky]=rounds[round];$('track').selectedIndex=course;$('mode').selectedIndex=event;$('weather').selectedIndex=sky}
 refresh()
}
function changeCar(d){
 if(state!=='menu')return
 $('car').selectedIndex=(kind+d+lineup.length)%lineup.length
 refresh()
}
// Component levels are independent for each car. The old engine levels carry forward.
function ensureParts(){
 save.parts??={}
 for(const key of ['tires','brakes','nitro'])save.parts[key]=lineup.map((_,i)=>save.parts[key]?.[i]||0)
}
const components=['levels','tires','brakes','nitro']
function currentPart(){
 const i=$('part').selectedIndex,part=components[i],row=i?save.parts[part]:save.levels
 const level=row[kind],cost=[300,210,190,260][i]*(level+1)
 return {i,row,level,cost}
}
function tunePanel(){
 const {i,level,cost}=currentPart()
 $('upgrade').textContent=level===3?'Fully upgraded':('Stage '+(level+1)+' / 3   ·   '+cost+' CR')
 $('upgrade').disabled=level===3||save.money<cost||state!=='menu'
 $('benefit').textContent=['+7.2 km/h top speed and +1 acceleration','+5% cornering grip','+7% braking force','+12% boost duration'][i]+' per stage'
}
function buyPart(){
 const {row,level,cost}=currentPart()
 if(state!=='menu'||level>=3||save.money<cost)return
 save.money-=cost;row[kind]++;persist();refresh()
}
// Base pulse, high-rev multiplier, overtone ratio, exhaust waveform, filter and starter sweep.
const voices=[
 [48,5.7,2.98,'triangle',690,1.86],[56,5.2,2.1,'sawtooth',455,1.55],
 [51,6.1,3.82,'triangle',850,1.95],[29,4.4,1.49,'square',235,1.72],
 [62,5.8,2.53,'sawtooth',525,2.07],[59,6.6,3.05,'triangle',1070,2.14],
 [41,4.9,2.43,'sawtooth',394,1.78],[133,4.1,2.01,'sine',1420,1.44],
 [40,5.4,1.72,'square',330,1.56],[32,4.1,2.05,'triangle',288,1.34],
 [44,4.8,1.83,'square',405,1.7],[53,5.9,2.66,'triangle',650,2.18],
 [182,3.8,1.52,'sine',1740,1.66],[57,6.3,2.29,'sawtooth',640,2.05],
 [52,6.4,3.48,'triangle',905,1.82],[49,5.9,2.48,'sawtooth',566,1.79],
 [64,5.65,2.97,'triangle',875,1.91],[27,4.8,1.31,'square',212,1.61],
 [95,6.8,2.5,'sawtooth',1470,2.35],[47,5.3,1.94,'sawtooth',505,1.71]
]
function wakeAudio(){
 if(!audio&&window.AudioContext){
  audio=new AudioContext();gain=audio.createGain();gain.gain.value=0
  tone=audio.createOscillator();tone.connect(gain);gain.connect(audio.destination);tone.start();initSound()
 }
 audio?.resume()
}
function ignition(){
 if(!audio||muted)return
 const [base,high,harm,wave,cut,kick]=voices[kind],t=audio.currentTime
 sub.type=wave;tone.type=wave==='sine'?'sine':'triangle'
 const filter=audio.createBiquadFilter(),level=audio.createGain()
 filter.frequency.value=cut*1.25;filter.connect(level);level.connect(audio.destination)
 level.gain.setValueAtTime(.0001,t);level.gain.exponentialRampToValueAtTime(.069,t+.085)
 level.gain.exponentialRampToValueAtTime(.042,t+.62);level.gain.exponentialRampToValueAtTime(.0001,t+1.43)
 for(const ratio of [1,harm]){
  const o=audio.createOscillator();o.type=ratio===1?wave:'triangle';o.connect(filter)
  const f=base*ratio;o.frequency.setValueAtTime(f*.54,t)
  o.frequency.exponentialRampToValueAtTime(f*kick,t+.15)
  o.frequency.exponentialRampToValueAtTime(f*high*.62,t+.37+kind*.007)
  o.frequency.exponentialRampToValueAtTime(f,t+1.25)
  o.start(t);o.stop(t+1.45)
 }
}

function boot(){
 ensureParts()
 save.levels=lineup.map((_,i)=>save.levels?.[i]||0)
 save.champ=save.champ||0;round=Math.min(8,save.champ)
 $('car').innerHTML=lineup.map(v=>'<option>'+v[0]+'</option>').join('')
 $('car').selectedIndex=Number.isInteger(save.lastCar)&&lineup[save.lastCar]?save.lastCar:0
 $('prev').onclick=()=>changeCar(-1);$('next').onclick=()=>changeCar(1)
 for(let b of document.querySelectorAll('[data-tab]'))b.onclick=()=>chooseTab(+b.dataset.tab)
 for(let b of eventButtons)b.onclick=()=>{$('mode').selectedIndex=+b.dataset.event;refresh()}
 for(let b of document.querySelectorAll('[data-r]'))b.onclick=()=>{round=+b.dataset.r;chooseTab(1)}
 for(let b of document.querySelectorAll('[data-color]'))b.onclick=()=>{if(state==='menu'){savePaint(b.dataset.color)}}
 for(let id of ['car','track','weather','mode','lengthSelect'])$(id).onchange=refresh
 save.preferences??={}
 if(!save.preferences.manualBoostUpdate){
   delete save.preferences.cornerHelp;save.preferences.flatRoad=false
   save.preferences.manualBoostUpdate=true;persist()
 }
 for(const id of ['handling','manual','assist','flatRoad','difficulty']){
  const control=$(id),key=id==='handling'||id==='difficulty'?'selectedIndex':'checked'
  if(save.preferences[id]!=null)control[key]=save.preferences[id]
  control.onchange=()=>{save.preferences[id]=control[key];persist();refresh()}
 }
 $('paint').oninput=()=>savePaint($('paint').value)
 $('finish').onchange=()=>{coats[kind]=$('finish').selectedIndex;savePaint(paintwork[kind])}
 $('hex').onchange=()=>{let value=$('hex').value.trim().replace('#','');if(/^[a-f0-9]{6}$/i.test(value))savePaint('#'+value);else updatePaint()}
 $('hex').onkeydown=e=>{if(e.code==='Enter')$('hex').blur();e.stopPropagation()}
 $('gear').onclick=()=>$('options').hidden=false
 $('close').onclick=()=>$('options').hidden=true
 $('quality').onchange=()=>{onresize();buffer.samples=$('quality').selectedIndex===2?4:0;buffer.dispose()}
 $('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'Audio off':'Audio on'}
 $('part').onchange=tunePanel;$('upgrade').onclick=buyPart
 $('previewAudio').onclick=()=>{wakeAudio();ignition()}
 let spin=$('inspect')
 spin.onpointerdown=e=>{spin.setPointerCapture(e.pointerId);drag=e.clientX}
 spin.onpointermove=e=>{if(drag!==null){orbit-=(e.clientX-drag)*.009;drag=e.clientX;orbitTime=performance.now()}}
 spin.onlostpointercapture=spin.onpointerup=()=>drag=null
}
// Cinematic time uses wall-clock seconds. Physics and race timers use scaled seconds.
let crashLeft=0,crashCooldown=0,crashSide=1,slow=1,finishShot=null
// Choose at any distance, including the countdown. This setting belongs to
// the player and survives missed ramps, pauses and restarts until page reload.
let queuedFlip='auto',autoSide=-1,flipSide=0,flipStart=0,flipFrom=0,landingPulse=0
const flipName=d=>d<0?'LEFT FLIP':d>0?'RIGHT FLIP':'STRAIGHT'
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const playerButtons=[['flipL',-1],['flipR',1],['flipAuto','auto'],['flipOff',0]]
function selectedSide(){return queuedFlip==='auto'?autoSide:queuedFlip}
// A steering input overrides just this jump. The buttons set a persistent preference.
// Positive roll tips the roof to screen right, opposite the road steering sign.
function canRoll(){
 return air>0&&(air>=flight*.55||(!flipSide&&Math.abs(roll)<.01&&air>=.52))
}
function setAirRoll(direction){
 if(state!=='run'||!canRoll()||direction===flipSide)return
 flipFrom=roll;flipStart=flight-air;flipSide=direction
 if(direction)chime(225,650)
}
function askFlip(direction){
 if(state!=='run'||flatTrack)return
 queuedFlip=direction
 setAirRoll(selectedSide())
 jumpHUD()
}
for(const [id,value] of playerButtons){
 const button=$(id)
 button.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();askFlip(value)}
 // Also accept keyboard activation, synthesized clicks and assistive technology.
 button.onclick=()=>{if(queuedFlip!==value)askFlip(value)}
}
// Spin around the vertical axis without rotating the velocity vector or the camera.
// +X is left in the road frame, so positive yaw is a left turn.
let stuntSpin=null,spinAngle=0,launchYaw=0
let tapAt=-Infinity,spaceDown=-Infinity,spaceHeld=0,spaceConsumed=false
function resetPress(){
 tapAt=spaceDown=-Infinity;spaceHeld=0;spaceConsumed=false
}
function spacePress(){
 const now=performance.now()
 spaceHeld=0;spaceDown=now;spaceConsumed=false
 if(time>=0&&now-tapAt<=330&&!air){
  spaceConsumed=true;tapAt=-Infinity
  startGroundSpin((keys.ArrowRight||keys.KeyD||pad.turn<-.25)?-1:1)
 }
}
function spaceRelease(){
 tapAt=!spaceConsumed&&spaceHeld<.115&&performance.now()-spaceDown<150?performance.now():-Infinity
 spaceHeld=0;spaceConsumed=false;spaceDown=-Infinity
}
function startGroundSpin(side){
 if(state!=='run'||time<0||air||stuntSpin||reverse)return
 stuntSpin={side,age:0,duration:.91}
 spinAngle=0
 chime(225,650)
}
function stuntButton(side){
 if(air)setAirRoll(-side)
 else startGroundSpin(side)
}
function airKey(code){
 if(!air)return
 if(code==='ArrowLeft'||code==='KeyA')setAirRoll(-1)
 if(code==='ArrowRight'||code==='KeyD')setAirRoll(1)
}
function advanceSpin(dt){
 if(!stuntSpin)return
 const spin=stuntSpin
 spin.age+=dt
 const p=clamp(spin.age/spin.duration,0,1)
 spinAngle=spin.side*Math.PI*2*(.35*p+.65*ease(p))
 if(p>=1){
  award('Drift 360°',350)
  spinAngle=0;stuntSpin=null
 }
}
function spinningContact(dx,dz,A,B,angle){
 // Separating axes of the spinning chassis and the other car in the road frame.
 const c=Math.cos(angle),s=Math.sin(angle),u=Math.abs(c),v=Math.abs(s)
 const w=A[7]*.5,l=A[6]*.5,b=B[7]*.5,h=B[6]*.5
 return Math.abs(dx)<=b+w*u+l*v&&Math.abs(dz)<=h+l*u+w*v&&
  Math.abs(dx*c-dz*s)<=w+b*u+h*v&&Math.abs(dx*s+dz*c)<=l+b*v+h*u
}
function wreckRival(a){
 a.wreck={s:a.s,x:a.x,side:Math.sign(a.x-me.x)||stuntSpin?.side||flipSide||1,at:time,height:a.lift}
 a.v=a.lat=a.brake=a.air=a.roll=a.thrust=0;a.boost=false;a.boostEnd=-1
 a.damage=100
 sparkBurst(a,24);source.y+=lift
 impact=Math.max(impact,.45)
 award('Knockdown',500);chime(156,34)
}
function returnRival(a){
 const hit=a.wreck
 if(time+1e-7<hit.at+3)return
 restoreCar(a)
 a.s=hit.s;a.x=hit.x;a.lane=a.x;a.v=a.lat=a.lift=a.tilt=a.air=a.roll=0
 a.charge=.55;a.readyAt=time+1.2;a.landingUntil=-1;a.nextRamp=null
 a.wreck=null;a.protectedUntil=time+1
}
function crashPose(a){
 const w=a.wreck,p=clamp((time-w.at)/.92,0,1)
 // Only the visible body tumbles. The recorded track position stays fixed.
 a.g.position.y+=w.height*(1-p)+2.65*4*p*(1-p)
 a.g.translateX(w.side*p*1.9);a.g.translateZ(4*p)
 a.g.rotateY(w.side*4.1*p);a.g.translateY(.68);a.g.rotateZ(-w.side*7.5*p);a.g.rotateX(-2.4*p);a.g.translateY(-.68)
 a.g.scale.setScalar(1-ease((p-.72)/.28))
}
function wreckHUD(){
 const down=cars.slice(1).filter(a=>a.wreck)
 const panel=$('knockdown')
 panel.hidden=!down.length
 if(!down.length)return
 const car=down.reduce((a,b)=>a.wreck.at>b.wreck.at?a:b)
 const seconds=Math.max(0,car.wreck.at+3-time)
 $('downName').textContent=down.length===1?lineup[car.modelId][0]:down.length+' rivals'
 $('downTime').textContent='Returns in '+seconds.toFixed(1)+' s'
 $('downMeter').style.transform='scaleX('+seconds/3+')'
}

function startCrash(speed,other){
 if(crashCooldown>0||state!=='run'||speed<10)return
 crashSide=other?Math.sign(other.x-me.x)||1:Math.sign(me.x)||1
 crashLeft=1.04;crashCooldown=3.5
 if(!audio||muted)return
 let thump=audio.createOscillator(),level=audio.createGain(),now=audio.currentTime
 thump.frequency.setValueAtTime(108,now);thump.frequency.exponentialRampToValueAtTime(29,now+.26)
 level.gain.setValueAtTime(.23,now);level.gain.exponentialRampToValueAtTime(.001,now+.38)
 thump.connect(level);level.connect(audio.destination);thump.start();thump.stop(now+.39)
}
function cinematicRate(dt){
 if(state!=='run')return 1
 crashCooldown=Math.max(0,crashCooldown-dt)
 crashLeft=Math.max(0,crashLeft-dt)
 if(!crashLeft)return 1
 const elapsed=1.04-crashLeft
 return .24+.76*ease((elapsed-.44)/.6)
}
const paper=new T.InstancedMesh(cube,new T.MeshBasicMaterial({side:T.DoubleSide}),580)
paper.frustumCulled=false;paper.visible=false;world.add(paper)
const ribbons=Array.from({length:paper.count},(_,i)=>{
 paper.setColorAt(i,new T.Color([0xffe7a4,0xff7b23,0xffffff,0x22dafc,0xffcd43][i%5]))
 return {f:i%2?1:-1,s:5+rand()*42,delay:rand()*1.05,v:3+rand()*6,vy:5+rand()*8,spin:rand()*12+4}
})
const prop=new T.Object3D()
function fanfare(){
 if(!audio||muted)return
 const now=audio.currentTime
 for(let [i,f] of [261.63,329.63,392,523.25,659.26,783.99,1046.5].entries()){
  const t=now+i*.108,o=audio.createOscillator(),g=audio.createGain()
  o.type='triangle';o.frequency.value=f
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.075,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+1.32)
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.33)
 }
}
function startVictory(reward){
 state='celebrate';keys={};stuntSpin=null;spinAngle=0;crashLeft=0;slow=1;paper.visible=true
 finishShot={t:0,s:me.s,x:me.x,v:me.v,yaw,angle:roll,height:lift}
 boost=jumpPower=burst=false;thrust=0
 $('hud').hidden=true;$('menu').hidden=true
 $('finishTag').textContent=routeNames[track]+'   /   '+eventNames[mode]
 $('winner').textContent=mode===0||mode===4?'1st place':'Victory'
 $('finishData').textContent=clock(time)+'   •   '+score.toLocaleString()+' PTS   •   +'+reward.toLocaleString()+' CR'
 $('victory').hidden=false;advanceVictory(0);fanfare()
}
function endVictory(){
 if(state!=='celebrate')return
 paper.visible=false;finishShot=null;$('victory').hidden=true
 showMenu('menu');$('results').hidden=false
}
$('skipFinish').onclick=endVictory
function advanceVictory(dt){
 const a=finishShot
 a.t+=dt
 if(a.t>=4.6){endVictory();return}
 const t=a.t,k=1-Math.exp(-t*1.03),length=clamp(a.v*.62,18,48)
 me.s=a.s+k*length;me.x=a.x*(1-ease(t/2.3));me.v=length*1.03*(1-k)
 yaw=a.yaw*(1-ease(t/.76));tilt=lean=pitch=slide=pedal=0
 lift=a.height*(1-ease(t/.76));roll=a.angle+(Math.round(a.angle/(2*Math.PI))*2*Math.PI-a.angle)*ease(t/.76)
 me.twist*=Math.exp(-dt*5)
 const decay=1-ease((t-3.65)/.85)
 for(let i=0;i<ribbons.length;i++){
  const r=ribbons[i],u=(t-r.delay)*.76,y=.4+u*r.vy-4.905*u*u
  if(u<0||y<.06)prop.scale.setScalar(0)
  else{
   prop.position.copy(at(a.s+r.s+u*1.7,r.f*(7.5-r.v*u)+.44*Math.sin(u*5+i),y))
   prop.rotation.set(u*r.spin,i+u*6,u*3+i)
   prop.scale.set(.076,.19,.005).multiplyScalar(decay)
  }
  prop.updateMatrix();paper.setMatrixAt(i,prop.matrix)
 }
 paper.instanceMatrix.needsUpdate=true
}
function finishCamera(){
 const t=finishShot.t
 const angle=Math.PI-2.48*ease(t/3.35)
 const radius=Math.min(9,Math.max(6.05,6.8/camera.aspect))+1.52*(1-ease(t/3.9))
 const travel=dir(me.s),axis=side(travel)
 const pivot=surfaceAt(me.s,me.x,.66+lift)
 camera.position.copy(pivot).addScaledVector(travel,Math.cos(angle)*radius).addScaledVector(axis,Math.sin(angle)*radius)
 camera.position.y+=.46+1.54*(1-ease(t/2))
 camera.lookAt(pivot.clone().add(new V(0,.33,0)))
}

let score=0,air=0,roll=0,lift=0,tilt=0,streak=0,notice='',until=0,burst=false
function award(name,n){chime(360,600+n);score+=n;notice=name+'  +'+n;until=time+1.22}
function resetArcade(){
score=air=roll=lift=tilt=streak=until=0;notice='';burst=false
cells.forEach(c=>{c.lap=-1;c.g.visible=true})
cars.forEach(a=>a.spin=0)}
function tricks(dt,old,drift){
let lap=Math.floor(me.s/L),s=wrap(me.s)
for(let c of cells){
if(c.lap<lap&&old<lap*L+c.s&&s>=c.s&&Math.abs(c.x-me.x)<1.8&&lift<2){
c.lap=lap;charge=Math.min(1,charge+(c.strip?.55:.26));award(c.strip?'Nitro refill':'Nitro cell',c.strip?150:100)
 // Pickups only refill the tank.
 }
c.g.visible=c.lap<lap}
if(air>0){
air=Math.max(0,air-dt)
let t=1-air/flight
lift=jumpHeight(t,flight);tilt=-.17+.35*t;
// Finish a little before touchdown so the tires settle on their contact patches.
const progress=(flight-air-flipStart)/(flight-flipStart)
roll=flipFrom+(flipSide*2*Math.PI-flipFrom)*ease(progress/.94)
if(!air){
 landingUntil=time+1.4
 award(flipSide?'360° '+flipName(flipSide):'Clean landing',flipSide?600:300)
 if(flipSide)autoSide=-flipSide
 charge=Math.min(1,charge+.32);landingPulse=1
 launchYaw=flipSide=flipStart=flipFrom=roll=lift=tilt=0
}
}else{
lift=tilt=0
if(!flatTrack)for(let r of ramps){
let d=r.s-s
if(Math.abs(me.x-r.x)<2.7&&d>=0&&d<16){lift=2-d/8;tilt=-.125}
if(old<lap*L+r.s&&s>=r.s){
 // Test the wheel path where it crossed the lip, even between physics steps.
 const crossedX=me.x-slide*dt*clamp((me.s-lap*L-r.s)/Math.max(.0001,me.s-old),0,1)
 const aligned=Math.abs(crossedX-r.x)<2.7
 if(aligned&&longitudinal>16){
  flight=flightTime(me.v);air=flight;lift=2;tilt=-.17
  // If a road drift crosses the lip, settle its remaining angle without snapping.
  launchYaw=angleWrap(spinAngle);stuntSpin=null;spinAngle=0
  flipStart=flipFrom=roll=0;flipSide=selectedSide()
  if(keys.ArrowLeft||keys.KeyA)airKey('ArrowLeft')
  else if(keys.ArrowRight||keys.KeyD)airKey('ArrowRight')
  else if(Math.abs(pad.turn)>.58)setAirRoll(-Math.sign(pad.turn))
 }else if(aligned){notice='Ramp • reach 58 km/h';until=time+1.1}
 else if(Math.abs(crossedX-r.x)<4){notice='Missed ramp • aim closer to center';until=time+1.1}
 break
}}
}
if(drift&&!boost&&me.v>15&&!air&&Math.abs(me.x)<8.4){streak+=me.v*dt;charge=Math.min(1,charge+dt*.24)}
else{if(streak>=10)award('Drift '+Math.floor(streak)+' m',Math.floor(streak)*2);streak=0}
}

function refresh(){
 simulation=$('handling').selectedIndex===1
 const pause=state==='paused'
 kind=$('car').selectedIndex;mode=$('mode').selectedIndex;flatTrack=$('flatRoad').checked&&mode!==3
 loadTrack($('track').selectedIndex);for(let r of ramps)r.g.visible=!flatTrack
 setCar(me,kind)
 if(!race&&state==='run'&&(mode===0||mode===4))for(let i=1;i<6;i++)setCar(cars[i],(kind+i)%lineup.length)
 // Limit cached GPU textures when browsing the entire lineup.
 for(let i=1;i<garages.length;i++){
  let model=garages[i]
  if(!model||cars.some(a=>a.root===model.root))continue
  model.root.traverse(o=>{
   if(o.geometry&&!o.isSprite)o.geometry.dispose()
   if(o.material)o.material.dispose()
  })
  for(let tex of [model.paint.map,model.paint.normalMap,model.paint.roughnessMap])tex.dispose()
  garages[i]=null
 }
 let w=$('weather').selectedIndex,l=save.levels[kind],spec=lineup[kind]
 wet=w===1;rain.visible=wet
 limit=Math.ceil(L/(simulation?26:38))+(wet?9:4)
 const objectives=['Win the three-lap final','Finish in '+limit+' seconds','Practice without a finish line','Score 2,000 points in one lap','Win a one-lap race','Beat the clock at every split']
 $('goal').textContent=pause?'Race paused':objectives[mode]
 $('eventname').textContent=tab===1?rounds[round][3]:eventNames[mode]
 $('trackname').textContent=routeNames[track]+'  /  '+(L/1000).toFixed(2)+' KM  ·  '+(simulation?'SIM':'SPORT')
 $('league').textContent=Math.min(9,save.champ)+' / 9 won'
 $('model').textContent=spec[0];$('class').textContent=spec[1]+'   /   '+String(kind+1).padStart(2,'0')+' — '+lineup.length
 for(let b of document.querySelectorAll('[data-tab]'))b.className=+b.dataset.tab===tab?'active':''
 for(let b of eventButtons)b.className=+b.dataset.event===mode?'active':''
 for(let b of document.querySelectorAll('[data-r]')){
  let r=+b.dataset.r;b.disabled=r>save.champ;b.className=r===round?'active':'';b.textContent=r<save.champ?'✓ '+(1+r):'0'+(1+r)}
 $('events').hidden=tab!==0;$('season').hidden=tab!==1;$('tuning').hidden=tab!==2
 $('settings').hidden=tab!==0;$('details').hidden=tab===2
 updatePaint()
 const colors=track?[[0,0xa7dbee,0xf1bd8c,0xd6e6f2,0x99bdcf,0xc2d8e1][track],0x8195aa,0xffb080]:[0x16396a,0x235180,0x722951]
 world.fog=new T.FogExp2(colors[w],track?(wet?.0042:.0017):[.005,.007,.005][w])
 let sky=texture(1024,512,(c,wid,h)=>{
  let g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,track?['#1968ab','#30465c','#64476a'][w]:['#02041a','#041127','#111638'][w])
  g.addColorStop(.53,'#'+world.fog.color.getHexString());g.addColorStop(1,'#29323c');c.fillStyle=g;c.fillRect(0,0,wid,h)
  if(track&&!wet){
   for(let i=0;i<38;i++){
    let x=rand()*1024,y=rand()*200,r=40+rand()*110
    let cloud=c.createRadialGradient(x,y,0,x,y,r);cloud.addColorStop(0,'#fff7e333');cloud.addColorStop(1,'#fff7e300')
    c.fillStyle=cloud;c.fillRect(x-r,y-r,r*2,r*2)}
  }
 })
 world.background?.dispose();world.background=sky
 world.environment=track?naturalLight:studio;sun.intensity=track?[2.8,.95,2.35][w]:[1.65,1.25,1.82][w];ambient.intensity=track?1.54:1.08
 sun.color.set(w===2?0xffb077:wet?0xb7d8ff:0xffeed9)
 const u=road.material.uniforms
 u.mist.value.copy(world.fog.color);u.water.value=wet?.85:track?.065:.5
 maxV=spec[2]+l*2;acc=spec[3]+l
 $('cash').textContent=save.money.toLocaleString()+' CR'
 $('stats').innerHTML=[['Top speed',Math.round(maxV*3.6)+' km/h',maxV],['Acceleration',acc.toFixed(1),acc*4],['Braking',Math.round(spec[5]*(1+save.parts.brakes[kind]*.07)*80),spec[5]*(1+save.parts.brakes[kind]*.07)*80],['Grip',Math.round(spec[4]*(1+save.parts.tires[kind]*.05)*80),spec[4]*(1+save.parts.tires[kind]*.05)*80]].map(([name,val,p])=>'<div>'+name+'<b>'+val+'</b><i style="width:'+p+'%"></i></div>').join('')
 tunePanel()
 $('gas').hidden=!$('manual').checked
}
function showMenu(s){
resetPress()
if(s==='menu'){for(let a of cars)restoreCar(a);stuntSpin=null;spinAngle=0}
state=s;let pause=s==='paused'
$('hud').hidden=s!=='run';$('menu').hidden=s==='run';$('quit').hidden=!pause;$('go').textContent=pause?'Resume race ›':'Start race ›'
for(let id of ['car','weather','mode','paint'])$(id).disabled=pause
$('menu').dataset.state=s;keys={};refresh()
if(net?.user)$('syncBadge').hidden=s!=='menu'||!$('network').hidden
$('aiControls').hidden=!pause||flatTrack||!(mode===0||mode===4)
}
function start(){
if(net?.user)$('syncBadge').hidden=true
simulation=$('handling').selectedIndex===1
wakeAudio();ignition()
resetHandling();resetArcade();charge=.55;boost=false;thrust=0;time=-3;slide=0;rank=(mode===4||!mode)?6:1;cars.forEach((a,i)=>{a.s=i*7;a.lift=a.tilt=0;a.x=[0,4.6,-4.6,0,-4.6,4.6][i];a.v=0;restoreCar(a);a.lane=a.x});showMenu('run')}
function pause(){if(race){net.askLeave();return}if(state==='run')showMenu('paused');else if(state==='paused')showMenu('run')}
$('go').onclick=()=>state==='paused'?pause():start();$('pause').onclick=pause;$('quit').onclick=()=>showMenu('menu')
$('cam').onclick=()=>view=(view+1)%3
onkeydown=e=>{if(net?.blocksInput(e))return;if(state==='celebrate'){if(['Escape','Enter','Space'].includes(e.code)){e.preventDefault();endVictory()}return}keys[e.code]=true;if(state==='run'&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return
if(state==='run'){
 if(e.code==='Space')spacePress()
 airKey(e.code)
}
if(state==='run'&&!flatTrack&&(mode===0||mode===4)&&['KeyJ','KeyK','KeyL'].includes(e.code))directRivals(e.code==='KeyK'?0:e.code==='KeyJ'?-1:1)
if(e.code==='KeyQ'||e.code==='KeyE')askFlip(e.code==='KeyQ'?-1:1)
if(e.code==='KeyT'||e.code==='KeyB')askFlip(e.code==='KeyT'?'auto':0)
if(e.code==='Escape'&&!$('results').hidden){$('results').hidden=true;return}
if(e.code==='Escape'){if(!$('options').hidden)$('options').hidden=true;else pause()}
if(e.code==='KeyM')$('sound').click()
if(e.code==='KeyF'&&state==='run')toggleSteering()
if(e.code==='KeyC')$('cam').click()
if(e.code==='KeyR'&&!race&&state!=='menu')start()
if(e.code==='Enter'&&state!=='run'&&$('options').hidden&&$('results').hidden&&e.target===document.body)$('go').click()}
onkeyup=e=>{if(e.code==='Space'&&keys.Space)spaceRelease();keys[e.code]=false}
onblur=()=>{keys={};resetPress();if(!race&&state==='run')pause()}
document.querySelectorAll('[data-k]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true;airKey(b.dataset.k)}
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys[b.dataset.k]=false
})
$('spinButton').onpointerdown=e=>{e.preventDefault();stuntButton(keys.ArrowRight?-1:1)}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),bend=s=>dir(s).cross(dir(s+10)).y/10,clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
const pad={turn:0,brake:0,gas:0,drift:false,nitro:false,start:false,camera:false}
function sampleController(){
 let gamepads;try{gamepads=globalThis.navigator?.getGamepads?.()}catch{return}
 const device=gamepads&&Array.from(gamepads).find(p=>p?.connected&&p.mapping==='standard')
 const button=i=>device?.buttons[i]?.value||0
 const axis=-(device?.axes[0]||0)
 pad.turn=Math.sign(axis)*Math.pow(clamp((Math.abs(axis)-.12)/.88,0,1),1.35)
 pad.brake=clamp((button(6)-.11)/.89,0,1);pad.gas=button(7);pad.rev=button(1)>.65
 const click=button(11)>.5
 if(click&&!pad.click)stuntButton(pad.turn<-.25?-1:1)
 pad.click=click
 const stickRoll=Math.abs(pad.turn)>.58?-Math.sign(pad.turn):0
 if(air&&stickRoll&&stickRoll!==pad.stickRoll)setAirRoll(stickRoll)
 pad.stickRoll=stickRoll
 pad.drift=button(0)>.5;pad.nitro=button(2)>.5
 const startPressed=button(9)>.5,cameraPressed=button(3)>.5
 const lb=button(4)>.5,rb=button(5)>.5
 if(lb&&!pad.lb)askFlip(-1)
 if(rb&&!pad.rb)askFlip(1)
 pad.lb=lb;pad.rb=rb
 const cue=button(14)>.5?-1:button(15)>.5?1:button(13)>.5?0:null
 if(cue!==null&&cue!==pad.cue&&state==='run'&&!flatTrack&&(mode===0||mode===4))directRivals(cue)
 pad.cue=cue
 if(startPressed&&!pad.start){if(state==='celebrate')endVictory();else pause()}
 if(cameraPressed&&!pad.camera&&state==='run')$('cam').click()
 pad.start=startPressed;pad.camera=cameraPressed
}
// Speeds in m/s, mass in kg. The road frame uses +x to the driver's left.
const mass=[1510,1390,1260,1790,1270,1090,1420,1850,1180,1040,1240,1220,1750,1400,1460,1505,1340,1620,805,1300]
let heading=0,spinRate=0,longitudinal=0,reverse=false,surfaceSlip=0,steerNote=-10
const angleWrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
function wantGearHint(){return (keys.KeyV||pad.rev)&&!reverse&&me.v>.6}
function toggleSteering(){
 $('assist').checked=!$('assist').checked;save.preferences.assist=$('assist').checked;persist()
 heading=yaw=angleWrap(yaw);spinRate=0;steerNote=time+2
}
let landingUntil=-5,jumpPower=false,emptyLatch=false,wheelAngle=0,lastHit=-10,hitText='',ruined=false
function restoreCar(a){
 a.g.scale.setScalar(1);a.wreck=null;a.protectedUntil=-1
 a.damage=0;a.front=0;a.rear=0;a.side=0;a.lat=0;a.kick=0;a.twist=0
 a.nextPlan=0;a.safe=60;a.lastWall=-2;a.hitAt=-5;a.steer=0;a.brake=0;a.laneClock=0
 if(!a.rig)return
 a.rig.traverse(o=>{
  const geo=o.geometry,base=geo?.userData?.original
  if(!base)return
  geo.attributes.position.array.set(base);geo.attributes.position.needsUpdate=true
  geo.computeVertexNormals();delete geo.userData.original
 })
}
function dent(a,dx,dz,severity){
 // Localize the compression to the struck bumper or quarter panel.
 if(!a.rig||severity<1.25)return
 const spec=lineup[a.modelId],length=spec[6]*.5,width=spec[7]*.5
 a.rig.traverse(o=>{
  if(!o.isMesh||o.isSprite||!o.geometry.attributes.position)return
  const geo=o.geometry,pos=geo.attributes.position
  const base=geo.userData.original??=pos.array.slice()
  for(let i=0;i<pos.count;i++){
   const x=base[i*3],y=base[i*3+1],z=base[i*3+2]
   const edge=(dz?(z+a.root.position.z)*dz/length:x*dx/width)
   if(edge<.46||y>1.25)continue
   const depth=clamp((edge-.46)/.54,0,1)**2*clamp((1.25-y)/.52,0,1)
   const fold=Math.sin(z*23+x*19+y*8)*Math.cos(x*8-y*11)*.14
   const crush=Math.min(.28,.0045*severity)*depth
   pos.setXYZ(i,clamp(pos.getX(i)-dx*crush*(1+fold),x-.25,x+.25),clamp(pos.getY(i)+fold*crush,y-.07,y+.07),clamp(pos.getZ(i)-dz*crush*(1+fold),z-.4,z+.4))
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 })
}
function damage(a,dv,dx,dz){
 // Approximate damage from the collision-induced velocity change.
 if(dv<.85)return 0
 const loss=Math.min(100-a.damage,36,.45*(.39*dv+.195*dv*dv)*(dx?1.17:1))
 if(loss<=0)return 0
 a.damage+=loss
 const zone=dx?'side':dz>0?'front':'rear'
 a[zone]+=loss;a.hitAt=time
 a.twist=clamp(a.twist+(dx||Math.sign(a.x)||1)*dv*.009,-.28,.28)
 dent(a,dx,dz,loss)
 return loss
}
function feedback(dv,other,loss,rival){
 if(loss<.2)return
 impact=Math.max(impact,Math.min(1,dv*.12))
 if(time-lastHit>.18||loss>5){
  if(loss>2){sparkBurst(other,dv);startCrash(dv,other)}
  lastHit=time
  hitText=(other?lineup[other.modelId][0]:'Barrier')+' · '+Math.round(dv*3.6)+' km/h impact · −'+Math.max(1,Math.round(loss))+'%'+(other?' / rival −'+Math.max(1,Math.round(rival))+'%':'')
  chime(Math.min(195,64+dv*4),31)
 }
}
function collide(a,b){
 if(a.wreck||b.wreck||a.protectedUntil>time||b.protectedUntil>time)return
 const dz=wrap(b.s-a.s+L/2)-L/2,dx=b.x-a.x
 if(Math.abs(dz)>5.6||Math.abs(dx)>(stuntSpin?4:2.7)||Math.abs(a.lift-b.lift)>1.08)return
 const A=lineup[a.modelId],B=lineup[b.modelId]
 const rolling=air>0&&flipSide!==0&&Math.abs(roll)>.01&&Math.abs(roll)<Math.PI*2-.01
 if((stuntSpin||rolling)&&(a===me||b===me)){
  const rival=a===me?b:a
  if(spinningContact(dx,dz,lineup[kind],lineup[rival.modelId],yaw+spinAngle))wreckRival(rival)
  return
 }
 const width=(A[7]+B[7])*.482,length=(A[6]+B[6])*.493
 const overlapX=width-Math.abs(dx),overlapZ=length-Math.abs(dz)
 if(overlapX<=0||overlapZ<=0)return
 const sideHit=overlapX<overlapZ
 const nx=sideHit?(Math.sign(dx)||1):0,nz=sideHit?0:(Math.sign(dz)||1)
 const va=a===me?longitudinal:a.v,vb=b===me?longitudinal:b.v
 const closing=nx*(a.lat-b.lat)+nz*(va-vb)
 const ma=mass[a.modelId],mb=mass[b.modelId],fa=mb/(ma+mb),fb=1-fa
 const push=(sideHit?overlapX:overlapZ)+.005
 a.x-=nx*push*fa;b.x+=nx*push*fb
 a.s-=nz*push*fa;b.s+=nz*push*fb
 if(closing<=0)return
 const dv=closing*1.13,da=dv*fa,db=dv*fb
 a.v=Math.max(0,va-nz*da);b.v=Math.max(0,vb+nz*db)
 a.lat-=nx*da;b.lat+=nx*db
 if(a===me||b===me){
  longitudinal=a===me?va-nz*da:vb+nz*db
  me.v=Math.hypot(longitudinal,me.lat)
  if(!$('assist').checked&&Math.abs(nz)>.1)heading=angleWrap(Math.atan2(me.lat,longitudinal)-(reverse?Math.PI:0))
 }
 // Tangential rubbing dissipates much less energy than a perpendicular hit.
 const scrape=sideHit?Math.min(Math.abs(a.v-b.v)*.07,closing*.42):0
 a.v=Math.max(0,a.v-scrape);b.v=Math.max(0,b.v-scrape)
 const la=damage(a,da+scrape,nx,nz),lb=damage(b,db+scrape,-nx,-nz)
 if(a===me)feedback(closing,b,la,lb)
 if(b===me)feedback(closing,a,lb,la)
}
function barrier(a){
 if(a.wreck)return
 const sign=Math.sign(a.x)||1
 const halfW=lineup[a.modelId][7]*.5,halfL=lineup[a.modelId][6]*.5
 const extent=a===me?Math.abs(Math.cos(yaw+spinAngle))*halfW+Math.abs(Math.sin(yaw+spinAngle))*halfL:halfW
 const bound=edgeWidth(a.s,sign)-extent
 if(Math.abs(a.x)<=bound)return
 // Resolve velocity against the actual normal of a tapering outer rail.
 const slope=(edgeWidth(a.s+1,sign)-edgeWidth(a.s-1,sign))*.5
 const norm=1/Math.hypot(1,slope)
 const forward=a===me?longitudinal:a.v
 const v=Math.max(0,(sign*a.lat-slope*forward)*norm)
 a.x=sign*(bound-.018)
 if(v<.12)return
 a.lat-=sign*v*1.26*norm
 const fwd=forward+slope*v*1.26*norm
 if(a===me){
  longitudinal=fwd
  a.v=Math.max(0,Math.min(a.v,Math.hypot(fwd,a.lat))-v*.085)
 }else a.v=Math.max(0,fwd-v*.085)
 if(time-a.lastWall>.38){
  let loss=damage(a,v*1.14,sign,0)
  if(a===me)feedback(v,null,loss,0)
  a.lastWall=time
 }
}
function collisionPass(){
 const field=!race&&(mode===0||mode===4)?cars:[me]
 for(let i=0;i<field.length;i++)for(let j=i+1;j<field.length;j++)collide(field[i],field[j])
 for(const a of field)barrier(a)
 if(!$('assist').checked&&Math.abs(me.lat-slide)>.001){
  heading=angleWrap(Math.atan2(me.lat,longitudinal)-(reverse?Math.PI:0))
  yaw=angleWrap(heading+clamp(angleWrap(yaw-heading),-.26,.26))
  spinRate*=.32
 }
 slide=me.lat
 if(me.damage>=99.999){
  if(mode===2){restoreCar(me);me.x=me.lat=slide=me.v=yaw=heading=spinRate=0;notice='Service · repaired';until=time+2}
  else ruined=true
 }
}
function healthDisplay(){
 wreckHUD()
 const hp=Math.ceil(100-me.damage)
 $('health').value=hp
 $('condition').textContent='BODY '+hp+'%'+(hp<60?'  •  POWER LOSS':'')
 $('health').style.accentColor=hp<30?'#ff3346':hp<70?'#ffb32b':'#64efbf'
 $('contact').textContent=time-lastHit<2.3?hitText:''
 const ahead=(mode===0||mode===4)?cars.slice(1).map(a=>[a,wrap(a.s-me.s)]).filter(([a,d])=>!a.wreck&&d<44&&a.damage>0).sort((a,b)=>a[1]-b[1])[0]:null
 $('rival').textContent=ahead?lineup[ahead[0].modelId][0]+' · '+Math.ceil(100-ahead[0].damage)+'%':''
}

// A race-wide stunt cue for the five rivals. The player's Q/E queue is independent.
let rivalDirection=0
const rivalButtons=[$('aiLeft'),$('aiAuto'),$('aiRight')]
function directRivals(d){
 rivalDirection=d
 rivalButtons.forEach((b,i)=>{
  const active=i===d+1
  b.className=active?'chosen':''
  b.setAttribute('aria-pressed',String(active))
 })
 for(const a of cars.slice(1)){
  if(!a.air||a.air<a.flight*.6)continue
  const desired=d||a.autoSide
  if(a.rollSide===desired)continue
  a.rollStart=a.roll;a.rollTime=a.air;a.rollSide=desired
 }
}
rivalButtons.forEach((b,i)=>b.onclick=()=>directRivals(i-1))
function flightTime(speed){
 const up=clamp(speed*.118,5.2,8.2)
 return simulation?(up+Math.sqrt(up*up+39.24))/9.81:1.34
}
function jumpHeight(t,duration){
 return 2*(1-t)+(simulation?4.905*duration*duration:19)*t*(1-t)
}
function resetRivals(){
 for(const [i,a] of cars.slice(1).entries()){
  a.charge=.55;a.boost=false;a.thrust=0;a.boostEnd=-1;a.readyAt=1.05+.24*((i*3)%5)
  a.air=a.roll=a.rollSide=a.lift=a.tilt=0;a.landingUntil=-1
  a.pickups=new Int32Array(cells.length).fill(-1)
  a.nextRamp=null;a.rampGap=Infinity
 }
 directRivals(0)
}
function raceLine(a,i){
 let best=-Infinity,choice=a.lane
 const r=a.nextRamp
 const aim=r&&a.rampGap<Math.max(100,a.v*2.45)&&a.rampGap>17
 const seek=aim&&(i+ramps.indexOf(r)+Math.floor(a.s/L))%5<3
 for(let lane of [-4.6,0,4.6]){
  if(Math.abs(lane-a.x)>5.7)continue
  let value=lane===a.lane?2:0
  if(seek)value-=Math.abs(lane-r.x)*2.4
  for(let b of cars){
   if(b===a||b.wreck)continue
   const gap=wrap(b.s-a.s+L/2)-L/2
   if(Math.abs(b.x-lane)>2.48&&Math.abs(b.x+.32*b.lat-lane)>2.48)continue
   if(gap>=0&&gap<52)value-=Math.max(0,41-gap+(a.v-b.v)*.87)
   if(gap<0&&gap>-19&&Math.abs(lane-a.x)>1.8)value-=75
  }
  if(value>best){choice=lane;best=value}
 }
 a.lane=choice
}
function rivalJump(a,i,dt,old){
 if(a.air>0){
  a.air=Math.max(0,a.air-dt)
  const t=1-a.air/a.flight
  a.lift=jumpHeight(t,a.flight);a.tilt=-.17+.35*t
  a.roll=a.rollStart+(a.rollSide*2*Math.PI-a.rollStart)*ease(1-a.air/a.rollTime)
  if(a.air===0){
   a.roll=a.rollSide=a.lift=a.tilt=0
   a.charge=Math.min(1,a.charge+.32);a.landingUntil=time+1.4
  }
  return
 }
 a.lift=a.tilt=0
 const r=a.nextRamp
 if(!r)return
 const gap=a.rampGap-(a.s-old)
 if(Math.abs(a.x-r.x)>=2.65)return
 if(gap>0&&gap<16){a.lift=2-gap/8;a.tilt=-.125}
 if(gap<=0&&a.v>16&&a.damage<100){
  a.air=a.flight=a.rollTime=flightTime(a.v)
  a.lift=2;a.tilt=-.17;a.roll=a.rollStart=0
  a.autoSide=(i+ramps.indexOf(r)+Math.floor(a.s/L))%2?1:-1
  a.rollSide=rivalDirection||a.autoSide
 }
}
function driveRival(a,i,dt,difficulty){
 if(a.wreck){returnRival(a);return}
 const old=a.s
 a.nextRamp=null;a.rampGap=Infinity
 if(!flatTrack&&!a.air)for(const r of ramps){
  const gap=wrap(r.s-old)
  if(gap<a.rampGap){a.nextRamp=r;a.rampGap=gap}
 }
 if(a.damage>=100){
  a.boost=false;a.thrust=0;a.v=Math.max(0,a.v-12*dt);a.s+=a.v*dt;a.lat=0;a.brake=1
  rivalJump(a,i,dt,old);return
 }
 const spec=lineup[a.modelId],roadGrip=spec[4]*(wet?.79:1)*(track===3?.91:1)*(1-a.side*.003)
 const pace=[.88,.98,1.065][difficulty]*(.92+i*.019+(tab===1?Math.min(round,6)*.005:0))
 const desired=spec[2]*pace*(1-a.damage*.0027)
 const decel=spec[5]*(wet?.745:1)*(10.6+a.v*.043)*(1-a.front*.003)
 if(time>=a.nextPlan){
  const gripFactor=simulation?($('assist').checked?2.88:1.32):1.23
  a.safe=planBend(roadGrip*gripFactor,decel,a)
  a.nextPlan=time+.075+i*.004
 }
 if(!a.air&&(a.laneClock-=dt)<=0){
  a.laneClock=.29+i*.041
  raceLine(a,i)
 }
 let limit=a.safe*clamp(pace,.87,1.1),traffic=Infinity,draft=false
 for(let b of cars){
  if(b===a||b.wreck||Math.abs(b.x-a.x)>2.25||Math.abs(a.lift-b.lift)>1.08)continue
  const gap=wrap(b.s-old+L/2)-L/2
  if(gap>6&&gap<27&&b.v>24&&a.v>27)draft=true
  if(gap>0&&gap<Math.max(16,(a.v-b.v)*1.25+7))traffic=Math.min(traffic,Math.max(0,b.v+(gap-7)*1.15))
 }
 const launch=a.nextRamp&&a.rampGap<Math.max(18,a.v*.45)&&Math.abs(a.x-a.nextRamp.x)<2.5
 const jumping=!!a.air||time<a.landingUntil||launch
 const clear=traffic>a.v+3
 const space=limit-a.v
 // Use short bursts on exits and longer bursts on straights or at takeoff.
 const opportunity=launch||a.air||space>9||(draft&&space>4)
 const hasHeadroom=a.v<desired+(jumping?38:25)-.25
 if(!a.boost&&hasHeadroom&&time>=a.readyAt&&a.v>13&&clear&&opportunity&&a.charge>(jumping?.055:.14)){
  a.boostEnd=time+[.71,1.06,1.37][difficulty]+.11*(i%3)
 }
 const wasOn=a.boost
 a.boost=time<a.boostEnd&&a.charge>0&&hasHeadroom&&clear&&(space>1.2||!!a.air||launch)
 if(wasOn&&!a.boost){
  a.boostEnd=-1;a.readyAt=time+[2.3,1.42,.85][difficulty]+i*.07
 }
 a.thrust+=(Number(a.boost)-a.thrust)*(1-Math.exp(-dt*13))
 a.charge=clamp(a.charge+dt*(a.boost?(jumping?-.15:-.235):draft?.096:.025),0,1)
 const boostCap=a.boost?(jumping?38:25):0
 const power=a.boost?(jumping?30:19):0
 const drive=spec[3]*(simulation?.59:.95)*pace*(1-a.damage*.004)*Math.max(.32,1-.55*(a.v/spec[2])**2)
 const target=Math.min(desired+boostCap,traffic,launch?Math.max(limit,a.v+8):limit)
 const change=a.air?Math.min(power-.36,Math.max(0,(desired+boostCap-a.v)/dt)):clamp((target-a.v)*2.65,-decel,drive+power)
 a.brake=a.air?0:clamp(-change/11,0,1)
 a.v=Math.max(0,a.v+change*dt)
 if(!a.air)a.lat+=clamp((a.lane-a.x)*8-a.lat*5,-13,13)*roadGrip*dt
 a.lat=clamp(a.lat,-12,12);a.x+=a.lat*dt
 a.s+=a.v*dt/clamp(1-a.x*bend(old),.82,1.18)
 rivalJump(a,i,dt,old)
 // A pickup is available once per lap to each driver. Never hide the player's pickup.
 const lap=Math.floor(a.s/L)
 if(a.lift<2)for(let j=0;j<cells.length;j++){
  const c=cells[j],line=lap*L+c.s
  if(a.pickups[j]!==lap&&old<line&&line<=a.s&&Math.abs(c.x-a.x)<1.8){
   a.charge=Math.min(1,a.charge+(c.strip?.55:.26));a.pickups[j]=lap
  }
 }
}

function step(dt){
if(race?.waiting){net.racingStep(dt);return}
time+=dt;if(time<0)return;for(let a of cars)a.twist*=Math.exp(-dt*4)
let old=me.s,braking=keys.KeyS||keys.ArrowDown?1:pad.brake,brake=braking>.045
let raw=(Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight)))||pad.turn
const driftKey=Number(!!keys.KeyZ)-Number(!!keys.KeyX)
if(driftKey)raw=driftKey
const wantReverse=!!(keys.KeyV||pad.rev)
if(!air&&me.v<.6&&reverse!==wantReverse){reverse=wantReverse;me.v=0;slide=throttle=0}
// A gear request never presses the brake. Change direction only at a stop.
surfaceSlip=clamp((Math.abs(me.x)-7.5)/1.65,0,1)
const loose=[.18,.37,.49,.56,.16,.46][track]
const spec=lineup[kind],grip=(1-loose*surfaceSlip)*spec[4]*(1+.05*save.parts.tires[kind])*(wet?(kind===8?.93:.79):1)*(track===3?.91:1)*(1-me.side*.003)
const smooth=(v,target,hz)=>v+(target-v)*(1-Math.exp(-dt*hz))
const oldV=me.v,corner=bend(me.s-4),force=corner*oldV*oldV
let drift=!stuntSpin&&!!(keys.KeyH||pad.drift||driftKey)&&!air&&oldV>10&&(raw||Math.abs(corner)>.002||Math.abs(slide)>1.3)
const brakeRating=spec[5]*(1+.07*save.parts.brakes[kind])*(wet?.745:1)*(10.6+oldV*.043)*(1-me.front*.003)
planBend(grip,brakeRating)
// Corner guidance is visual only. Player brakes never follow a speed target.
steering=smooth(steering,raw,raw?8.5:13)
pedal=brake&&!air?smooth(pedal,braking,24):0
const gas=reverse?Number(wantReverse):wantReverse?0:(!$('manual').checked||keys.KeyW||keys.ArrowUp)?1:pad.gas
throttle=smooth(throttle,brake?0:gas,brake?28:9)
// Short first taps reserve the double-tap gesture without spending fuel.
if(keys.Space)spaceHeld+=dt
const spaceNitro=keys.Space&&!spaceConsumed&&(spaceHeld>=.115||performance.now()-spaceDown>=115)
const wasBoost=boost,request=!!(spaceNitro||keys.ShiftLeft||keys.ShiftRight||keys.KeyN||pad.nitro)
if(!request)emptyLatch=false
if(brake&&request)emptyLatch=true
boost=request&&!emptyLatch&&charge>0&&!brake&&!drift&&!reverse
jumpPower=boost&&(air>0||time<landingUntil||lift>.5)
if(!wasBoost&&boost){burst=charge>=.98;chime(90,burst?810:450)}
if(!boost)burst=false
charge=clamp(charge+dt*(boost?(jumpPower?-.15:-.235)/(1+.12*save.parts.nitro[kind]):request?0:.025),0,1)
if(charge<=0)emptyLatch=true
thrust=smooth(thrust,boost?1:0,boost?13:10)
// A shared friction budget limits cornering when braking or applying power.
const wheelbase=spec[6]*.62
const surfaceDrag=surfaceSlip*loose*(1.8+oldV*.096)
const aero=1+Math.min(.58,oldV*oldV*(kind===18?.00022:.000068))
const traction=11.6*grip*aero
const brakeCapacity=brakeRating
const stop=Math.min(brakeCapacity*pedal,traction*.97)
const vmax=maxV*(1-me.damage*.0027)
const inTow=(mode===0||mode===4)&&cars.slice(1).some(a=>{
 if(race&&!a.remote)return false
 const gap=wrap(a.s-me.s);return !a.wreck&&gap>5.4&&gap<27&&Math.abs(a.x-me.x)<1.3&&oldV>27&&a.v>24&&a.lift<1
})
draft=smooth(draft,inTow?1:0,3.6)
if(!boost&&!emptyLatch)charge=Math.min(1,charge+draft*.071*dt)
const drag=(reverse&&!wantReverse?2.9:.22)+(simulation?3.35:7.8)*(oldV/maxV)**2*(1-.32*draft)+Math.max(0,oldV-vmax)*.32
const drive=throttle*acc*(wet?.94:1)*(1-me.damage*.0045)*(simulation?.62:1)*Math.max(.20,1-(simulation?.61:.29)*(oldV/maxV)**2)
const propulsion=simulation?Math.min(drive,traction*.89):drive
// Nitro is separate from the normal tire-limited engine torque. Carry it through the jump.
const extra=boost?(jumpPower?30:burst?25:19):0
const running=air?-.36:propulsion-stop-drag-surfaceDrag-(drift?5.2:0)-dir(me.s).y*9.81
const accel=running+extra
const ceiling=vmax+(boost?(jumpPower?38:burst?32:25):0)
me.v=clamp(oldV+accel*dt,0,Math.max(oldV,reverse?11:ceiling))
if(brake&&me.v<.55)me.v=0
const demand=clamp((stop+Math.min(propulsion,traction)*.47)/traction,0,.98)
const lateralGrip=traction*Math.sqrt(1-demand*demand)*(drift?.74:1)
// Project the velocity onto the road frame, retaining an independent heading.
const assist=$('assist').checked
const headingRate=oldV*corner/Math.max(.34,1-me.x*corner)
const beta=drift?(raw||Math.sign(corner))*((kind===4||kind===19)?.46:.29):0
const maxTurn=simulation?lateralGrip:1.52*lateralGrip
const wheelbaseAngle=Math.atan(wheelbase*maxTurn*1.34/(oldV*oldV+27))
wheelAngle=smooth(wheelAngle,steering*wheelbaseAngle,13)
const signV=reverse?-1:1
let advance=0
if(assist){
 if(!air){
  const turnSpeed=steering*Math.min(oldV*.62,simulation?12.4:15)*(drift?1.2:1)
  const correction=(turnSpeed-slide)*(drift?3.5:6.7)
  const overload=Math.sign(force)*Math.max(0,Math.abs(force)-maxTurn*2.65)
  const allowance=maxTurn*(simulation?1.53:2.1)
  slide+=(clamp(correction,-allowance,allowance)-clamp(overload*.085,-allowance*.72,allowance*.72))*dt
 }
 slide=clamp(slide,-Math.min(me.v*.78,21),Math.min(me.v*.78,21))
 advance=signV*Math.sqrt(Math.max(0,me.v*me.v-slide*slide))
 yaw=smooth(yaw,clamp(Math.atan2(slide*signV,Math.max(7,Math.abs(advance)))+beta,-.74,.74),drift?5.7:10)
 heading=yaw
}else{
 // Steering controls yaw instead of steering toward the circuit tangent.
 // Body angle, travel direction and tire slip evolve separately.
 const radiusRate=oldV*Math.tan(wheelAngle)/wheelbase
 const yawTarget=signV*clamp(radiusRate,-maxTurn/Math.max(oldV,1),maxTurn/Math.max(oldV,1))
 spinRate=smooth(spinRate,air?spinRate:yawTarget*(drift?1.56:1),drift?4:9)
 const turn=headingRate*signV*Math.cos(heading)
 yaw=angleWrap(yaw+dt*(spinRate-turn))
 const slip=angleWrap(yaw-heading)
 const gain=air?0:Math.min(1,dt*(drift?2.7:9.4))
 const rateLimit=maxTurn*dt/Math.max(oldV,1)
 heading=angleWrap(heading+clamp(slip*gain,-rateLimit,rateLimit)-turn*dt)
 slide=signV*me.v*Math.sin(heading)
 advance=signV*me.v*Math.cos(heading)
}
me.x+=slide*dt;me.lat=slide
longitudinal=advance

pitch=smooth(pitch,clamp((oldV-me.v)/dt*.003,-.035,.061),10)
lean=smooth(lean,clamp((force+steering*12)*.0018,-.052,.052),9)
landingPulse*=Math.exp(-dt*7)
const speedLoad=clamp((me.v-7)/68,0,1)
const sideways=assist?Math.abs(slide):me.v*Math.abs(Math.sin(yaw-heading))
tireSlip=air?0:stuntSpin?1:Math.max(drift?.5+.5*speedLoad:0,pedal*Math.min(1,me.v/32)*.84,Math.min(.78,sideways*.052),landingPulse*.92)
impact=smooth(impact,0,8)
me.s+=advance*dt/clamp(1-me.x*corner,.34,1.67)
advanceSpin(dt);tricks(dt,old,drift);me.lift=lift

if(mode===5){
 remaining-=dt
 if(gate<5&&me.s>=gate*L/5){gate++;remaining+=limit*.193;award('Split time +'+(limit*.193).toFixed(1)+'s',150)}
}
if(race){collisionPass();net.racingStep(dt);return}
if(mode===0||mode===4){
 const difficulty=$('difficulty').selectedIndex
 for(let i=1;i<cars.length;i++)driveRival(cars[i],i-1,dt,difficulty)
}
collisionPass()
if(mode===0||mode===4){

rank=1+cars.slice(1).filter(a=>a.s>me.s).length}
const failed=ruined||(mode===5&&remaining<=0)
if(mode!==2&&(me.s>=L*(mode===0?3:1)||failed)){
 let win=!failed&&(mode===3?score>=2000:mode===1?time<limit:mode===5?true:rank===1)
 let prize=(tab===1&&win&&round===save.champ)?600:0
 if(prize)save.champ++
 let reward=failed?0:(mode===4||mode===0?700-rank*75:150)+(win?150:0)+Math.min(450,Math.floor(score/10))+prize
 let key=[track,kind,mode,$('weather').selectedIndex,+simulation,$('difficulty').selectedIndex,+flatTrack].join('-')+(routeScale===1?'':'-'+routeScale*10)
 save.record=Math.max(save.record||0,mode===3?score:0);save.money+=reward
 if(!failed)save.best[key]=Math.min(time,save.best[key]||Infinity)
 persist()
 $('summary').innerHTML='<small>'+routeNames[track]+' / '+eventNames[mode]+'</small><h1>'+(ruined?'Retired':failed?'Time up':win?'Victory':'Finished')+'</h1><h3>'+((mode===0||mode===4)?'P'+rank+' / 6   ·   ':'')+clock(time)+'   ·   '+score+' PTS</h3><small>Damage '+Math.floor(me.damage)+'%</small><p>'+(ruined?'Car disabled. Restart for a full repair.':failed?'Reach the next split before time runs out.':'Best '+(mode===3?save.record+' PTS':clock(save.best[key])))+'</p><h2>+'+reward+' CR</h2>'+(prize?'<p>'+(save.champ===9?'Champion · series complete':'Round '+(save.champ+1)+' unlocked')+'</p>':'')
 $('advance').hidden=!prize||save.champ>=9
 if(win)startVictory(reward);else{showMenu('menu');$('results').hidden=false}
}}
let boost=false,charge=1,thrust=0
// Layered exhaust plumes in car space. UV.x runs from nozzle to tip.
const jets=new T.Group();me.g.add(jets)
const plume=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 uniforms:{ink:{value:new T.Color()},clock:{value:0},pressure:{value:0}},
 vertexShader:`
 varying vec2 v;
 void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 v;
 uniform vec3 ink;
 uniform float clock,pressure;
 void main(){
  float x=v.x;
  float wave=sin(29.*x-clock*39.)*.057+sin(47.*x-clock*63.)*.028;
  float spread=(.41+.47*smoothstep(0.,.2,x))*(1.-.9*x)+wave*.72;
  float d=abs(v.y*2.-1.+x*wave*1.4)/max(spread,.018);
  float plume=exp(-3.6*d*d)*(1.-smoothstep(.24,1.,x));
  float core=exp(-24.*d*d)*(1.-smoothstep(.14,.72,x));
  float ring=pow(.5+.5*cos(39.*sqrt(x+.01)-clock*4.),4.)*.42;
  vec3 col=ink*(plume*(1.25+ring)+.23*exp(-d*d)*(1.-x))+vec3(.78,.94,1.)*core;
  gl_FragColor=vec4(col*pressure,1.);
  #include <colorspace_fragment>
 }`})
function exhaustRig(jets,plume,planes){
const nozzles=[]
for(let f of [-1,1]){
 const nozzle=new T.Group();jets.add(nozzle);nozzles.push(nozzle)
 for(let j=0;j<planes;j++){
  const plane=new T.PlaneGeometry(1,.65)
  plane.translate(.5,0,0);plane.rotateY(Math.PI/2);plane.rotateZ(j*Math.PI/planes)
  mesh(nozzle,plane,plume)
 }
 const halo=new T.Sprite(new T.SpriteMaterial({map:glint,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 halo.scale.set(1.74,1.21,1);nozzle.add(halo);nozzle.userData.halo=halo
}
return nozzles
}
const nozzles=exhaustRig(jets,plume,3)
const rivalJets=cars.slice(1).map((a,i)=>{
 const group=new T.Group(),mat=plume.clone()
 group.visible=false;a.g.add(group)
 return {a,group,mat,nozzles:exhaustRig(group,mat,2),tint:[0x33cfff,0xff447c,0x9b77ff,0x00ffc8,0x56adff][i]}
})
function fireJets(nozzles,id,t,tint,level,length){
 for(let i=0;i<2;i++){
  const nozzle=nozzles[i],pulse=1+.064*Math.sin(t*57+i)+.04*Math.sin(t*81)
  nozzle.position.set((i?1:-1)*(id===18?.19:.58),id===18?.55:.36,-lineup[id][6]*.49)
  nozzle.scale.set(1,1,(.34+level*length)*pulse)
  const halo=nozzle.userData.halo.material;halo.color.copy(tint);halo.opacity=.81*level
 }
}
function boostFX(t,garage){
 const tint=jumpPower?'#ffd24c':burst?'#ff397c':$('effect').value
 const amount=garage?0:thrust
 const u=plume.uniforms
 u.ink.value.set(tint);u.clock.value=t;u.pressure.value=amount
 jets.visible=amount>.025&&(view!==2||!!lift)
 if(jets.visible)fireJets(nozzles,kind,t,u.ink.value,amount,jumpPower?2.8:burst?2.47:2.08)
 for(const rig of rivalJets){
  const {a,group,mat,nozzles,tint}=rig
  group.visible=!garage&&a.g.visible&&a.thrust>.035&&Math.abs(wrap(a.s-me.s+L/2)-L/2)<155
  if(!group.visible)continue
  const hot=a.air>0||a.lift>.5||time<a.landingUntil
  const v=mat.uniforms
  v.clock.value=t+a.modelId;v.pressure.value=a.thrust;v.ink.value.set(hot?0xffc034:tint)
  fireJets(nozzles,a.modelId,t,v.ink.value,a.thrust,hot?2.85:2.18)
 }
 const fx=shader.uniforms
 fx.tint.value.copy(u.ink.value);fx.power.value=amount;fx.motion.value=t;fx.speed.value=me.v/240+amount*.7
 if(garage)return
 const pct=Math.round(charge*100)
 $('tank').dataset.active=boost?'on':'off'
 $('tank').dataset.level=jumpPower?'jump':burst?'burst':'normal'
 $('nitro').style.width=pct+'%'
 $('amount').textContent=pct+'%'
 $('power').textContent=boost?(jumpPower?'Jump boost':burst?'Overdrive':'Boosting'):emptyLatch?'Release boost':charge>=.98?'Overdrive ready':draft>.6?'Slipstream':'Nitro'
 $('boostHint').textContent=boost?'Release to stop':pad.nitro?'Hold X':'Hold Space'
}
function upcomingRamp(){
 let next=null,distance=Infinity
 if(!flatTrack&&longitudinal>=0)for(let r of ramps){
  const d=wrap(r.s-me.s)
  if(d<distance){distance=d;next=r}
 }
 return {next,distance}
}
function jumpHUD(){
 $('spinGuide').hidden=time>3||air>0||!!stuntSpin||time<until

 const {next,distance}=upcomingRamp()
 $('flipControls').hidden=flatTrack
 if(!flatTrack){
  for(const [id,value] of playerButtons){
   const b=$(id),active=value===queuedFlip
   if(b.className!==(active?'chosen':'')||b.dataset.flip===undefined){
    b.dataset.flip=String(value)
    b.className=active?'chosen':''
    b.setAttribute('aria-pressed',String(active))
   }
  }
  const side=selectedSide()
  const label=side===0?'Straight':side<0?'Left':'Right'
  const stateText=air?flipName(flipSide):label+' ready'
  if($('flipState').textContent!==stateText)$('flipState').textContent=stateText
 }
 let hint=''
 $('spinButton').textContent=air?'Roll':'360°'
 if(air)hint=(canRoll()?'←  BARREL ROLL  →':flipSide?'360° BARREL ROLL':'STRAIGHT JUMP')+(jumpPower?'  •  BOOST':'')
 else if(time<landingUntil)hint=boost?'JUMP BOOST':'HOLD NITRO • LANDING BOOST'
 else if(next&&distance<190&&time>0){
  const dx=next.x-me.x
  hint=(Math.abs(dx)<2.7?'▲ RAMP':dx>0?'◀ RAMP':'RAMP ▶')+'   '+Math.ceil(distance)+' m'
  if(distance<100)hint+='  •  '+(longitudinal<=16?'58 KM/H NEEDED':flipName(selectedSide()))
 }
 $('jumpCue').textContent=hint
 $('jumpCue').hidden=!hint
}

const buffer=new T.WebGLRenderTarget(1200,720,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
buffer.texture.generateMipmaps=true
const post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const shader=new T.ShaderMaterial({uniforms:{motion:{value:0},pic:{value:buffer.texture},speed:{value:0},power:{value:0},tint:{value:new T.Color()}},vertexShader:`
varying vec2 v;
void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`,fragmentShader:`
varying vec2 v;
uniform sampler2D pic;
uniform float speed,power,motion;
uniform vec3 tint;
void main(){
vec2 q=v-.5;
float radius=length(q);
float blur=smoothstep(.17,.64,radius)*speed;
vec3 col=texture2D(pic,v).rgb;
for(int i=1;i<8;i++)col+=texture2D(pic,v-q*float(i)*blur*.013).rgb;
col*=.125;
vec3 glow=texture2D(pic,v,2.0).rgb*.29+texture2D(pic,v,4.0).rgb*.45+texture2D(pic,v,5.5).rgb*.26;
col+=max(glow-.115,vec3(0.))*.25;col=col/(.92+.24*col);
col*=1.18-.94*radius*radius;
float edge=smoothstep(.29,.69,radius);
float angle=atan(q.y,q.x);
float spoke=floor((angle+3.142)*107.);
float seed=fract(sin(spoke*39.73)*1324.73);
float streak=smoothstep(.82,1.,seed)*pow(fract(radius*2.15-motion*(1.8+seed)+seed*13.),5.);
col+=power*edge*(tint*.19+(tint+.5)*streak*.59);
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
mesh(post,new T.PlaneGeometry(2,2),shader)
function display(t,garage){
let w=renderer.domElement.width,h=renderer.domElement.height
if(w!==buffer.width||h!==buffer.height){buffer.setSize(w,h);pool.setSize(Math.ceil(w*.48),Math.ceil(h*.48))}
boostFX(t,garage)
let fov=garage?Math.max(34,2*Math.atan(.345/camera.aspect)*180/Math.PI):54+me.v*.075+thrust*(jumpPower?12:burst?10:7)
if(state==='celebrate')fov=Math.max(47,2*Math.atan(.34/camera.aspect)*180/Math.PI)
else if(!garage)fov-=6*(1-slow)
camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
if(garage){renderStudio();return}
sunPass()
const normal=new V(0,1,0).addScaledVector(dir(me.s),-dir(me.s).y).normalize()
mirror.copy(camera)
mirror.position.addScaledVector(normal,-2*normal.dot(camera.position.clone().sub(point(me.s))))
mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal)
mirror.lookAt(mirror.position.clone().add(camera.getWorldDirection(new V()).reflect(normal)))
mirror.updateMatrixWorld()
proj.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
road.visible=false;rain.visible=false
renderer.setRenderTarget(pool);renderer.render(world,mirror)
road.visible=true;rain.visible=wet
renderer.setRenderTarget(buffer);renderer.render(world,camera)
renderer.setRenderTarget(null);renderer.render(post,flat)
}

// Route overview with player and rival markers.
let mapXY
function updateMap(){
 const mapPoints=Array.from({length:200},(_,i)=>point(i*L/200)),bounds=new T.Box3().setFromPoints(mapPoints),size=bounds.getSize(new V()),mid=bounds.getCenter(new V()),z=Math.min(100/size.x,166/size.z)
 mapXY=p=>[60-(p.x-mid.x)*z,95-(p.z-mid.z)*z]
 $('route').setAttribute('points',mapPoints.map(p=>mapXY(p).join(',')).join(' '))
}
function mapFrame(){
$('markers').innerHTML=((mode===0||mode===4)?cars.slice().reverse():[me]).filter(a=>!a.wreck&&(!race||a===me||a.remote)).map(a=>{
let [x,y]=mapXY(at(a.s,a.x))
return '<circle cx="'+x+'" cy="'+y+'" r="'+(a===me?6:3.6)+'" fill="'+(a===me?'#caff36':a.boost?'#25e9ff':'#ff3167')+'" stroke="#07162d"/>'
}).join('')}
let throttle=0,steering=0,lean=0,yaw=0,pitch=0,tireSlip=0,pedal=0,impact=0
// World-space debris, lit briefly at the contact patch.
const sparkCount=48,sparkPos=new T.BufferAttribute(new Float32Array(sparkCount*6),3)
const sparkGeometry=new T.BufferGeometry()
sparkGeometry.setAttribute('position',sparkPos)
const sparks=new T.LineSegments(sparkGeometry,new T.LineBasicMaterial({color:0xffbd50,transparent:true,blending:T.AdditiveBlending}))
sparks.frustumCulled=false;sparks.visible=false;world.add(sparks)
let sparkStart=-2,source=new V(),velocities=[]
function sparkBurst(other,speed){
 const ds=other?wrap(other.s-me.s+L/2)-L/2:0
 source=at(me.s+ds*.5,other?(other.x+me.x)/2:Math.sign(me.x)*(edgeWidth(me.s,Math.sign(me.x))-.12),.47)
 const tangent=dir(me.s),axis=side(tangent)
 sparkStart=time
 velocities=Array.from({length:sparkCount},()=>tangent.clone().multiplyScalar(me.v*(.22+.7*rand())-rand()*7).addScaledVector(axis,(rand()-.5)*Math.min(18,speed)).add(new V(0,rand()*5,0)))
}
function sparkFrame(){
 const age=time-sparkStart
 sparks.visible=age>=0&&age<.49
 if(!sparks.visible)return
 sparks.material.opacity=1-age*2
 velocities.forEach((v,i)=>{
  for(let j=0;j<2;j++){
   const t=Math.max(0,age-j*.017)
   sparkPos.setXYZ(i*2+j,source.x+v.x*t,source.y+v.y*t-7.6*t*t,source.z+v.z*t)
  }
 })
 sparkPos.needsUpdate=true
}
const smokeMap=texture(128,128,c=>{
 for(let j=0;j<58;j++){
  let a=rand()*Math.PI*2,d=rand()*36,x=64+Math.sin(a)*d,y=64+Math.cos(a)*d,r=11+rand()*18
  let grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'#f9fbff47');grad.addColorStop(1,'#d0dae600');c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r)
 }})
const smoke=Array.from({length:100},()=>{
 let sprite=new T.Sprite(new T.SpriteMaterial({map:smokeMap,depthWrite:false,transparent:true}))
 world.add(sprite);sprite.visible=false;return sprite})
// Draw two continuous, grooved strips behind the rear contact patches.
const tread=texture(128,128,c=>{
 for(let x=1;x<127;x++){
  const groove=[26,55,79,102].some(i=>Math.abs(i-x)<2)
  const edge=Math.min(1,x/10,(128-x)/10)
  c.fillStyle='rgba(7,8,11,'+edge*(groove?.17:.61+rand()*.37)+')'
  c.fillRect(x,0,1,128)
 }
 for(let i=0;i<220;i++){
  c.fillStyle='rgba(6,6,7,.38)';c.fillRect(rand()*126,rand()*128,2,rand()*24)
 }
})
const markLimit=1280
const rubber=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tread,side:T.DoubleSide,transparent:true,opacity:.89,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),markLimit)
const chips=Array.from({length:320},()=>({birth:-1,p:new V(),v:new V(),length:0}))
const debris=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),chips.length)
debris.frustumCulled=false;debris.visible=false;debris.instanceMatrix.setUsage(T.DynamicDrawUsage)
world.add(debris)
let chipIndex=0
const chipColor=new T.Color()
function scatter(wheel,f,intensity){
 const speed=clamp(me.v/76,0,1),axis=side(dir(me.s)),forward=dir(me.s)
 const count=Math.floor((1+speed*8)*intensity+rand())
 for(let i=0;i<count;i++){
  const p=chips[chipIndex++%chips.length]
  p.birth=time;p.spin=rand()*6.28;p.p.copy(wheel);p.life=.19+.31*rand();p.length=.024+speed*.052*rand()
  p.v.copy(forward).multiplyScalar(me.v*(.17+rand()*.53)-3)
  p.v.addScaledVector(axis,slide*.48+f*(.6+rand()*(2+speed*3)))
  p.v.y+=.52+rand()*(1.2+speed*2.6)
  p.color=wet?0xbce4ff:surfaceSlip>.25?[0xaca394,0xcfb589,0xed9357,0xf8fcff,0x7a7780,0x897044][track]:rand()<.72?0x19181b:0xa9a49b
 }
}
function updateDebris(){
 let n=0
 for(let p of chips){
  const age=time-p.birth
  if(p.birth<0||age<0||age>=p.life)continue
  prop.position.copy(p.p).addScaledVector(p.v,age);prop.position.y-=6*age*age
  prop.rotation.set(age*17,p.spin,age*10)
  const scale=p.length*(1-age/p.life)
  prop.scale.set(scale,scale*.55,scale*(wet?3:1.7));prop.updateMatrix()
  debris.setColorAt(n,chipColor.set(p.color));debris.setMatrixAt(n++,prop.matrix)
 }
 debris.visible=!!n;debris.count=n
 if(n){debris.instanceMatrix.needsUpdate=debris.instanceColor.needsUpdate=true}
}

rubber.instanceMatrix.setUsage(T.DynamicDrawUsage);rubber.frustumCulled=false;world.add(rubber)
let puff=0,emitted=-1,mcount=0,lastPath=null
function resetHandling(){
 resetPress();stuntSpin=null;spinAngle=0;launchYaw=0;$('knockdown').hidden=true
 crashLeft=crashCooldown=flipSide=flipStart=flipFrom=landingPulse=chipIndex=0
 autoSide=-1;slow=1;finishShot=null;paper.visible=false;debris.visible=false
 chips.forEach(p=>p.birth=-1)
 $('victory').hidden=$('crashFx').hidden=$('flipControls').hidden=true
 landingUntil=-5;jumpPower=emptyLatch=false;draft=wheelAngle=heading=spinRate=longitudinal=surfaceSlip=0;reverse=false;steerNote=-10;approach=recommended=150;lastHit=-10;sparkStart=-2;ruined=false;
 throttle=steering=lean=yaw=pitch=tireSlip=pedal=impact=0
 gate=1;remaining=limit*.24;emitted=-1;lastPath=null;mcount=rubber.count=0
 smoke.forEach(p=>p.visible=false);resetRivals()
 $('results').hidden=true;$('options').hidden=true
}
function particles(){
 let spray=wet?me.v/130:0,amt=Math.max(tireSlip,spray,surfaceSlip*Math.min(.75,me.v/58))
 if(time-emitted>.025&&state==='run'&&me.damage>58&&!air){
   let exhaust=smoke[puff++%smoke.length]
   exhaust.origin=at(me.s+1.45,me.x,.72);exhaust.birth=time;exhaust.visible=true
   exhaust.material.color.set(0x424752);exhaust.strength=(me.damage-48)*.012
   exhaust.wind=dir(me.s).multiplyScalar(me.v*.21).add(new V(rand()-.5,1.2,rand()-.5))
   exhaust.spin=rand()*2
   if(amt<=.13)emitted=time
 }
 if(amt>.13&&time-emitted>=.016&&state==='run'&&!air&&!lift&&me.v>3){
  emitted=time
  let trail=[]
  for(let f of [-1,1]){
   let p=smoke[puff++%smoke.length],rear=lineup[kind][6]*.31,offset=f*lineup[kind][7]*.411
   const bodyYaw=yaw+spinAngle
   let x=me.x+offset*Math.cos(bodyYaw)-rear*Math.sin(bodyYaw)
   let wheel=surfaceAt(me.s-rear*Math.cos(bodyYaw)-offset*Math.sin(bodyYaw),x,.046)
   trail.push(wheel)
   scatter(wheel,f,amt)
   p.origin=wheel.clone();p.birth=time;p.visible=true;p.strength=amt
   p.material.color.set(wet?0x9fb9ce:surfaceSlip>.25?[0xb6b4af,0xd6c4aa,0xe3a16e,0xffffff,0xb6b4af,0xbba278][track]:track?0xe0d9cd:0xabb4ce)
   p.wind=dir(me.s).multiplyScalar(me.v*.18).addScaledVector(side(dir(me.s)),f*(.8+rand()*2)+slide*.27)
   p.spin=(rand()-.5)*5
  }
  if(lastPath&&tireSlip>.45){
   for(let i=0;i<2;i++){
    let o=new T.Object3D(),len=lastPath[i].distanceTo(trail[i]);if(len<.08||len>10)continue
    o.position.lerpVectors(lastPath[i],trail[i],.5);o.lookAt(trail[i]);o.scale.set(.18+.18*tireSlip,1,len+.04);o.updateMatrix()
    rubber.setMatrixAt(mcount++%markLimit,o.matrix);rubber.count=Math.min(markLimit,mcount)
   }
   rubber.instanceMatrix.needsUpdate=true
  }
  lastPath=tireSlip>.45?trail:null
 }else if(amt<=.13||lift)lastPath=null
 for(let p of smoke)if(p.visible){
  let age=time-p.birth;p.visible=age<.91&&age>=0&&state!=='menu'
  p.position.copy(p.origin).addScaledVector(p.wind,age);p.position.y+=.18+age*1.46
  p.material.rotation=age*p.spin
  p.scale.setScalar(.62+p.strength*.51+age*(3.1+3.6*p.strength));p.material.opacity=Math.max(0,p.strength*.88*(1-age/.91)**2)
 }}
let hiss,skid,engineFilter,sub
function initSound(){
 sub=audio.createOscillator();sub.type='sawtooth';engineFilter=audio.createBiquadFilter();engineFilter.frequency.value=350;sub.connect(engineFilter);engineFilter.connect(gain);sub.start()
 let noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),v=noise.getChannelData(0)
 for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
 let src=audio.createBufferSource();src.buffer=noise;src.loop=true;skid=audio.createBiquadFilter();skid.type='bandpass';hiss=audio.createGain();hiss.gain.value=0;src.connect(skid);skid.connect(hiss);hiss.connect(audio.destination);src.start()
}
function sound(){
 if(!audio)return
 const now=audio.currentTime,active=!muted&&state==='run'
 const [idle,peak,harmonic,wave,filter]=voices[kind],electric=wave==='sine'
 const ratio=me.v/Math.max(maxV,1),band=ratio*6.25
 const rev=electric?ratio:Math.min(1,(band<1?band*.72:.47+.38*(band%1))+.075*throttle+.06*thrust)
 const rpm=idle*(1+rev*(peak-1))*(.42+.58*slow)
 gain.gain.setTargetAtTime(active?.017+throttle*.029:0,now,.045)
 tone.frequency.setTargetAtTime(rpm*harmonic,now,.055)
 sub.frequency.setTargetAtTime(rpm,now,.047)
 engineFilter.frequency.setTargetAtTime(filter*(.52+rev+throttle*.26),now,.038)
 hiss.gain.setTargetAtTime(active?.13*tireSlip+.08*thrust+impact*.2+me.v*.00033:0,now,.03)
 skid.frequency.setTargetAtTime(impact>.25?140:tireSlip>.4?1050+me.v*10+Math.abs(slide)*22:610,now,.02)
}
function chime(freq,end){
if(!audio||muted)return
let osc=audio.createOscillator(),vol=audio.createGain(),now=audio.currentTime
osc.connect(vol);vol.connect(audio.destination);osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(end,now+.19);vol.gain.setValueAtTime(.075,now);vol.gain.exponentialRampToValueAtTime(.001,now+.24);osc.start();osc.stop(now+.25)}

function draw(t){
 let garage=state==='menu'
 if(garage){
  if(me.g.parent!==stage)stage.add(me.g)
  lift=tilt=roll=air=0;me.s=0;boost=false;thrust=0;me.x=0;me.v=slide=0
 }else{
  if(me.g.parent!==world)world.add(me.g)
  if(state==='celebrate'){smoke.forEach(p=>p.visible=false);debris.visible=sparks.visible=false}
  else{particles();updateDebris();sparkFrame();mapFrame();healthDisplay()}
  for(let c of cells){if(c.strip)continue;c.core.position.y=1.3+.15*Math.sin(t*4+c.s);c.core.rotation.y=t*2+c.s}
 }
 cars.forEach((a,i)=>{
  a.g.visible=!i||(!garage&&(!race||a.remote)&&(!a.wreck||time-a.wreck.at<.92)&&state!=='celebrate'&&(mode===0||mode===4)&&Math.abs(wrap(a.s-me.s+L/2)-L/2)<330)
  if(!a.g.visible)return
  const y=i?a.lift||0:lift
  if(garage){a.g.position.set(0,0,0);a.g.rotation.set(0,0,0)}
  else{
   a.g.position.copy(surfaceAt(a.s,a.x,.006));a.g.lookAt(surfaceAt(a.s+2,a.x,.006));a.g.position.y+=y
   a.g.rotateY(a.twist||0)
   if(!i){
    const carry=air?launchYaw*(1-ease((flight-air)/.24)):0
    a.g.rotateY(yaw+spinAngle+carry);a.g.rotateX(tilt)
    // Rotate the chassis about its mass center during a jump.
    if(air)a.g.translateY(.58)
    a.g.rotateZ(roll)
    if(air)a.g.translateY(-.58)
   }
   else{
    if(race){a.g.rotateY(a.remoteYaw||0);a.g.translateY(.58);a.g.rotateZ(a.roll||0);a.g.translateY(-.58)}
    else if(a.wreck)crashPose(a)
    else{a.g.rotateX(a.tilt||0);a.g.rotateY(Math.atan2(a.lat,Math.max(15,a.v)))}
    if(!race&&a.air){a.g.translateY(.58);a.g.rotateZ(a.roll);a.g.translateY(-.58)}
   }
  }
  a.rig.rotation.x=garage||i?0:pitch;a.rig.rotation.z=garage||i?0:lean
  a.shadow.visible=y<.12&&!a.wreck
  for(let w of a.wheels){w.rotation.x=a.s/.36;w.rotation.y=w.position.z>0?(garage?-.17:i?0:clamp(wheelAngle-angleWrap(yaw-heading)*.42,-.62,.62)):0}
  let br=i?a.brake||0:garage?0:pedal
  a.tail.color.setRGB(.7+br*.3,.006+br*.22,.018+br*.08)
  for(let p of a.lamps)p.material.opacity=.38+br*.62
 })
 let s=me.s,x=me.x
 if(garage){
  let portrait=camera.aspect<1,d=Math.min(10,Math.max(6.8,13.7/camera.aspect))
  let angle=orbit+(drag===null?.12*Math.sin(Math.max(0,t-orbitTime/1000)*.32):0)
  camera.position.set(d*Math.sin(angle),1.33,d*Math.cos(angle));camera.lookAt(0,.64,0)
  camera.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.155,innerHeight*(portrait?.27:.025),innerWidth,innerHeight)
 }else{
  const u=road.material.uniforms;u.stopLamp.value=pedal;u.driver.value.copy(me.g.position);u.heading.value.copy(me.g.getWorldDirection(new V()))
  if(terrain.userData.rotors)for(let rotor of terrain.userData.rotors)rotor.rotation.z=t*.6
  if(terrain.userData.water)terrain.userData.water.uniforms.clock.value=t
  camera.clearViewOffset()
  let chase=air||lift||stuntSpin?0:view,back=[6.48,10,-1.81][chase]+lift*.43+thrust*.32
  const jitter=impact*.085*Math.sin(t*92),lead=chase===2?0:slide*.042
  const cameraHeight=[2.19,4.45,1.24][chase]+lift*.86+pedal*.14+jitter
  camera.position.copy(surfaceAt(s-back,x-lead+jitter,cameraHeight))
  camera.lookAt(surfaceAt(s+13,x*.82+lead,.39+lift*.61))
  if(!$('assist').checked){
   const fwd=dir(s),axis=side(fwd),look=fwd.multiplyScalar(Math.cos(yaw)).addScaledVector(axis,Math.sin(yaw)).normalize()
   const pivot=surfaceAt(s,x)
   camera.position.copy(pivot).addScaledVector(look,-back);camera.position.y+=cameraHeight
   camera.lookAt(pivot.addScaledVector(look,13).add(new V(0,.39+lift*.61,0)))
  }
  if(air&&state!=='celebrate'){
   // Track the center of the rotating car. Keep the horizon independent of its roll.
   const k=Math.sin(Math.PI*air/flight)**2
   const center=surfaceAt(s,x,lift+.64)
   const offset=dir(s).multiplyScalar(-Math.cos(yaw)).addScaledVector(side(dir(s)),-Math.sin(yaw))
   const follow=center.clone().addScaledVector(offset,Math.max(6.85,3.5/camera.aspect))
   follow.y=center.y+1.08
   camera.position.lerp(follow,k)
   const aim=center.clone().add(new V(0,.34,0))
   const q=camera.quaternion.clone()
   camera.lookAt(aim)
   camera.quaternion.copy(q.slerp(camera.quaternion,k))
  }
  if(stuntSpin&&!air){
   const arc=Math.sin(Math.PI*stuntSpin.age/stuntSpin.duration)
   camera.translateZ(arc*1.15);camera.position.y+=.53*arc
   camera.rotateZ(-stuntSpin.side*.038*arc)
  }
  camera.rotateZ(slide*.0024+lean*.25)
  $('crashFx').hidden=slow>.99
  $('crashFx').style.opacity=String(1-slow)
  if(state==='celebrate')finishCamera()
  else if(chase!==2){
   if(slow<1){
    const k=1-slow
    camera.translateX(crashSide*1.58*k)
    camera.lookAt(surfaceAt(s+13*(1-k),x,.48+lift))
    camera.rotateZ(.072*k*crashSide)
   }
   camera.position.y-=landingPulse*.21
  }
  $('surface').textContent=wantGearHint()?'STOP BEFORE REVERSE':reverse?'REVERSE':longitudinal<-2?'WRONG WAY':surfaceSlip>.12?terrainTypes[track]+' • OFF ROAD':time<steerNote?($('assist').checked?'ASSIST ON':'FREE STEERING'):!$('assist').checked?'FREE STEERING':''
  jumpHUD()
  $('stunt').textContent=time<0?'':stuntSpin?'DRIFT '+(stuntSpin.side>0?'↶ ':'↷ ')+Math.round(Math.abs(spinAngle)*180/Math.PI)+'°':air?(flipSide?flipName(flipSide)+'   '+Math.round(Math.abs(roll)*180/Math.PI)+'°':(flight-air).toFixed(1)+' s AIRTIME'):streak?'DRIFT  '+Math.floor(streak)+' M':until>time?notice:''
  $('msg').textContent=time<0?Math.ceil(-time):time<.8?'GO':''
  let title=mode===5?'SPLIT '+gate+' / 5 · '+Math.max(0,Math.ceil((gate*L/5-s)))+' M':mode===2?'FREE RIDE':(mode===0||mode===4?'P'+rank+' / 6 &nbsp; ':'')+'LAP '+(1+Math.max(0,Math.floor(s/L)))+' / '+(mode===0?3:1)
  if(race)title='P'+rank+' / '+race.members.length+' &nbsp; LAP '+Math.min(race.cfg.laps,1+Math.max(0,Math.floor(s/L)))+' / '+race.cfg.laps
  $('info').innerHTML=title+'<small>'+clock(Math.max(0,mode===5?remaining:time))+' • '+score+' PTS'+(muted?' • MUTED':'')+'</small>'
  $('speed').innerHTML=Math.round(me.v*3.6)+'<small>KM/H &nbsp; • &nbsp; '+(reverse?'R':(kind===7||kind===12)?'EV':'G'+(1+Math.floor(me.v/13)))+'</small>'
  $('bar').value=wrap(s)/L
  $('brakes').textContent=pedal>.3?'BRAKING':longitudinal>0&&me.v>approach-5&&me.v>recommended+2?'TURN • '+Math.round(recommended*3.6)+' KM/H':''
 }
 rain.position.copy(camera.position);rain.position.y-=12+t*15%4
 sound();display(t,garage)
}
$('again').onclick=start
$('home').onclick=()=>$('results').hidden=true
$('advance').onclick=()=>{round=save.champ;chooseTab(1);$('results').hidden=true}
boot();showMenu('menu');$('loading').hidden=true
let last=performance.now()
function frame(t){
 sampleController()
 const elapsed=clamp((t-last)/1000,0,.1);last=t
 if(state==='celebrate')advanceVictory(elapsed)
 if(race)net.beforeFrame()
 slow=race?1:cinematicRate(elapsed)
 let dt=elapsed*slow
 while(dt>0&&state==='run'){const h=Math.min(dt,1/120);step(h);dt-=h}
 draw(t/1000);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
