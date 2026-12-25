import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const [pinFile,endpoint='ws://snow.example.com/connect',output='dist/联机启动.html'] = process.argv.slice(2)
const pin = readFileSync(pinFile,'utf8').trim()
if (Buffer.from(pin,'base64').length !== 65) throw Error('Invalid server pin')
const { outputFiles } = await build({ entryPoints:['transport/launch.js'], bundle:true, write:false,
  define:{ SERVER_PIN:JSON.stringify(pin), ENDPOINT:JSON.stringify(endpoint) } })
const template = readFileSync('server/login.html','utf8').split('<script>')[0]
mkdirSync('dist',{recursive:true})
writeFileSync(output, template+'<script>'+outputFiles[0].text+'</script></html>')
