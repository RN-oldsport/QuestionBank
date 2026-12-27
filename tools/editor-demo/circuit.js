// مدل و رسم مدار آفلاین؛ اتصال فقط بین دو پایهٔ مشخص برقرار است.
import reference from './reference.json'

const names={battery:'باتری',resistor:'مقاومت',lamp:'لامپ',switch:'کلید',
  capacitor:'خازن',diode:'دیود',ammeter:'آمپرسنج',voltmeter:'ولت‌سنج'}
const meter=p=>p?.type==='ammeter'||p?.type==='voltmeter'
const symbols={
  battery:'M-24 0H-6 M-6 -20V20 M6 -10V10 M6 0H24',
  resistor:'M-24 0l4 -10 8 20 8 -20 8 20 8 -20 8 20 4 -10',
  capacitor:'M-24 0H-6 M-6 -18V18 M6 -18V18 M6 0H24',
  diode:'M-24 0H-14 M-14 -16L14 0L-14 16Z M14 -16V16 M14 0H24',
  lamp:'M-18 0A18 18 0 1 0 18 0A18 18 0 1 0 -18 0 M-13 -13L13 13 M13 -13L-13 13',
  switch:'M-24 0L18 -20 M18 0H24'
}
const radius=p=>40*(p.scale??1)
const radians=p=>p.angle*Math.PI/180
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
function fit(p){
  const edge=radius(p)+20
  p.x=clamp(p.x,edge,700-radius(p))
  p.y=clamp(p.y,radius(p)+40,360-radius(p))
}
function terminal(p,side){
  const d=side==='a'?-radius(p):radius(p)
  return [p.x+d*Math.cos(radians(p)),p.y+d*Math.sin(radians(p))]
}
// فقط داخل پاره‌خط را هدف بگیر؛ روی تقاطع مبهم سیم را به حدس انتخاب نکن.
function wireUnder([x,y],wires,pins){
  let best=Infinity,index=-1
  for(const [i,[a,b]] of wires.entries()){
    const [u,v]=pins.get(a),[s,t]=pins.get(b)
    const dx=s-u,dy=t-v,len2=dx*dx+dy*dy
    if(!len2)continue
    const along=((x-u)*dx+(y-v)*dy)/len2
    if(along<=0||along>=1)continue
    const distance=Math.hypot(x-u-along*dx,y-v-along*dy)
    if(distance>6)continue
    if(distance<best-1e-6){best=distance;index=i}
    else if(Math.abs(distance-best)<1e-6)index=-2
  }
  return index
}
function splicePin(wires,index,pin){
  const [a,b]=wires[index]
  const sibling=pin.slice(0,-1)+(pin.endsWith(':a')?'b':'a')
  // اگر سر دیگر این بخش، پایهٔ مقابل همین قطعه باشد مسیر میان‌بر را نساز.
  const segments=[]
  if(a!==sibling)segments.push([a,pin])
  if(b!==sibling)segments.push([pin,b])
  return wires.toSpliced(index,1,...segments)
}
export function validCircuit(c){
  if(c?.kind!=='circuit'||!Array.isArray(c.parts)||!Array.isArray(c.wires)||
    !c.parts.length||c.parts.length>100||c.wires.length>300)return false
  const pins=new Set(), links=new Set()
  for(const p of c.parts){
    if(!p||typeof p.id!=='string'||!/^[a-zA-Z0-9-]{1,48}$/.test(p.id)||pins.has(p.id+':a')||
      typeof p.type!=='string'||!Object.hasOwn(names,p.type)||typeof p.label!=='string'||p.label.length>24||
      !Number.isFinite(p.angle)||p.angle<0||p.angle>=360||
      (p.scale!==undefined&&(!Number.isFinite(p.scale)||p.scale<0.5||p.scale>2.5))||
      !Number.isFinite(p.x)||p.x<radius(p)+20||p.x>700-radius(p)||
      !Number.isFinite(p.y)||p.y<radius(p)+40||p.y>360-radius(p)||
      (p.type==='switch'&&typeof p.closed!=='boolean'))return false
    if(meter(p)&&(typeof p.ideal!=='boolean'||((!p.ideal||p.ohms!==undefined)&&
      (!Number.isFinite(p.ohms)||p.ohms<=0))))return false
    pins.add(p.id+':a')
    pins.add(p.id+':b')
  }
  for(const pair of c.wires){
    if(!Array.isArray(pair)||pair.length!==2||!pair.every(pin=>pins.has(pin))||pair[0]===pair[1])return false
    const key=[...pair].sort().join('|')
    if(links.has(key))return false
    links.add(key)
  }
  return true
}
function svg(parent,tag,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
  parent.append(el)
  return el
}
function handles(board,p){
  const r=radius(p)+6
  const g=svg(board,'g',{'data-part':p.id,transform:'translate('+p.x+' '+p.y+')',stroke:'#1473cc'})
  svg(g,'rect',{x:-r,y:-r,width:2*r,height:2*r,rx:6,'stroke-width':1,
    'stroke-dasharray':'4 4','pointer-events':'none'})
  for(const [action,x,title,d] of [
    ['turn',-r,'چرخش آزاد','M5 -1A5 5 0 1 0 4 4 M5 -6V-1H0'],
    ['size',r,'تغییر اندازه','M-5 -5L5 5 M-5 0V-5H0 M0 5H5V0']
  ]){
    const h=svg(g,'g',{'data-handle':action,transform:'translate('+x+' '+r+')'})
    svg(h,'title',{}).textContent=title
    svg(h,'circle',{r:13,fill:'#1473cc',stroke:'white','stroke-width':2})
    svg(h,'path',{d,stroke:'white','stroke-width':2,'pointer-events':'none'})
  }
}
function draw(root,c,selected,pending,wireIndex){
  root.replaceChildren()
  const board=svg(root,'svg',{viewBox:'0 0 720 380',class:'circuit',dir:'ltr',
    role:'img','aria-label':'مدار الکتریکی',stroke:'currentColor','stroke-width':2.5,fill:'none'})
  const pins=new Map(),connected=new Set(c.wires.flat()),targets=new Map()
  for(const p of c.parts)for(const side of ['a','b'])pins.set(p.id+':'+side,terminal(p,side))
  c.wires.forEach(([a,b],i)=>{
    const [x,y]=pins.get(a),[u,v]=pins.get(b)
    const d='M'+x+' '+y+' L'+u+' '+v
    svg(board,'path',{d,stroke:i===wireIndex?'#0876d5':'currentColor'})
    if(selected!==undefined)svg(board,'path',{d,'data-wire':i,stroke:'transparent','stroke-width':14})
  })
  for(const p of c.parts){
    const g=svg(board,'g',{'data-part':p.id,transform:'translate('+p.x+' '+p.y+')',
      color:selected===p.id?'#0876d5':'inherit'})
    const scale=p.scale??1
    const rotated=svg(g,'g',{transform:'rotate('+p.angle+')'})
    const shape=svg(rotated,'g',{transform:'scale('+scale+')'})
    svg(shape,'rect',{x:-36,y:-23,width:72,height:46,fill:'transparent',stroke:'none'})
    const path=p.type==='switch'&&p.closed?'M-24 0H24':symbols[p.type]
    const end=p.type==='lamp'||meter(p)?18:24
    svg(shape,'path',{d:'M-40 0H-'+end+' M'+end+' 0H40 '+(path??'')})
    const text={'text-anchor':'middle',stroke:'none',fill:'currentColor'}
    if(meter(p)){
      svg(shape,'circle',{r:18,fill:'white'})
      svg(rotated,'text',{...text,y:6*scale,'font-size':18*scale,'font-weight':700}).textContent=p.type==='ammeter'?'A':'V'
    }
    const label=svg(rotated,'text',{...text,x:0,y:-radius(p)-14,'font-size':15})
    label.textContent=p.label
    if(meter(p)&&!p.ideal)svg(label,'tspan',{direction:'ltr','unicode-bidi':'isolate'}).textContent='  '+p.ohms+' Ω'
    for(const side of ['a','b']){
      const key=p.id+':'+side
      const [x,y]=pins.get(key)
      const editing=selected!==undefined
      const target=editing&&!pending&&!connected.has(key)?wireUnder([x,y],c.wires,pins):-1
      if(target!==-1)targets.set(key,target)
      const color=target>=0?'#99f6cf':target===-2?'#fed7aa':connected.has(key)?'currentColor':'white'
      const dot=svg(g,'circle',{cx:x-p.x,cy:y-p.y,r:editing?8:3,'data-pin':key,
        fill:!editing?'currentColor':pending===key?'#f59e0b':color})
      if(target>=0)svg(dot,'title',{}).textContent='اتصال به سیم زیر پایه'
    }
  }
  const active=c.parts.find(p=>p.id===selected)
  if(active)handles(board,active)
  return {board,targets}
}
export function preview(c){
  const dom=document.createElement('div')
  dom.className='schematic'
  if(validCircuit(c))draw(dom,c)
  else dom.textContent='مدار نامعتبر است.'
  return dom
}

