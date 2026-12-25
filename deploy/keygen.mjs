import { generateKeyPairSync } from 'node:crypto'
import { writeFileSync } from 'node:fs'
const {privateKey,publicKey} = generateKeyPairSync('ec',{namedCurve:'prime256v1'})
const priv = privateKey.export({type:'pkcs8',format:'der'}).toString('base64')
const pub = publicKey.export({type:'spki',format:'der'}).subarray(-65).toString('base64')
writeFileSync('.env.signing',`GAME_SIGNING_KEY=${priv}\n`,{flag:'wx',mode:0o600})
writeFileSync('snow.pub',pub+'\n',{flag:'wx'})
