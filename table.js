// Bake a lit circular table once per viewport size using the dice WebGL context.
const table=document.createElement('canvas')
table.id='table'
document.body.prepend(table)
function tabletop(){
 if(!renderer)return
 const w=innerWidth,h=innerHeight,r=Math.min(1.4,devicePixelRatio,2048/Math.max(w,h))
 const room=new T.Scene(),cam=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,1,10000)
 cam.position.set(0,3600,2700);cam.lookAt(0,0,0)
 const radius=Math.max(w*.62,h*.69)
 const top=new T.Group()
 top.position.z=(radius*.8-h*.43)/.8
 room.add(top,sun.clone(),new T.HemisphereLight(0xfff3df,0x713742,1.6))
 function ring(inner,outer,y,material){
 let mesh=new T.Mesh(new T.RingGeometry(inner*radius,outer*radius,200),material)
 mesh.rotation.x=-Math.PI/2;mesh.position.y=y;top.add(mesh)
 }
 const grain=new T.ShaderMaterial({
 vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;
 void main(){
 float a=atan(p.y,p.x),r=length(p);
 float band=sin(r*720.+sin(a*16.)*1.8+sin(a*43.+r*74.)*.54);
 float bevel=sin(clamp((r-.936)*49.,0.,3.14));
 vec3 wood=mix(vec3(.47,.22,.18),vec3(.87,.54,.30),.55*bevel+.17*band+.17*p.y);
 if(abs(r-.949)<.002||r>.996)wood=vec3(.98,.77,.46);
 gl_FragColor=vec4(wood,1.);
 }`})
 ring(0,1,0,grain)
 const felt=new T.ShaderMaterial({
 vertexShader:grain.vertexShader,
 fragmentShader:`varying vec2 p;
 void main(){
 float r=length(p),a=atan(p.y,p.x);
 float thread=sin((p.x+p.y)*950.)*sin((p.y-p.x)*880.);
 vec3 cloth=mix(vec3(.045,.215,.263),vec3(.14,.525,.46),1.-smoothstep(.08,1.,length(p-vec2(-.11,.2))));
 cloth+=.012*thread-.07*smoothstep(.946,1.,r);
 if(abs(r-.968)<.0016&&sin(a*350.)>-.17)cloth+=vec3(.29,.23,.10);
 gl_FragColor=vec4(cloth,1.);
 }`})
 ring(0,.935,2,felt)
 const lip=new T.Mesh(new T.TorusGeometry(radius*.935,Math.max(2,radius*.004),12,200),new T.MeshStandardMaterial({color:0xffbc66,metalness:.21}))
 lip.rotation.x=Math.PI/2;lip.position.y=3;top.add(lip)
 renderer.setSize(w*r,h*r,false);renderer.render(room,cam)
 table.width=w*r;table.height=h*r
 table.getContext('2d').drawImage(renderer.domElement,0,0)
 top.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
 renderer.setSize(420,420,false)
 document.documentElement.classList.add('lit')
 if(cube.children.length)pose(window.lastFace||1)
}
let resizing
window.addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(tabletop,180)})
tabletop()
