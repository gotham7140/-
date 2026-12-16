const $=id=>document.getElementById(id),sections=[...document.querySelectorAll('section')],nav=[...document.querySelectorAll('nav button')],reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const recipes=[[1,1,1,2,2],[1,1,1,1,1],[0,0,0,3,2]],titles=['Двойной смэш','Классик','Тройной чеддер'],ingredients=['Красный лук','Томаты','Салат','Чеддер','Говяжья котлета']
let custom=recipes[0].slice(),cart=[],openLayers=true,ready=false,rotation=0,aim=0,progress=0,prev=-10
const total=(a,w=false)=>a.reduce((s,n,i)=>s+n*(w?[10,35,15,20,110]:[10,30,20,45,145])[i],w?100:150),price=a=>total(a)+' ₽'
function go(i){if(i===2){openLayers=false;$('toggle').textContent="Разобрать бургер"}if(i===1){openLayers=true;$('toggle').textContent='Собрать бургер'}window.scrollTo({top:sections.slice(0,i).reduce((s,e)=>s+e.offsetHeight,0),behavior:reduced?'instant':'smooth'});wake()}
nav.forEach((b,i)=>b.onclick=()=>go(i))
function flip(){openLayers=!openLayers;$('toggle').textContent=openLayers?'Собрать бургер':'Разобрать бургер';wake()}
let changing=null
function adjust(i,d){
 const from=custom.slice()
 custom[i]=Math.max(i===4?1:0,Math.min([1,1,1,3,3][i],custom[i]+d))
 if(!reduced)changing={from,start:performance.now()}
 update()
}
function named(a){return titles[recipes.findIndex(r=>String(r)===String(a))]||'Свой бургер'}
const cost=(a,meal)=>total(a)+(meal?210:0)
function update(){
$('recipe').textContent=named(custom);$('base').textContent=price(custom);$('boxprice').textContent=cost(custom,true)+' ₽'
$('options').innerHTML=ingredients.map((v,i)=>'<div class=row>'+v+qty(custom[i],'adjust',i,i===4?1:0,[1,1,1,3,3][i])+'</div>').join('')
$('sum').textContent=price(custom);$('mass').textContent=total(custom,true)+' г';prev=-10;wake()}
function qty(n,action,i,min,max){return '<div class=qty><button aria-label="Уменьшить" '+(n<=min?'disabled':'')+' onclick="'+action+'('+i+',-1)">−</button>'+n+'<button aria-label="Увеличить" '+(n>=max?'disabled':'')+' onclick="'+action+'('+i+',1)">+</button></div>'}
const photos=['smash.webp','green.webp','black.webp']
$('cards').innerHTML=recipes.map((a,i)=>'<article><button class="dish" aria-label="Состав · '+titles[i]+'" onclick="custom=recipes['+i+'].slice();update();go(1)"><img src="'+photos[i]+'" alt="'+titles[i]+'"></button><h3>'+titles[i]+'</h3><div class=line><strong>'+price(a)+'</strong><button class=plus aria-label="Добавить в корзину" onclick="add(recipes['+i+'],false,this)">+</button></div><button class=edit onclick="custom=recipes['+i+'].slice();update();go(1)">Изменить состав</button></article>').join('')
try{cart=JSON.parse(localStorage.zhar||'[]')}catch{}
function save(){try{localStorage.zhar=JSON.stringify(cart)}catch{}$('count').textContent=cart.reduce((s,o)=>s+o.n,0)}save()
function add(a,meal=false,button){let item=cart.find(x=>!!x.meal===meal&&String(x.a)===String(a));if(item)item.n++;else cart.push({a:a.slice(),n:1,meal});save();sendToCart(a,meal,button)}
function sendToCart(a,meal,button){
 if(reduced||!button||!button.animate)return basket()
 const target=$('count').getBoundingClientRect()
 const source=button.closest('article')?.querySelector('img')||button.closest('section').querySelector('.meal,#split,#fresh')
 const area=source.getBoundingClientRect()
 const thumb=document.createElement('canvas')
 thumb.width=thumb.height=320;thumb.className='parcel'
 const g=thumb.getContext('2d')
 if(source.tagName==='IMG')g.drawImage(source,0,0,320,320)
 else if(meal){g.fillStyle='#be2817';g.fillRect(10,65,300,190);g.fillStyle='#fff0ce';g.font='italic bold 80px Arial';g.textAlign='center';g.fillText('ЖАР!',160,188)}
 else{const tmp=document.createElement('canvas');tmp.style.cssText='position:fixed;left:-500px;width:320px;height:320px';document.body.append(tmp);draw(tmp,a,0);g.drawImage(tmp,0,0,320,320);tmp.remove()}
 document.body.append(thumb)
 const x=area.left+area.width/2-64,y=area.top+area.height/2-64,tx=target.left+target.width/2-64,ty=target.top+target.height/2-64
 const pose=(x,y,k)=>'translate('+x+'px,'+y+'px) scale('+k+')'
 thumb.animate([{transform:pose(x,y,1.3),opacity:0},{transform:pose(x,y-32,1),opacity:1,offset:.21},{transform:pose(mix(x,tx,.56),mix(y,ty,.75)-35,.66),opacity:1,offset:.62},{transform:pose(tx,ty,.13),opacity:.2}],{duration:680,easing:'ease-in-out'}).onfinish=()=>{thumb.remove();$('count').animate([{scale:1.55},{scale:1}],{duration:300})}
}

