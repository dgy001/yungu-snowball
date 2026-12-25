import { build } from 'esbuild'
import { copyFileSync, mkdirSync, chmodSync, mkdtempSync, renameSync, rmdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const game = '云谷雪球大战-联机版.html'
const service = 'dist/service', lan = 'dist/lan'
async function bundle(entry, dir, file) {
  mkdirSync(dir,{recursive:true})
  await build({entryPoints:[entry], platform:'node', target:'node22', bundle:true,
    outfile:`${dir}/${file}`, external:['bufferutil','utf-8-validate']})
  copyFileSync('node_modules/ws/LICENSE',`${dir}/ws-LICENSE`)
  copyFileSync('docs/R7.2.md',`${dir}/使用说明.md`)
}
function archive(dir, name, files) {
  // Use a fresh archive and explicit allowlist, never include local configuration.
  const tmp = mkdtempSync('dist/.pack-')
  const out = resolve(tmp,'release.zip')
  execFileSync('zip',['-q',out,...files],{cwd:dir})
  renameSync(out,`dist/${name}.zip`)
  rmdirSync(tmp)
}
await bundle('server/index.js',service,'server.cjs')
await bundle('server/local.js',lan,'lan.cjs')
for (const file of ['yungu-snowball.service','game.caddy']) copyFileSync(`deploy/${file}`,`${service}/${file}`)
copyFileSync(`dist/${game}`,`${lan}/${game}`)
copyFileSync('deploy/lan.command',`${lan}/启动局域网.command`)
chmodSync(`${lan}/启动局域网.command`,0o755)
if (process.platform === 'darwin') {
  copyFileSync(resolve(process.execPath,'../../LICENSE'),`${lan}/node-LICENSE`)
  copyFileSync(process.execPath,`${lan}/node`)
  chmodSync(`${lan}/node`,0o755)
  archive(lan,`局域网-r7.2-macOS-${process.arch}`,[game,'启动局域网.command','lan.cjs','node','node-LICENSE','ws-LICENSE','使用说明.md'])
  archive(service,'服务器更新-r7.2',['server.cjs','ws-LICENSE','game.caddy','yungu-snowball.service','使用说明.md'])
}
