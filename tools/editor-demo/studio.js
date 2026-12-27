// نمونهٔ مستقل و آفلاین برای آزمون معلم؛ ساختار فایل آزمایشی است.
import {Editor,Node} from '@tiptap/core'
import {pasteWord} from './word-math'
import StarterKit from '@tiptap/starter-kit'
import {TextStyleKit} from '@tiptap/extension-text-style'
import {TableKit} from '@tiptap/extension-table'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import {createElement,Bold,Italic,Underline,Strikethrough,Undo2,Redo2,AlignLeft,AlignCenter,AlignRight,AlignJustify,List,ListOrdered,RemoveFormatting,Save,FolderOpen,Printer,ImagePlus,Table2,Sigma,FlaskConical,FilePlus,ArrowLeft,ArrowRight,Subscript as Sub,Superscript as Sup} from 'lucide'

import {editCircuit,preview,validCircuit} from './circuit.js'
const $=id=>document.getElementById(id)
const say=msg=>$('status').textContent=msg
MathfieldElement.fontsDirectory=null
MathfieldElement.soundsDirectory=null
const formula=Node.create({
  name:'formula',inline:true,group:'inline',atom:true,
  addAttributes:()=>({latex:{default:''}}),
  parseHTML:()=>[{tag:'span[data-equation]',getAttrs:el=>({latex:el.textContent})}],
  renderHTML:({node})=>['span',{'data-equation':'',dir:'ltr'},node.attrs.latex],
  addNodeView:()=>({node,getPos})=>{
    const dom=document.createElement('math-field')
    dom.readOnly=true
    dom.value=node.attrs.latex
    dom.title='ویرایش عبارت'
    dom.onclick=()=>edit(node.attrs.latex,getPos())
    return {dom,ignoreMutation:()=>true,stopEvent:()=>true}
  }
})
const circuit=Node.create({
  name:'circuit',group:'block',atom:true,
  addAttributes:()=>({diagram:{default:null,rendered:false}}),
  parseHTML:()=>[{tag:'div[data-diagram]',getAttrs:el=>{
    try{
      const diagram=JSON.parse(el.dataset.diagram)
      return validCircuit(diagram)?{diagram}:false
    }catch{return false}
  }}],
  renderHTML:({node})=>['div',{'data-diagram':JSON.stringify(node.attrs.diagram)},'مدار الکتریکی'],
  addNodeView:()=>({node,getPos,editor})=>{
    const dom=preview(node.attrs.diagram)
    dom.title='ویرایش مدار'
    dom.tabIndex=0
    dom.setAttribute('role','button')
    dom.onclick=()=>editCircuit(node.attrs.diagram,diagram=>{
      editor.chain().focus().setNodeSelection(getPos()).updateAttributes('circuit',{diagram}).run()
    })
    dom.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();dom.click()}
    }
    return {dom,ignoreMutation:()=>true,stopEvent:()=>true}
  }
})
const editor=new Editor({
  element:$('paper'),textDirection:'rtl',
  extensions:[StarterKit.configure({link:false}),TextStyleKit,TableKit,Image.configure({allowBase64:true}),
    TextAlign.configure({types:['paragraph','heading']}),Subscript,Superscript,formula,circuit],
  content:String.raw`<h2>فیزیک  |  حرکت با سرعت ثابت</h2>
    <p>خودرویی با سرعت <span data-equation>v=-12.5\,\mathrm{m/s}</span> در یک مسیر مستقیم حرکت می‌کند.</p>
    <p>اگر زمان حرکت <strong>۴ ثانیه</strong> باشد، جابه‌جایی خودرو چند متر است؟</p>
    <p>از رابطهٔ <span data-equation>v=\frac{\Delta x}{\Delta t}</span> استفاده کنید.</p>
    <p>الف) ۵۰　　 ب) منفی ۵۰　　 ج) ۲۵　　 د) منفی ۲۵</p>`,
  onUpdate:()=>say('تغییرات ذخیره نشده است.'),
  editorProps:{handleDOMEvents:{paste:(view,event)=>pasteWord(view,event,say)}}
})
const buttons=[]
function button(parent,title,icon,fn,label='',active){
  const b=document.createElement('button')
  b.title=title
  b.setAttribute('aria-label',title)
  if(icon)b.append(createElement(icon))
  b.append(label)
  b.onmousedown=e=>e.preventDefault()
  b.onclick=fn
  parent.append(b)
  if(active)buttons.push([b,active])
  return b
}
function group(id='format'){
  const div=document.createElement('div')
  div.className='group'
  $(id).append(div)
  return div
}
const run=(name,...args)=>editor.chain().focus()[name](...args).run()
function menu(parent,title,options,fn){
  const s=document.createElement('select')
  s.title=title
  s.setAttribute('aria-label',title)
  for(const item of [title,...options])s.add(new Option(item))
  s.onchange=()=>{if(s.selectedIndex)fn(s.value,s.selectedIndex);s.selectedIndex=0}
  parent.append(s)
}
let g=group()
button(g,'واگرد',Undo2,()=>run('undo'))
button(g,'بازانجام',Redo2,()=>run('redo'))
g=group()
menu(g,'سبک',['متن','عنوان','زیرعنوان'],(_,i)=>i===1?run('setParagraph'):run('setHeading',{level:i}))
menu(g,'قلم',['Vazirmatn','Tahoma','Arial','Times New Roman','B Nazanin','Shabnam'],v=>{
  run('setFontFamily',v)
  if(!document.fonts.check('16px "'+v+'"','سلام')||['B Nazanin','Shabnam'].includes(v))say('نمایش این قلم به نصب آن روی دستگاه بستگی دارد.')
})
menu(g,'اندازه',[12,14,16,18,20,24,28,32,40],v=>run('setFontSize',v+'px'))
g=group()
for(const [name,title,icon] of [['Bold','پررنگ',Bold],['Italic','مورب',Italic],['Underline','زیرخط',Underline],['Strike','خط‌خورده',Strikethrough],['Subscript','زیروند',Sub],['Superscript','توان',Sup]]){
  button(g,title,icon,()=>run('toggle'+name),'',()=>editor.isActive(name.toLowerCase()))
}
const color=document.createElement('input')
color.type='color'
color.title='رنگ متن'
color.onchange=()=>run('setColor',color.value)
g.append(color)
button(g,'حذف قالب متن',RemoveFormatting,()=>run('unsetAllMarks'))
g=group()
for(const [align,title,icon] of [['right','راست',AlignRight],['center','وسط',AlignCenter],['left','چپ',AlignLeft],['justify','دوطرفه',AlignJustify]])
  button(g,title,icon,()=>run('setTextAlign',align),'',()=>editor.isActive({textAlign:align}))
