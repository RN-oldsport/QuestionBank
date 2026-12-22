// مقایسهٔ محلی دو ویرایشگر با متن ساختگی و بدون ذخیره یا ارسال سؤال
import { Editor, Node } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { ClassicEditor, Essentials, Paragraph, Bold, Italic, Underline, PasteFromOffice, List } from 'ckeditor5'

MathfieldElement.fontsDirectory = './node_modules/mathlive/fonts'
MathfieldElement.soundsDirectory = null
const sample = '<p>اگر سرعت خودرو (v = −12.5 m/s) باشد، مقدار <strong>x²</strong> در مرحلهٔ B چقدر است؟</p>'
const fraction = Node.create({
  name: 'formula', group: 'inline', inline: true, atom: true,
  addAttributes: () => ({ latex: { default: '\\frac{12}{4}' } }),
  renderHTML: ({ node }) => ['span', node.attrs.latex],
  addNodeView: () => ({ node, getPos, editor }) => {
    const dom = document.createElement('math-field')
    dom.contentEditable = 'false'
    dom.value = node.attrs.latex
    dom.addEventListener('input', () => {
      const pos = getPos()
      if (typeof pos === 'number') editor.view.dispatch(editor.state.tr.setNodeMarkup(pos, undefined, { latex: dom.value }))
    })
    return { dom, stopEvent: () => true, ignoreMutation: () => true,
      update(next) {
        if (next.type !== node.type) return false
        if (dom.value !== next.attrs.latex) dom.value = next.attrs.latex
        return true
      }
    }
  }
})
const tip = new Editor({ element: document.querySelector('#tip'), extensions: [StarterKit, fraction],
  textDirection: 'rtl', content: sample + '<p>حاصل کسر را بنویسید. </p>' })
const insert = () => tip.chain().focus().insertContent({ type: 'formula' }).run()
tip.commands.focus('end')
tip.commands.setTextSelection(tip.state.doc.content.size - 1)
insert()
for (const [label, action] of Object.entries({
  'پررنگ':'toggleBold', 'کج':'toggleItalic', 'زیرخط':'toggleUnderline', 'فهرست':'toggleBulletList',
  'فرمول':null, 'واگرد':'undo', 'بازانجام':'redo'
})) {
  const button = document.createElement('button')
  button.textContent = label
  button.onclick = action ? () => tip.chain().focus()[action]().run() : insert
  document.querySelector('#bar').append(button)
}
ClassicEditor.create(document.querySelector('#ck'), {
  licenseKey: 'GPL', language: { ui: 'en', content: 'fa' }, initialData: sample,
  plugins: [Essentials, Paragraph, Bold, Italic, Underline, PasteFromOffice, List],
  toolbar: ['bold','italic','underline','bulletedList','undo','redo']
}).catch(error => { document.querySelector('#ck').textContent = error.message })
