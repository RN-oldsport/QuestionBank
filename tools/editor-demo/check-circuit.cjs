// آزمون آفلاین رفتار مدار با فایل ساختگی و بررسی خروجی مستقل از مدل داخلی رسم
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {test,before,after}=require('node:test')
const {pathToFileURL}=require('node:url')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
let browser
before(async()=>{browser=await chromium.launch({channel:'chrome',headless:true})})
after(async()=>{await browser?.close()})

const part=(id,x,y,angle=0)=>({id,type:'resistor',x,y,angle,label:id})
const sample=()=>({kind:'circuit',parts:[part('L',120,180),part('X',360,180),part('R',600,180)],
  wires:[['L:b','R:a']]})
async function open(t,c){
  const page=await browser.newPage({offline:true,viewport:{width:1360,height:1000}})
  t.after(()=>page.close())
  page.setDefaultTimeout(4000)
  page.on('dialog',d=>d.accept())
  await page.goto(pathToFileURL(join(__dirname,'dist/QuestionEditor.html')).href)
  const load=async data=>{
    const chooser=page.waitForEvent('filechooser')
    await page.click('[title="باز کردن"]')
    await (await chooser).setFiles({name:'sample.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('از فایل باز شد'))
    await page.click('.schematic')
  }
  await load({schemaVersion:1,doc:{type:'doc',content:[{type:'circuit',attrs:{diagram:c}}]}})
  async function save(){
    await page.click('#commit')
    const download=page.waitForEvent('download')
    await page.click('[title="ذخیره"]')
    return JSON.parse(readFileSync(await (await download).path(),'utf8'))
  }
  return {page,load,save,pin:side=>page.click('#canvas [data-pin="X:'+side+'"]')}
}
const diagram=data=>data.doc.content.find(n=>n.type==='circuit').attrs.diagram
const edges=data=>diagram(data).wires.map(pair=>pair.slice().sort().join('-')).sort()
const count=page=>page.locator('#canvas [data-wire]').count()

for(const first of ['a','b'])test('درج سری از پایهٔ '+first,async t=>{
  const {page,pin,save,load}=await open(t,sample())
  const second=first==='a'?'b':'a'
  assert.equal(await count(page),1)
  await pin(first)
  assert.equal(await count(page),2,'first click splits wire')
  await pin(second)
  const result=await save()
  assert.deepEqual(edges(result),['L:b-X:a','R:a-X:b'])
  await load(result)
  const symbol=page.locator('#canvas [data-part="X"] path').first()
  const box=await symbol.boundingBox()
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width/2,box.y+80,{steps:5})
  await page.mouse.up()
  const handle=await page.locator('[data-handle="size"] circle').boundingBox()
  const x=handle.x+handle.width/2,y=handle.y+handle.height/2
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x+18,y+18,{steps:4})
  await page.mouse.up()
  const moved=await save()
  assert.deepEqual(edges(moved),edges(result))
  assert.notEqual(diagram(moved).parts[1].y,180)
  assert.ok(diagram(moved).parts[1].scale>1)
})
test('واگرد کلیک دوم',async t=>{
  const {page,pin,save}=await open(t,sample())
  await pin('a')
  await pin('b')
  await page.keyboard.press('Control+z')
  assert.deepEqual(edges(await save()),['L:b-X:a','R:a-X:a'])
})
test('واگرد تا سیم اولیه',async t=>{
  const {page,pin,save}=await open(t,sample())
  await pin('b')
  await pin('a')
  await page.click('#back')
  await page.click('#back')
  assert.deepEqual(diagram(await save()),sample())
})
test('سیم مورب با جهت معکوس',async t=>{
  const c=sample()
  c.parts=[part('L',180,80),part('X',360,180),part('R',540,280)]
  c.parts[1].angle=Math.atan2(100,140)*180/Math.PI
  c.wires[0].reverse()
  const {pin,save}=await open(t,c)
  await pin('b')
  await pin('a')
  assert.deepEqual(edges(await save()),['L:b-X:a','R:a-X:b'])
})
test('تقاطع مبهم سیم‌ها دست‌نخورده بماند',async t=>{
  const c=sample()
  c.parts.push(part('U',320,80,90),part('D',320,300,90))
  c.wires.push(['U:b','D:a'])
  const {pin,save}=await open(t,c)
  await pin('a')
  assert.deepEqual(diagram(await save()),c)
})
test('هم‌پوشانی به‌تنهایی و سیم‌کشی دستی',async t=>{
  const {page,pin,save,load}=await open(t,sample())
  const data=await save()
  assert.deepEqual(diagram(data),sample())
  diagram(data).parts[1].y=230
  await load(data)
  await pin('a')
  await page.click('#canvas [data-pin="L:a"]')
  assert.deepEqual(edges(await save()),['L:a-X:a','L:b-R:a'])
})
test('چرخش مقدار و نام سنجشگر',async t=>{
  const c=sample()
  Object.assign(c.parts[1],{angle:37,type:'ammeter',ideal:false,ohms:3.5})
  const {page,save}=await open(t,c)
  await save()
  const label=page.locator('.schematic [data-part="X"] text').filter({hasText:'3.5'})
  const angle=await label.evaluate(el=>{
    const m=el.getScreenCTM()
    return Math.atan2(m.b,m.a)*180/Math.PI
  })
  assert.ok(Math.abs(angle-37)<0.01,'label angle '+angle)
})
