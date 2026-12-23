const T=THREE,scene=new T.Scene(),camera=new T.OrthographicCamera(-1.62,1.62,1.62,-1.62,.1,50),cube=new T.Group()
camera.position.z=9
scene.add(cube,new T.HemisphereLight(0xfffbee,0xffbe95,1.8))
const sun=new T.DirectionalLight(0xfff9ed,2.4)
sun.position.set(-3,5,4);scene.add(sun)
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(420,420,false)}catch{}
const geo=new T.BoxGeometry(2,2,2,20,20,20),pos=geo.attributes.position
for(let i=0;i<pos.count;i++){
 let p=new T.Vector3().fromBufferAttribute(pos,i),a=p.clone().clampScalar(-.79,.79)
 p.sub(a).setLength(.21).add(a);pos.setXYZ(i,p.x,p.y,p.z)
}
geo.computeVertexNormals()
const faceRot=[[0,0],[0,Math.PI/2],[-Math.PI/2,0],[Math.PI/2,0],[0,-Math.PI/2],[0,Math.PI]]
const seams=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.87,1.87,1.87)),new T.LineBasicMaterial({transparent:true,color:0xffed94,depthTest:false}))
seams.renderOrder=2;scene.add(seams)
let skin=-1,faces=[]
function paint(id,n){
 let c=document.createElement('canvas');c.width=c.height=256
 let b=c.getContext('2d'),g=b.createLinearGradient(0,0,160,256)
 g.addColorStop(0,id===7?'#ebadff':items[id].color);g.addColorStop(1,['#eed4a6','#ffcb95','#284446','#6eaedc','#221934','#e68b11','#131334','#68b9ff'][id])
 b.fillStyle=g;b.fillRect(0,0,256,256)
 for(let i=0;i<45;i++){
 let x=i*71%256,y=i*i*13%256
 b.fillStyle=b.strokeStyle=['#fff2','#fffb','#bcfa74','#fffa','#ff712d','#ffefa7','#fff','#fffa'][id]
 b.beginPath()
 if(id===4||id===3){b.moveTo(x,y);b.lineTo(x-15,y+23);b.lineTo(x+5,y+19);b.lineTo(x-9,y+41);b.lineWidth=2;b.stroke()}
 else{b.ellipse(x,y,id===2?10:2+i%3,2,i,0,7);b.fill()}
 }
 for(let j of ['','4','08','048','0268','02468','023568'][n]){
 let x=53+j%3*75,y=53+Math.floor(j/3)*75
 b.fillStyle=[2,4,6].includes(id)?'#fff6cb':'#242039'
 b.beginPath();b.roundRect(x-23,y-23,46,46,id===3?9:23);b.fill()
 b.strokeStyle='#ffffff88';b.lineWidth=3;b.stroke()
 }
 return c
}
function mount(id,n){
 if(id!==skin){
 skin=id
 cube.children.slice(0,6).forEach(m=>{m.material.map.dispose();m.material.dispose();if(m.geometry!==geo)m.geometry.dispose()});cube.clear()
 faces=faceRot.map(([x,y],i)=>{
 let canvas=paint(id,i+1),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 let mat=new T.MeshStandardMaterial({map,roughness:id===5?.2:.52,metalness:id===5?.36:0,transparent:id===3,opacity:id===3?.94:1})
 let panel=new T.Mesh(new T.PlaneGeometry(1.96,1.96),mat)
 panel.rotation.set(x,y,0);cube.add(panel);return canvas
 })
 cube.add(new T.Mesh(geo,[2,5,3,4,1,6].map(k=>cube.children[k-1].material)))
 }
 document.querySelector('#die').replaceChildren(renderer?.domElement||faces[n-1])
 pose(n)
}
function pose(n,t=1,split=0,glow=0){
 window.lastFace=n
 let [x,y]=faceRot[n-1],u=(1-t)**2
 cube.rotation.set(.28+u*12,.34+u*18,-.1+u*6)
 cube.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(x,y,0)).invert())
 cube.position.y=Math.abs(Math.sin(t*3*Math.PI))*(1-t)*.67
 cube.scale.setScalar(.89-split*.33)
 cube.children.forEach((m,i)=>{
 if(i===6)m.visible=!split
 else{m.visible=!!split;m.position.set(0,0,1+split*2).applyQuaternion(m.quaternion)}
 })
 seams.visible=glow>0
 if(glow){
 seams.material.opacity=glow
 seams.position.copy(cube.position);seams.quaternion.copy(cube.quaternion);seams.scale.copy(cube.scale)
 }
 if(renderer)renderer.render(scene,camera)
 else faces[n-1].style.transform='rotate('+u*720+'deg) scale(.55)'
}