function change(i,d){if(!(cart[i].n+=d))cart.splice(i,1);save();basket()}
function detail(a){return a.map((n,i)=>n?ingredients[i]+(n>1?' × '+n:''):'').filter(Boolean).join(', ')}
function basket(){
$('items').innerHTML=cart.length?cart.map(({a,n,meal},i)=>'<div class=row><div>'+(meal?'Комбо · ':'')+named(a)+' · '+cost(a,meal)*n+' ₽<small>'+detail(a)+(meal?' + фри 120 г + кола 0,4 л':'')+'</small></div>'+qty(n,'change',i,0,99)+'</div>').join('')+'<p>Итого <b>'+cart.reduce((s,o)=>s+cost(o.a,o.meal)*o.n,0)+' ₽</b></p><button class=primary onclick="copy(this)">Скопировать заказ</button><small>Демо бургерной. Заказ никуда не отправляется.</small>':'<p>Здесь появятся выбранные бургеры.</p><button class=primary onclick="drawer.close();go(3)">К меню</button>'
if(!$('drawer').open)$('drawer').showModal()}
async function copy(b){let t=cart.map(o=>o.n+' шт. — '+(o.meal?'Комбо с фри 120 г и колой 0,4 л · ':'')+detail(o.a)+' — '+cost(o.a,o.meal)*o.n+' ₽').join('\n');try{await navigator.clipboard.writeText(t);b.textContent='Скопировано'}catch{let el=document.createElement('textarea');el.value=t;b.replaceWith(el);el.select()}}
const textures=Array.from({length:7},(_,i)=>{let im=new Image();im.src=i+'.webp';return im})
// Orthographic software renderer. Sample the texture of each circular cross section by inverse rotation.
function surface(im){
let c=document.createElement('canvas'),w=c.width=im.width,h=c.height=im.height,g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0)
let pixels=new Uint32Array(g.getImageData(0,0,w,h).data.buffer),buf=g.createImageData(w,h),out=new Uint32Array(buf.data.buffer),rows=[]
for(let y=0;y<h;y++){let l=0,r=w-1,j=y*w;while(l<r&&!(pixels[j+l]>>>25))l++;while(r>l&&!(pixels[j+r]>>>25))r--;let m=(r+l)/2,R=(r-l)/2,z=[];for(let x=l;x<=r;x++)z.push(Math.sqrt(Math.max(0,R*R-(x-m)**2)));rows.push([l,r,j,m,z])}
let last=0
return angle=>{if(Math.abs(angle)<.003)return im;if(angle===last)return c
let sn=Math.sin(angle),cs=Math.cos(angle)
for(let [l,r,j,m,z] of rows)for(let x=l;x<=r;x++){let u=Math.round(m+(x-m)*cs-z[x-l]*sn);out[j+x]=pixels[j+Math.min(r,Math.max(l,u))]}
g.putImageData(buf,0,0);last=angle;return c}}
let surfaces=[]
function draw(canvas,a,gap,theta=0,tilt=0,half=null){
let dpr=Math.min(devicePixelRatio,2),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);if(!w||!h)return
if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
let c=canvas.getContext('2d');c.clearRect(0,0,w,h);let layers=[0]
for(let i=0;i<3;i++)if(a[i])layers.push(i+1)
for(let i=0;i<Math.max(a[3],a[4]);i++){if(i<a[3])layers.push(4);if(i<a[4])layers.push(5)}layers.push(6)
const sizes=[286,98,159,153,141,175,189],steps=[211,29,69,67,53,102,189]
const moving=canvas.parentElement?.id==='split'&&changing
const f=moving?ease(unit((performance.now()-moving.start)/430)):1
if(moving&&f===1)changing=null
if(moving){
 const counts=a.map((v,i)=>Math.max(v,moving.from[i]))
 layers=[0,...[1,2,3].filter(n=>counts[n-1])]
 for(let j=0;j<Math.max(counts[3],counts[4]);j++){if(j<counts[3])layers.push(4);if(j<counts[4])layers.push(5)}
 layers.push(6)
}
let y=0,stack=layers.map((n,i)=>{
 let p=y,weight=1
 if(moving&&n>0&&n<6){
  const rank=layers.slice(0,i+1).filter(k=>k===n).length
  weight=mix(Number(rank<=moving.from[n-1]),Number(rank<=a[n-1]),f)
 }
 y+=weight*(n===6?sizes[n]:steps[n]*(1-gap)+(sizes[n]+38)*gap)
 return [n,p,weight]})
