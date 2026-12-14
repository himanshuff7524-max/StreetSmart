// Model dimensions and driving setups: name, class, speed (m/s), acceleration,
// tire grip, brake force, wheelbase-to-body proportions, factory finish.
const lineup=[
 ['Strada V12','Grand tourer',78,15,1,1,4.36,2.24,'#ed263b'],
 ['Tempest GT','Club sport',73,17,1.09,1.09,4.42,2.14,'#205aff'],
 ['Vector RS','GT endurance',81,14,1.12,1.1,4.71,2.08,'#ff6922'],
 ['Titan 68','Muscle',77,18,.89,.92,4.85,2.06,'#8d929b'],
 ['Kaze S','Drift coupe',71,17,.98,.99,4.41,1.99,'#ff671f'],
 ['Eclipse HX','Track prototype',87,14,1.05,1.06,4.9,2.15,'#5f6873'],
 ['Viperion R','Widebody',80,16,.97,.98,4.35,2.12,'#95e827'],
 ['Ion E','Electric',76,21,1.03,1.14,4.62,2.07,'#eceff2'],
 ['Terra B','Rally',69,18,1.17,1.17,4.08,1.96,'#f52e35'],
 ['Aurelia 62','Vintage GT',67,12,.94,.9,4.37,1.78,'#a61326'],
 ['Nova 84','Retro wedge',73,14,1.02,.98,4.23,1.98,'#eef1f6'],
 ['Spectre 96','Analog exotic',80,15,1.04,1,4.64,2.05,'#d3dbe0'],
 ['Nyx Zero','Neon electric',84,19,1.01,1.08,4.59,2.14,'#18141b'],
 ['Shinobi R','Street tuner',75,17,1.06,1.03,4.56,1.96,'#594880'],
 ['Rosso X','Mid-engine',82,16,1.07,1.04,4.61,2.03,'#cd1536'],
 ['Comet SV','Supercar',85,15,1.03,1.01,4.68,2.14,'#ff601a'],
 ['Solstice','Aero sport',79,18,1.08,1.07,4.48,2.06,'#ffc02a'],
 ['Falcon 67','Fastback',71,16,.92,.88,4.74,1.9,'#1b3929'],
 ['Aero F1','Open wheel',91,20,1.21,1.22,5.12,1.99,'#bb2235'],
 ['Orchid SX','Drift special',74,17,.96,1.06,4.38,2.03,'#ae7bd8']
]
function decodeBuffer(s,Type){
 const bytes=atob(s),data=new Uint8Array(bytes.length)
 for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i)
 return new Type(data.buffer)
}
const garages=[]
function getModel(id,independent=false){
 if(!independent&&garages[id])return garages[id]
 const root=new T.Group(), wheels=[],tail=unlit(0xe30921),rig=new T.Group()
 root.add(rig)
 let body,paint
 if(!id){
  paint=new T.MeshPhysicalMaterial({color:lineup[0][8],metalness:.45,roughness:.21,clearcoat:1,clearcoatRoughness:.09})
  const carbon=mat(0x10141b),metal=mat(0x505964),rubber=mat(0x131419),chrome=mat(0xc0c6d0)
  metal.metalness=.75;metal.roughness=.33;chrome.metalness=.93;chrome.roughness=.16
  const glass=new T.MeshPhysicalMaterial({color:0x172637,metalness:.46,roughness:.07,clearcoat:1,opacity:.78,transparent:true,depthWrite:false})
  const materials=[metal,glass,carbon,carbon,rubber,chrome,mat(0x912024),carbon,carbon,carbon,carbon,paint,tail,tail,unlit(0xe7faff),chrome,mat(0xf44519),metal,rubber,rubber,chrome,carbon]
  materials[28]=carbon
  for(let m of new Set(materials.filter(Boolean))){m.vertexColors=true;m.side=T.DoubleSide}
  let nodes=concept.centers.map((v,i)=>{
   if(!i)return rig
   let wheel=new T.Group();wheel.position.set(...v);wheel.rotation.order='YXZ';wheels.push(wheel);root.add(wheel);return wheel})
  for(let [key,node,v,ix] of concept.data){
   let data=decodeBuffer(v,Int16Array),geo=new T.BufferGeometry(),p=[],n=[],c=[]
   for(let j=0;j<data.length;j+=7){
    let l=data[j+6]/32767
    p.push(data[j]/10000,data[j+1]/10000,data[j+2]/10000)
    n.push(data[j+3]/32767,data[j+4]/32767,data[j+5]/32767);c.push(l,l,l)
   }
   for(let [key,values] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(values,3))
   geo.setIndex(new T.BufferAttribute(decodeBuffer(ix,Uint16Array),1))
   let obj=mesh(nodes[node],geo,materials[key])
   if(key===11)body=obj
  }
  root.position.set(0,-.021,-.235)
 }else{
  const src=fleet[id-1],geo=new T.BufferGeometry()
  for(let [k,name] of ['position','normal','uv'].entries())geo.setAttribute(name,new T.BufferAttribute(decodeBuffer(src[k],Float32Array),k===2?2:3))
  geo.setIndex(new T.BufferAttribute(decodeBuffer(src[3],Uint32Array),1))
  geo.computeBoundingBox()
  const size=geo.boundingBox.getSize(new V()),center=geo.boundingBox.getCenter(new V())
  geo.translate(-center.x,-geo.boundingBox.min.y,-center.z)
  const length=lineup[id][6],width=lineup[id][7]
  geo.scale(width/size.x,[0,1.2,1.28,1.41,1.31,1.13,1.22,1.16,1.54,1.3,1.12,1.19,1.17,1.31,1.22,1.15,1.18,1.34,1.06,1.31][id]/size.y,length/size.z)
  function map(k){
   const tex=new T.TextureLoader().load('data:image/jpeg;base64,'+src[k])
   tex.flipY=false;tex.anisotropy=4
   if(k===4)tex.colorSpace=T.SRGBColorSpace
   return tex
  }
  const orm=map(5)
  paint=new T.MeshPhysicalMaterial({map:map(4),normalMap:map(6),normalScale:new T.Vector2(.62,.62),metalnessMap:orm,roughnessMap:orm,metalness:.68,roughness:.82,clearcoat:.66,clearcoatRoughness:.17})
  // Exclude the wheel wells and glass from paint using the local body shape.
  const points=geo.attributes.position,normals=geo.attributes.normal,zone=new Float32Array(points.count)
  geo.computeBoundingBox()
  const roof=geo.boundingBox.max.y
  for(let i=0;i<zone.length;i++){
   let x=Math.abs(points.getX(i))/width,y=points.getY(i),z=points.getZ(i)/length
   let wheel=x>.32&&Math.hypot((Math.abs(z)-.304)*length,y-.345)<.39
   let glass=id!==18&&Math.abs(z)<.252&&y>roof*.651&&y<roof*.945&&normals.getY(i)<.87
   zone[i]=wheel||glass||y<.105?0:1
  }
  geo.setAttribute('paintZone',new T.BufferAttribute(zone,1))
  // Remap the body pigment, retaining dark rubber, graphics and glass.
  paint.userData.finish=new T.Color(lineup[id][8]);paint.userData.change={value:0}
  paint.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float paintZone; varying float vZone;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZone=paintZone;')
   shader.uniforms.deep={value:[5,12,13,17,18].includes(id)?1:0}
   shader.uniforms.finish={value:paint.userData.finish};shader.uniforms.change=paint.userData.change
   shader.fragmentShader='varying float vZone; uniform vec3 finish; uniform float change,deep;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float peak=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
   float chroma=peak-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
   float mask=mix(smoothstep(.009,.085,peak),smoothstep(.001,.009,peak),deep)*smoothstep(.14,.85,vZone);
   float shade=mix(.43+.68*peak,.58+.6*sqrt(peak),deep);
   diffuseColor.rgb=mix(diffuseColor.rgb,finish*shade,mask*change);`)
  }
  body=mesh(rig,geo,paint)
  // Fit custom running lights to the rear fascia of each shell.
  const ray=new T.Raycaster(),height=[0,.68,.64,.78,.72,.55,.63,.69,.71,.64,.62,.62,.56,.69,.68,.61,.65,.72,.44,.66][id]
  for(let side of [-1,1]){
   let points=[]
   for(let i=0;i<=12;i++){
    let x=side*width*(.12+.263*i/12),y=height+.05*(i/12)**2
    ray.set(new V(x,y,-3),new V(0,0,1))
    let hit=ray.intersectObject(body,false)[0]
    if(hit&&hit.point.z<-length*.32)points.push(hit.point.add(new V(0,0,-.024)))
   }
   if(points.length>2)mesh(rig,new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.018,6,false),tail)
  }
 }
 const shadow=mesh(root,new T.PlaneGeometry(3.15,5.9),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,id?.017:.04,0)
 shadow.rotation.x=-Math.PI/2
 const lamps=[]
 for(let f of [-1,1]){
  let light=new T.Sprite(new T.SpriteMaterial({map:glint,color:0xff1228,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  light.position.set(f*.63,id?.66:.95,id?-lineup[id][6]*.5:-1.65)
  light.scale.set(1.18,.49,1);rig.add(light);lamps.push(light)
 }
 const model={root,rig,body,wheels,paint,tail,lamps,shadow,independent}
 if(!independent)garages[id]=model
 return model
}
function setCar(a,id,independent=false){
 if(a.modelId===id&&a.root.parent===a.g&&!!a.independent===independent)return
 if(a.root)a.g.remove(a.root)
 if(a.independent){
  a.root.traverse(o=>{if(!o.isSprite&&o.geometry!==cube)o.geometry?.dispose();o.material?.dispose()})
  for(let tex of [a.paint.map,a.paint.normalMap,a.paint.roughnessMap])tex?.dispose()
 }
 Object.assign(a,getModel(id,independent));a.modelId=id;a.g.add(a.root)
}
function paintCar(hex,car=me,id=kind,style=coats[id]){
 const color=hex||lineup[id][8]
 if(!id)car.paint.color.set(color)
 else{car.paint.userData.finish.set(color);car.paint.userData.change.value=hex?1:0}
 car.paint.clearcoat=[.84,.23,1][style]
 car.paint.clearcoatRoughness=[.115,.61,.19][style]
 car.paint.roughness=(id?[.82,1,.65]:[.21,.64,.27])[style]
 car.paint.metalness=[id?.68:.45,.22,.92][style]
}
