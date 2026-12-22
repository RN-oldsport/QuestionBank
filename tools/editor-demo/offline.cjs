// ساخت نمونهٔ تک‌فایلی با تمام فونت‌ها و کتابخانه‌های محلی
const fs = require('node:fs')
const read = path => fs.readFileSync(path,'utf8')
const {outputFiles} = require('esbuild').buildSync({
  entryPoints:['studio.js'], bundle:true, write:false, minify:true, legalComments:'inline'
})
const fonts = ['mathlive/mathlive-fonts.css', ...[400,700].map(w=>'@fontsource/vazirmatn/arabic-'+w+'.css')]
 .map(path=>read('node_modules/'+path).replace(/url\(([^)]+)\)/g,(_,file)=>{
   const bytes=fs.readFileSync(require('path').join('node_modules',require('path').dirname(path),file))
   return 'url(data:font/'+file.split('.').pop()+';base64,'+bytes.toString('base64')+')'
 })).join('\n')
const math=fs.readFileSync('node_modules/mathlive/mathlive.min.js').toString('base64')
const html=read('studio.html').replace('/*fonts*/',()=>fonts)
 .replace('/*bundle*/',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
 .replace('<script>',()=>'<script src="data:text/javascript;base64,'+math+'"></script><script>')
 .replace("script-src 'unsafe-inline'", "script-src 'unsafe-inline' data:")
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/QuestionEditor.html',html)