button(g,'فهرست',List,()=>run('toggleBulletList'))
button(g,'شماره‌گذاری',ListOrdered,()=>run('toggleOrderedList'))
g=group('insert')
for(const [dir,label,icon] of [['rtl','فارسی',ArrowLeft],['ltr','English',ArrowRight]])
  button(g,'جهت بند '+label,icon,()=>run('setTextDirection',dir),label,()=>editor.isActive({dir}))
g=group('insert')
const field=document.createElement('math-field'), modal=$('modal')
field.id='field'
field.mathVirtualKeyboardPolicy='manual'
$('holder').append(field)
window.mathVirtualKeyboard.container=modal
modal.addEventListener('close',()=>window.mathVirtualKeyboard.hide())
function edit(value,pos){
  modal.showModal()
  field.value=value
  field.focus()
  $('apply').onclick=()=>{
    const latex=field.value.trim()
    if(!latex)return
    modal.close()
    const chain=editor.chain().focus()
    if(pos!==undefined)chain.setNodeSelection(pos)
    chain.insertContent({type:'formula',attrs:{latex}}).run()
  }
}
$('cancel').onclick=()=>modal.close()
for(const [label,tex] of [['a/b','\\frac{#?}{#?}'],['√','\\sqrt{#?}'],['x²','^{#?}'],['x₂','_{#?}'],['π','\\pi'],['→','\\rightarrow'],['⇌','\\rightleftharpoons'],['Ω','\\Omega'],['±','\\pm']])
  button($('symbols'),label,null,()=>{field.focus();field.insert(tex)},label)
button(g,'فرمول',Sigma,()=>edit(''),'فرمول')
button(g,'واکنش شیمی',FlaskConical,()=>edit('2\\mathrm{H}_2+\\mathrm{O}_2\\rightarrow 2\\mathrm{H}_2\\mathrm{O}'),'شیمی')
g=group('insert')
button(g,'مدار الکتریکی',null,()=>editCircuit(null,diagram=>{
  editor.chain().focus().insertContent({type:'circuit',attrs:{diagram}}).run()
}),'مدار الکتریکی')
button(g,'جدول',Table2,()=>run('insertTable',{rows:3,cols:3,withHeaderRow:true}),'جدول')
menu(g,'ویرایش جدول',['افزودن سطر','افزودن ستون','حذف سطر','حذف ستون','حذف جدول'],(_,i)=>{
  if(!run(['','addRowAfter','addColumnAfter','deleteRow','deleteColumn','deleteTable'][i]))say('ابتدا داخل جدول کلیک کنید.')
})
function pick(accept,fn){
  const input=document.createElement('input')
  input.type='file'
  input.accept=accept
  input.onchange=async()=>{try{await fn(input.files[0])}catch{say('فایل قابل خواندن نیست.')}}
  input.click()
}
button(g,'تصویر',ImagePlus,()=>pick('image/png,image/jpeg,image/webp',file=>{
  if(!/^image\/(png|jpeg|webp)$/.test(file.type))return
  const reader=new FileReader()
  reader.onload=()=>run('setImage',{src:reader.result})
  reader.readAsDataURL(file)
}),'تصویر')
const actions=$('actions')
button(actions,'سؤال جدید',FilePlus,()=>{if(confirm('محتوای فعلی پاک شود؟'))editor.commands.clearContent()},'جدید')
button(actions,'باز کردن',FolderOpen,()=>pick('.json',async file=>{
  const data=JSON.parse(await file.text())
  if(data.schemaVersion!==1||data.doc?.type!=='doc')throw Error()
  const doc=editor.schema.nodeFromJSON(data.doc)
  doc.check()
  let invalid=false
  doc.descendants(node=>{if(node.type.name==='circuit'&&!validCircuit(node.attrs.diagram))invalid=true})
  if(invalid)return say('مدار فایل نامعتبر است. سؤال فعلی تغییر نکرد.')
  if(confirm('سؤال فعلی جایگزین شود؟')){
    editor.commands.setContent(data.doc,{errorOnInvalidContent:true})
    say('سؤال از فایل باز شد.')
  }
}),'باز کردن')
button(actions,'چاپ',Printer,()=>window.print(),'چاپ / PDF')
button(actions,'ذخیره',Save,()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({schemaVersion:1,doc:editor.getJSON()})],{type:'application/json'}))
  a.download='question.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  say('فایل JSON را در دانلودها بررسی کنید.')
},'ذخیرهٔ سؤال').className='primary'
function refresh(){
  for(const [b,active] of buttons)b.classList.toggle('active',active())
  $('stats').textContent=editor.getText().trim().split(/\s+/).filter(Boolean).length.toLocaleString('fa')+' واژه'
}
editor.on('transaction',refresh)
refresh()
