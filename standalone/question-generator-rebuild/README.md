# QuestionGenerator

[Standalone documentation in Persian](docs/README.md) covers scope, architecture, development and test evidence.

Initial standalone frontend for authoring a single question. Edits live in memory. Refreshing or starting a new question clears them. There is no backend, file storage, export or Word conversion. The disabled buttons show the planned workshop layout.

## Local development

Use Node 24 and npm 11. From this directory run `npm ci`, then `npm run dev -- --host 127.0.0.1`. With a populated npm cache you can install using `npm ci --offline --ignore-scripts`. Runtime fonts, icons and MathLive assets are local. Optional fonts such as B Nazanin require local installation.

Run `npm run lint` to check the source, tests and Vite configuration with Oxlint and run the project convention checks. Warnings fail the command. Run `npm test` and `npm run build` (includes strict type checking). Run `npm run test:browser` after building with desktop Chrome installed. The browser test uses loopback, a synthetic clipboard and ports 4187 and 4191. It writes qgr-*.png screenshots of synthetic input to the OS temp directory. Use `npm run preview -- --host 127.0.0.1` for the production build.

## Try it

Type `اگر ABC و ` including the last space. Use «فرمول» to insert `f(-2)`, then type ` باشد.`. Open «ساختار بند» below the paper. Place the caret between A and B. Type ب, press Backspace, undo and redo. Expect 5 → 7 → 5 → 7 → 5 units. Click a row to inspect it. Click a formula on the paper to edit it. Escape cancels. The scope selector controls direction. Inline selection uses «عبارت» and alignment always needs a container.

## Interface language

Use the language selector in the header to switch between Persian (default, RTL) and English (LTR). Switching keeps the current document, paragraph directions, selection and undo history. User content, formula source, unit IDs and diagnostic codes stay unchanged. Reloading the demo restores Persian.

## React host

Import `QuestionGenerator`, `QuestionPreviewer` and the type `IAuthoringDocument` from `./src` in a React + Vite host with the Tailwind Vite plugin. See `tests/host.tsx` for the two-editor example. Supply an optional initialValue once per mount. Use a new React key for another session. Keep the latest onChange value to render the independent preview. Set inspect to expose the optional inspector. The standalone shell enables it and supplies onNew. The document is an internal authoring representation.

Both components accept an optional `locale` of type `TLocale` (`'fa'` or `'en'`). Supply `onLocaleChange` to show a controlled selector in the editor. The host can instead choose the language for each instance directly. Only the demo updates the page title and document direction. Existing public type imports such as `AuthoringDocument`, `GeneratorProps` and `PreviewProps` remain available.

```tsx
const [locale, setLocale] = useState<TLocale>('fa');
const [value, setValue] = useState<IAuthoringDocument>();
return (
  <>
    <QuestionGenerator locale={locale} onLocaleChange={setLocale} onChange={setValue} />
    {value && <QuestionPreviewer locale={locale} value={value} />}
  </>
);
```

The ProseMirror plugin derives logical ranges in UTF-16 offsets relative to each paragraph. A formula or soft break occupies one position. Session IDs, selections and recent events stay outside the authoring value. Text direction is based on script and context. Shared Persian and Arabic characters do not uniquely identify a language. For another unit, add the value type, validator, command, node adapter, document conversion and renderer. Keep script detection inside TextUnit.
