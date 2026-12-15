import './tools/prepare.mjs'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import fs from 'node:fs'
const read = (p) => fs.readFileSync(p, 'utf8')
const bundle = await build({
  plugins: [
    {
      name: 'packed',
      setup(b) {
        b.onLoad({ filter: /\.glb$/ }, (args) => ({
          contents: gzipSync(fs.readFileSync(args.path), { level: 7 }),
          loader: 'binary',
        }))
      },
    },
  ],
  loader: { '.webp': 'dataurl', '.jpg': 'dataurl', '.bin': 'binary' },
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  target: 'es2021',
  minify: true,
  legalComments: 'inline',
})
const css = read('src/style.css')
  .replace('~~font~~', fs.readFileSync('src/title.woff2').toString('base64'))
  .replace(
    /FONT\(([^)]+)\)/g,
    (_, f) =>
      'url(data:font/woff2;base64,' +
      fs.readFileSync('node_modules/@fontsource/' + f + '.woff2').toString('base64') +
      ')',
  )
const notice =
  read('OFL.txt') +
  '\n' +
  ['three', 'lucide', '@fontsource/barlow-condensed', '@fontsource/outfit']
    .map((f) => f + '\n' + read('node_modules/' + f + '/LICENSE'))
    .join('\n')
    .replaceAll('--', '- -')
const html = read('src/index.html')
  .replace('/*css*/', () => css)
  .replace('/*code*/', () => bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
  .replace('<!--license-->', '<!--\n' + notice + '\n-->')
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', html)
console.log('YUNGU SNOWBALL • ' + Math.ceil(Buffer.byteLength(html) / 1024) + ' KiB')