// تغییرات روی نسخهٔ موقت می‌مانند تا معلم ثبت را بزند.
export function editCircuit(initial,save){
  const dialog=document.getElementById('diagram')
  const get=id=>dialog.querySelector('#'+id)
  const history=[]
  let c=structuredClone(initial??reference.blocks.find(b=>b.kind==='circuit'))
  let selected=null,pending=null,wireIndex=-1,drag=null,board,targets
  const part=()=>c.parts.find(p=>p.id===selected)
  const hint=get('cHint'),label=get('cLabel')
  const options=get('meterOptions'),ideal=get('ideal'),ohms=get('ohms')
  options.open=false
  function remember(){
    if(history.length>=80)history.shift()
    history.push(structuredClone(c))
  }
  function choose(id=null){
    if(selected!==id)options.open=false
    selected=id
    pending=null
    wireIndex=-1
  }
  function render(){
    const drawing=draw(get('canvas'),c,selected,pending,wireIndex)
    board=drawing.board
    targets=drawing.targets
    const p=part()
    label.disabled=!p
    label.value=p?.label??''
    get('cInfo').textContent=p?'زاویه '+p.angle+'° · اندازه '+Math.round((p.scale??1)*100)+'٪':''
    options.hidden=!meter(p)
    if(meter(p)){
      ideal.checked=p.ideal
      get('resistance').hidden=ohms.disabled=p.ideal
      ohms.value=p.ohms??''
      get('meterHelp').textContent=p.ideal?
        (p.type==='ammeter'?'مقاومت داخلی صفر است.':'مقاومت داخلی بی‌نهایت است.'):
        'مقدار مثبت وارد کنید. این مقدار فقط روی شکل نمایش داده می‌شود.'
    }
    get('toggle').hidden=p?.type!=='switch'
    get('toggle').textContent=p?.closed?'باز کردن کلید':'بستن کلید'
    get('remove').disabled=!p&&wireIndex<0
    get('back').disabled=!history.length
    get('commit').disabled=!c.parts.length
    hint.textContent=pending?'پایهٔ دوم را انتخاب کنید. برای لغو روی فضای خالی بزنید.':
      targets.size?'روی هر پایهٔ سبز بزنید تا به سیم زیرش متصل شود. پایهٔ نارنجی روی چند سیم است.':
      p?'دستگیرهٔ چپ را برای چرخش و دستگیرهٔ راست را برای تغییر اندازه بکشید. برای سیم‌کشی روی دو پایه بزنید.':
      'قطعه را انتخاب کنید یا بکشید. برای سیم‌کشی روی دو پایه بزنید. برای حذف سیم، آن را انتخاب کنید.'
  }
  get('palette').replaceChildren()
  for(const [type,title] of Object.entries(names)){
    const btn=document.createElement('button')
    btn.textContent='+ '+title
    get('palette').append(btn)
    btn.onclick=()=>{
      for(let y=100;y<=300;y+=100)for(let x=80;x<=660;x+=140){
        if(c.parts.some(p=>Math.abs(p.x-x)<100&&Math.abs(p.y-y)<90))continue
        remember()
        choose(crypto.randomUUID())
        c.parts.push({id:selected,type,label:title,x,y,angle:0,...(type==='switch'?{closed:false}:{}),
          ...(meter({type})?{ideal:true}:{})})
        return render()
      }
      hint.textContent='برای قطعهٔ تازه فضا باز کنید.'
    }
  }
  const canvas=get('canvas')
  function point(e){
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse())
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||drag)return
    label.blur()
    ohms.blur()
    const pin=e.target.dataset.pin
    if(pin){
      if(targets.has(pin)){
        const index=targets.get(pin)
        if(index<0){
          hint.textContent='بیش از یک سیم زیر پایه است. قطعه را کمی جابه‌جا کنید.'
          return
        }
        const wires=splicePin(c.wires,index,pin)
        if(!validCircuit({...c,wires})){
          hint.textContent='اتصال ممکن نیست. تعداد سیم‌ها را بررسی کنید.'
          return
        }
        remember()
        c.wires=wires
        choose()
      }else if(!pending){
        choose()
        pending=pin
      }else{
        const pair=[pending,pin]
        if(validCircuit({...c,wires:[...c.wires,pair]})){
          remember()
          c.wires.push(pair)
        }
        choose()
      }
    }else{
      choose(e.target.closest('[data-part]')?.dataset.part)
      if(e.target.dataset.wire!==undefined)wireIndex=Number(e.target.dataset.wire)
      if(part()){
        const {x,y}=point(e)
        drag={id:e.pointerId,x:x-part().x,y:y-part().y,moved:false,
          mode:e.target.closest('[data-handle]')?.dataset.handle,start:{...part()}}
        canvas.setPointerCapture(e.pointerId)
      }
    }
    render()
  }
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId||!part())return
    const pos=point(e)
    const p=drag.start,next={...p}
    const dx=pos.x-p.x,dy=pos.y-p.y
    if(drag.mode==='turn'){
      const delta=Math.atan2(dy,dx)-Math.atan2(drag.y,drag.x)
      next.angle=(Math.round(p.angle+delta*180/Math.PI)+360)%360
    }else if(drag.mode==='size'){
      const delta=Math.hypot(dx,dy)-Math.hypot(drag.x,drag.y)
      next.scale=clamp(Math.round(((p.scale??1)+delta/(40*Math.SQRT2))*100)/100,0.5,2.5)
    }else{
      next.x=Math.round((pos.x-drag.x)/10)*10
      next.y=Math.round((pos.y-drag.y)/10)*10
    }
    fit(next)
    if(['x','y','angle','scale'].every(k=>next[k]===part()[k]))return
    if(!drag.moved)remember()
    drag.moved=true
    Object.assign(part(),next)
    render()
  }
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
  label.onchange=()=>{
    if(!part()||label.value===part().label)return
    remember()
    part().label=label.value
    render()
  }
  ideal.onchange=()=>{
    const p=part()
    remember()
    p.ideal=ideal.checked
    if(!p.ideal)p.ohms??=p.type==='ammeter'?1:1000000
    render()
    if(!p.ideal){ohms.focus();ohms.select()}
  }
  ohms.onchange=()=>{
    const value=ohms.valueAsNumber
    if(!Number.isFinite(value)||value<=0){
      ohms.value=part().ohms
      get('meterHelp').textContent='مقاومت باید مثبت باشد. مقدار قبلی حفظ شد.'
      return
    }
    if(value===part().ohms)return
    remember()
    part().ohms=value
    render()
  }
  get('toggle').onclick=()=>{remember();part().closed=!part().closed;render()}
  get('remove').onclick=()=>{
    remember()
    c.parts=c.parts.filter(p=>p.id!==selected)
    c.wires=c.wires.filter((pair,i)=>i!==wireIndex&&!pair.some(pin=>pin.startsWith(selected+':')))
    choose()
    render()
  }
  get('clearCircuit').onclick=()=>{remember();c={kind:'circuit',parts:[],wires:[]};choose();render()}
  function undo(){
    if(!history.length||drag)return
    c=history.pop()
    choose(c.parts.some(p=>p.id===selected)?selected:null)
    render()
  }
  get('back').onclick=undo
  dialog.onkeydown=e=>{
    if(!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||e.code!=='KeyZ')return
    if((e.target===label&&label.value!==part()?.label)||
      (e.target===ohms&&ohms.valueAsNumber!==part()?.ohms))return
    e.preventDefault()
    e.stopPropagation()
    undo()
  }
  get('commit').onclick=()=>{
    if(!validCircuit(c)){hint.textContent='قطعه یا اتصال نامعتبر است.';return}
    dialog.close()
    save(c)
  }
  get('discard').onclick=()=>dialog.close()
  render()
  dialog.showModal()
}