let scale=Math.min(w/1040,h/(y+90));c.save();c.translate(w/2,h/2);c.rotate(tilt);c.scale(scale,scale);c.translate(0,-y/2)
for(let i=stack.length-1;i>=0;i--){if(half && (i<4)!==(half==="upper"))continue;let [n,p,weight]=stack[i],dup=layers.indexOf(n)!==i
c.save();c.globalAlpha=weight;c.translate((1-weight)*520,-(1-weight)*130);c.rotate((1-weight)*.13);c.translate((dup?10:0)+(n===4?18:0)+gap*Math.sin(i*2)*22,p);c.rotate(gap*.038*Math.sin(i*3+1));if(dup)c.scale(-1,1)
if(gap<.95){c.shadowColor='rgba(62,16,0,'+(.56*(1-gap))+')';c.shadowBlur=scale*20;c.shadowOffsetY=scale*13}
let width=[1040,985,980,1024,1090,1090,1040][n]
c.drawImage(surfaces[n](theta),-width/2,0,width,sizes[n]);c.restore()}
c.restore()}
for(let id of ['big','split']){
let b=$(id),start,moved;if(id==='split')b.append(document.createElement('canvas'))
b.onpointerdown=e=>{start=e.clientX;moved=false;b.setPointerCapture(e.pointerId)}
b.onpointermove=e=>{if(start==null)return;let dx=e.clientX-start;if(Math.abs(dx)>5)moved=true;aim=Math.max(-.55,Math.min(.55,dx*.003));if(id==='big'){box.style.setProperty('--yaw',(aim*12)+'deg')}wake()}
b.onlostpointercapture=()=>{start=null;aim=0;box.style.setProperty("--yaw","0deg");wake()};b.onclick=e=>{if(!moved||!e.detail){if(id==='big'){custom=recipes[0].slice();update();go(1)}else flip()}moved=false}}
const flying=document.createElement('canvas'),box=document.querySelector('.product'),hero=$('hero')
flying.id='flight';document.body.append(flying)
const unit=n=>Math.min(1,Math.max(0,n)),ease=n=>n*n*(3-2*n),mix=(a,b,t)=>a+(b-a)*t
function moveScene(r){
 let t=unit(r),start=ease(unit(t*2.7)),fade=1-ease(unit((t-.18)*3.3))
 document.body.classList.toggle('past',r>.89)
 if(reduced)return false
 box.style.setProperty('--drop',35*start)
 flying.style.opacity=1
 const lift=ease(unit(t/.32))
 $('fresh').style.transform='translateY('+(-lift*47)+'%)'
 $('fresh').style.opacity=t<.18||t>=.999?1:0
 box.style.setProperty('--air',1-unit(t*10))
 box.style.setProperty('--fade',fade)
 hero.style.setProperty('--label',1-unit(t*5))
 let active=t>=.18&&t<.999
 document.body.classList.toggle('flying',active)
 if(!active)return false
 let b=$('fresh').getBoundingClientRect(),s=$('split').getBoundingClientRect(),panel=$('build').getBoundingClientRect()
 let k=ease(unit((t-.18)/.82)),w=mix(b.width,s.width,k),h=mix(b.height,s.height,k),x=mix(b.left+b.width/2,s.left+s.width/2,k),y=mix(b.top+b.height/2,s.top-panel.top+s.height/2,k)-Math.sin(k*Math.PI)*Math.min(54,innerHeight*.05)
 Object.assign(flying.style,{width:w+'px',height:h+'px',left:x-w/2+'px',top:y-h/2+'px',transform:'none',filter:'drop-shadow(0 '+(8*fade)+'px 8px rgba(62,16,0,'+(.35*fade)+'))'})
 draw(flying,custom,progress,rotation)
 return true
}
let playing=false,trayReady=false
const mealView=document.querySelector('.meal')
const classic=$('classic')
function drawTray(){
 const changed=String(custom)!==String(recipes[0])
 mealView.classList.toggle('modified',changed)
 if(!changed || !classic.naturalWidth)return
 const cv=$('comboBurger'),c=cv.getContext('2d')
 cv.width=560;cv.height=650
 const [onion,tomato,lettuce,cheese,meat]=custom
 let y=580
 c.shadowColor='transparent';c.shadowBlur=12;c.shadowOffsetY=8
 function layer(n,width,height,step){
 c.drawImage(textures[n],280-width/2,y-height,width,height);y-=step
 }
 layer(6,530,155,40);c.shadowColor='#250a0080'
 for(let i=0;i<Math.max(cheese,meat);i++){
 if(i<meat)layer(5,553,145,54)
 if(i<cheese)layer(4,565,125,24)
 }
 if(lettuce)layer(3,550,136,35)
 if(tomato)layer(2,535,126,31)
 if(onion)layer(1,500,91,16)
 // The custom stack uses the dome from the isolated bun, with a soft edge.
 const bh=Math.min(388,y+25)
 c.save()
 c.translate(47,y+24-bh);c.scale(466/597,bh/483)
 c.beginPath();c.moveTo(299,3)
 c.bezierCurveTo(453,3,590,115,593,270)
 c.bezierCurveTo(596,405,450,479,299,480)
 c.bezierCurveTo(128,478,0,391,5,273)
 c.bezierCurveTo(9,124,145,3,299,3);c.closePath()
 c.fillStyle='#834216';c.fill();c.clip()
 c.drawImage(classic,47,5,597,483,0,0,597,483)
 c.restore()
}
classic.addEventListener('load',()=>{if(ready)drawTray()})
const servings=[...mealView.querySelectorAll('.food')]
const ground=[...mealView.querySelectorAll('.shade')]
const cover=mealView.querySelector('.hinge'),boxShadow=mealView.querySelector('.boxShadow')
let effects=[],openBox=false,unpacking=false
const canMove=!reduced && !!Element.prototype.animate
function clearMotion(){
 for(const effect of effects)effect.cancel()
 effects=[]
}
function setCover(open){
 openBox=open
 mealView.classList.toggle('showMeal',open)
 const label=open?'Закрыть бокс':'Открыть бокс'
 $('peek').textContent=label
 mealView.setAttribute('aria-label',label)
 mealView.setAttribute('aria-expanded',String(open))
}
function stopServing(){
 clearMotion()
 unpacking=false
 mealView.classList.remove('packing')
 setCover(false)
}
function run(el,frames,duration,delay=0,easing='linear'){
 const tempo=1.15
 const effect=el.animate(frames,{duration:duration/tempo,delay:delay/tempo,easing,fill:'both'})
 effects.push(effect)
 return effect
}
function toggleCover(){
 const next=unpacking||!openBox
 if(unpacking){stopServing(); setCover(true);return}
 clearMotion()
 setCover(next)
}
mealView.onclick=toggleCover
mealView.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleCover()}}
const poses=['perspective(240cqw) rotateX(0deg)','perspective(240cqw) rotateX(118deg)']
const boxPos=['translateY(0%) scale(1)','translateY(10%) scale(.82)']
function landing(index){
 const flight=[],shadow=[],contact=[]
 const dx=[-42,-74,-102][index],spin=[-14,12,-6][index]
 for(let j=0;j<=90;j++){
  const t=j/90,u=unit(t/.82),q=1-u
  const lift=[11,13,9][index]*(1-u*u)
  const x=dx*q*q
  const bounce=t<.82?0:Math.sin(Math.PI*(t-.82)/.18)*[.6,.85,.18][index]
  const y=-[63,66,61][index]*q-13*Math.sin(u*Math.PI)-bounce
  const alpha=ease(unit(t/.16))
  const pose='perspective(140cqw) translate3d('+x+'cqw,'+y+'cqw,'+(lift+bounce)+'cqw) rotateZ('+(q*spin)+'deg) rotateY('+(-q*spin*.6)+'deg) rotateX('+(-q*9)+'deg)'
  flight.push({offset:t,transform:pose,opacity:alpha})
  const near=ease(unit((t-.53)/.29))
  shadow.push({offset:t,opacity:near*(1-bounce*.24),transform:'translate('+(x*.7+lift*.28)+'cqw,'+(y*.49+lift*.57)+'cqw)',filter:'blur('+(lift*.26+.65)+'cqw)'})
  contact.push({offset:t,filter:'drop-shadow(.22cqw .55cqw .55cqw rgba(48,16,0,'+(.46*near)+'))'})
 }
 return {flight,shadow,contact}
}
const routes=servings.map((_,i)=>landing(i))
function replay(){
 if(!ready)return
 drawTray()
 stopServing()
 if(!canMove){setCover(true);return}
 unpacking=true
 mealView.classList.add('packing')
 const smooth='cubic-bezier(.42,0,.2,1)'
 // Retreat, open, load each compartment, return and seal.
 const end=6880
 function phase(el,prop,values,from,to,back,finish){
  return run(el,[{offset:0,[prop]:values[0]},{offset:from/end,[prop]:values[0],easing:smooth},
    {offset:to/end,[prop]:values[1]},{offset:back/end,[prop]:values[1],easing:smooth},
    {offset:finish/end,[prop]:values[0]},{offset:1,[prop]:values[0]}],end)
 }
 const motion=phase(mealView,'transform',boxPos,120,900,5200,6000)
 phase(cover,'transform',poses,900,1640,6000,6800)
 phase(boxShadow,'opacity',[.9,0],925,1560,6050,6740)
 run(cover,[{zIndex:7,offset:0},{zIndex:7,offset:.226},{zIndex:3,offset:.227},{zIndex:3,offset:.74},{zIndex:7,offset:.741},{zIndex:7,offset:1}],end)
 // Load left to right: fries, burger, cola.
 const order=[0,1,2]
 order.forEach((i,n)=>{
  const item=servings[i],route=routes[i],delay=[1700,2650,3530][n],duration=i===2?1310:1150
  const visual=i===1&&mealView.classList.contains('modified')?$('comboBurger'):item.querySelector('img')
  run(item,route.flight,duration,delay)
  run(ground[i],route.shadow,duration,delay)
  run(visual,route.contact,duration,delay)
 })
 const start=motion.startTime??document.timeline.currentTime
 if(start!=null)for(const effect of effects)effect.startTime=start
 motion.onfinish=()=>{if(effects.includes(motion))stopServing()}
}
let scheduled=false
function wake(){if(ready&&!scheduled){scheduled=true;requestAnimationFrame(frame)}}
function frame(){
scheduled=false;let r=scrollY/sections[0].offsetHeight,goal=openLayers?Math.max(0,Math.min(1,(r-.22)*1.6)):0
const visible=Math.min(innerHeight,sections[3].getBoundingClientRect().top)-Math.max(0,$('combo').getBoundingClientRect().top)
if(!playing&&trayReady&&visible>=innerHeight*.86){playing=true;replay()}
if(playing&&visible<innerHeight*.38){playing=false;stopServing()}
if(r>1)goal*=1-ease(unit((r-1)*2.1))
nav.forEach((b,i)=>b.classList.toggle('active',i===Math.round(r)))
progress+=reduced?goal-progress:(goal-progress)*.16;rotation+=(aim-rotation)*.23
if(Math.abs(goal-progress)<.002)progress=goal;if(Math.abs(aim-rotation)<.002)rotation=aim
let inFlight=moveScene(r);if(r<.18&&prev!==rotation)draw($('fresh'),recipes[0],0,rotation)
if(r>0&&r<2&&!inFlight)draw($('split').firstChild,custom,progress,rotation)
prev=inFlight?-10:rotation;if(progress!==goal||rotation!==aim||changing&&r>=.999&&r<2)wake()}
function refresh(){if(!ready)return;drawTray();prev=-10;draw($('fresh'),recipes[0],0);wake()}
Promise.allSettled(Array.from(mealView.querySelectorAll('img'),im=>im.decode())).then(()=>{trayReady=true;wake()})
onscroll=wake;onresize=refresh;update()
const intro=$('intro'),skip=$('skipIntro')
let introTimer
function dismissIntro(){
 clearTimeout(introTimer)
 document.body.classList.remove('opening')
 document.querySelector('main').inert=false
 document.querySelector('header').inert=false
 intro.remove();document.body.classList.remove('premiere')
 document.removeEventListener('keydown',introKey)
}
function introKey(e){if(['Escape','Enter',' ','ArrowDown','PageDown'].includes(e.key))dismissIntro()}
if(!intro.hidden){
 document.querySelector('main').inert=true
 document.querySelector('header').inert=true
 skip.onclick=dismissIntro
 document.addEventListener('keydown',introKey)
 intro.addEventListener('wheel',dismissIntro,{passive:true,once:true})
 intro.addEventListener('touchmove',dismissIntro,{passive:true,once:true})
 introTimer=setTimeout(dismissIntro,5500)
}else dismissIntro()
function openingScene(){
 if(!intro.isConnected)return
 if(scrollY>5){dismissIntro();return}
 document.body.classList.add('premiere')
 clearTimeout(introTimer)
 introTimer=setTimeout(dismissIntro,2600)
 intro.addEventListener('animationend',e=>{if(e.target===intro)dismissIntro()})
 intro.classList.add('rolling')
}
Promise.all(textures.map(im=>im.decode())).then(()=>{
 surfaces=textures.map(surface);ready=true;refresh()
 return Promise.allSettled([document.fonts.ready,...Array.from(document.images,im=>im.decode())])
}).then(()=>requestAnimationFrame(openingScene)).catch(err=>{dismissIntro();console.error(err)})
const anchors=document.createElement('div')
anchors.id='stops'
document.body.append(anchors)
const observe=new ResizeObserver(()=>sections.forEach((s,i)=>anchors.children[i].style.height=s.offsetHeight+'px'))
for(let section of sections){anchors.append(document.createElement('div'));observe.observe(section)}

const menuView=new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.classList.toggle('viewed',entry.isIntersecting)
},{threshold:.2})
document.querySelectorAll('article').forEach(card=>menuView.observe(card))
$('big').addEventListener('pointermove',e=>{
 if(reduced||e.pointerType!=='mouse'||e.buttons)return
 const b=box.getBoundingClientRect()
 box.style.setProperty('--yaw',((e.clientX-b.left)/b.width-.5)*8+'deg')
 box.style.setProperty('--tilt',(.5-(e.clientY-b.top)/b.height)*5+'deg')
})
$('big').addEventListener('pointerleave',()=>{box.style.setProperty('--yaw','0deg');box.style.setProperty('--tilt','0deg')})
