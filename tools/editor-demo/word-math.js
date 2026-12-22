// تبدیل محلی زیرمجموعهٔ OMML و MathML؛ ساختار ناشناخته باید به کاربر اعلام شود.
function unsupported(){throw Error('Unsupported equation')}
const name=node=>node.localName?.toLowerCase().replace(/^m:/,'')
const symbols={'−':'-','×':'\\times ','÷':'\\div ','±':'\\pm ','≤':'\\le ','≥':'\\ge ','≠':'\\ne ','∞':'\\infty ','→':'\\to ','√':'\\surd ','∑':'\\sum ','∫':'\\int ','·':'\\cdot ','≈':'\\approx ','∂':'\\partial ','∈':'\\in ','∏':'\\prod '}
function literal(text){
  return Array.from(text.trim(),char=>{
    if(/[\\{}$%&#_^~]/.test(char))unsupported()
    return symbols[char]??(/\p{Math}/u.test(char)&&char.codePointAt(0)>0xffff?char.normalize('NFKC'):char)
  }).join('')
}
function latex(node){
  if(node.nodeType===3)return literal(node.data)
  if(node.nodeType===8)return ''
  const key=name(node)
  const items=[...node.children]
  const child=k=>items.find(x=>name(x)===k)
  const part=k=>latex((typeof k==='number'?items[k]:child(k))||unsupported())
  const prop=(k,def)=>{
    const el=child(key+'pr')?.getElementsByTagName('m:'+k)[0]
    return el?.getAttribute('m:val')??el?.getAttribute('val')??def
  }
  if(key.endsWith('pr')||['annotation','annotation-xml','mspace'].includes(key))return ''
  if(['math','omath','omathpara','mrow','mstyle','semantics','mi','mn','mo','r','t','e','num','den','sup','sub','deg','span','i','b','s','em','strong','font','fname'].includes(key))
    return [...node.childNodes].map(latex).join('')
  switch(key){
    case 'f':
      if(!['bar','lin','skw'].includes(prop('type','bar')))unsupported()
      return '\\frac{'+part('num')+'}{'+part('den')+'}'
    case 'mfrac':return '\\frac{'+part(0)+'}{'+part(1)+'}'
    case 'msqrt':return '\\sqrt{'+items.map(latex).join('')+'}'
    case 'mroot':return '\\sqrt['+part(1)+']{'+part(0)+'}'
    case 'rad':{
      const deg=child('deg')&&prop('deghide','0')!=='1'?part('deg'):''
      return '\\sqrt'+(deg?'['+deg+']':'')+'{'+part('e')+'}'
    }
    case 'ssup':case 'ssub':case 'ssubsup':case 'msup':case 'msub':case 'msubsup':{
      const ml=key.startsWith('m')
      const sub=key.includes('sub'),sup=key.includes('sup')
      return '{'+part(ml?0:'e')+'}'+(sub?'_{'+part(ml?1:'sub')+'}':'')+(sup?'^{'+part(ml?(sub?2:1):'sup')+'}':'')
    }
    case 'd':{
      const delimit=c=>c==='{'||c==='}'?'\\'+c:literal(c)
      return delimit(prop('begchr','('))+items.filter(x=>name(x)==='e').map(latex).join(delimit(prop('sepchr','|')))+delimit(prop('endchr',')'))
    }
    case 'func':return part('fname')+' '+part('e')
    case 'mtext':return '\\text{'+literal(node.textContent)+'}'
    default:unsupported()
  }
}
// Word یک نمای تصویری جایگزین در شرط تو در تو قرار می‌دهد.
function skipFallback(s){
  const start=s.match(/^\s*<!(?:--)?\[if\s+!msEquation\]>(?:<!-->)?/i)
  if(!start)return s
  let depth=1
  const rest=s.slice(start[0].length)
  for(const tag of rest.matchAll(/<!(?:--)?\[(if\b[^\]]*|endif)\](?:--)?\s*>/gi)){
    depth+=tag[1].toLowerCase()==='endif'?-1:1
    if(!depth)return rest.slice(tag.index+tag[0].length)
  }
  unsupported()
}
function convert(html){
  let count=0
  const pattern=/<!--\[if\s+(?:gte\s+)?msEquation[^\]]*\]>([\s\S]*?)<!\[endif\]-->|<(m:omath|math)\b[^>]*>[\s\S]*?<\/\2\s*>/gi
  let result='',offset=0
  for(const match of html.matchAll(pattern)){
    if(match.index<offset)continue
    result+=html.slice(offset,match.index)
    const source=match[1]??match[0]
    const template=document.createElement('template')
    template.innerHTML=source.replace(/<(m:[\w]+)([^<>]*?)\/>/gi,'<$1$2></$1>')
    const equations=template.content.querySelectorAll('m\\:omath, math')
    if(!equations.length)unsupported()
    for(const eq of equations){
      const text=latex(eq)
      if(!text.trim())unsupported()
      const span=document.createElement('span')
      span.dataset.equation=''
      span.dir='ltr'
      span.textContent=text
      result+=span.outerHTML
      count++
    }
    offset=match.index+match[0].length
    if(match[1])offset=html.length-skipFallback(html.slice(offset)).length
  }
  result+=html.slice(offset)
  if(/<m:omath\b|<math\b|msEquation\s+12/i.test(result))unsupported()
  return {html:result,count}
}
export function pasteWord(view,event,report){
  const data=event.clipboardData
  if(!data)return false
  const plain=data.getData('text/plain').trim()
  const source=data.getData('text/html')
  const standalone=/^<math\b[\s\S]*<\/math>$/i.test(plain)
  const math=standalone&&!/<m:omath\b|<math\b|msEquation/i.test(source)?plain:source
  if(!/<m:omath\b|<math\b|msEquation/i.test(math)){
    if(/<o:OLEObject|<v:shape|<img\b/i.test(source)||data.files.length){
      if(!confirm('تصویر یا شیء بدون فرمول قابل‌ویرایش دریافت شد. ممکن است بخشی از سؤال حذف شود. ادامه می‌دهید؟')){
        event.preventDefault()
        return true
      }
    }
    return false
  }
  event.preventDefault()
  try{
    const {html,count}=convert(math)
    if(!count)unsupported()
    if(/<img\b|<v:shape|<o:OLEObject/i.test(html)&&!confirm('تصویر یا شیء دیگری ممکن است منتقل نشود. ادامه می‌دهید؟'))return true
    if(!view.pasteHTML(html))unsupported()
    report(count.toLocaleString('fa')+' فرمول وارد شد. پیش از ذخیره با Word مقایسه کنید.')
  }catch{
    report('چسباندن لغو شد. فرمول پشتیبانی‌نشده را جداگانه وارد کنید.')
  }
  return true
}
