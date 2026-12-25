import { connect, unpack } from './client.js'

export const standalone = typeof SERVER_PIN !== 'undefined' && !!SERVER_PIN
const pin = standalone && Uint8Array.from(atob(SERVER_PIN), c => c.charCodeAt(0))
let session

export function request(message) {
  const current = session
  return new Promise((resolve, reject) => {
    if (!standalone || location.protocol !== 'file:' || !crypto.subtle || !window.DecompressionStream)
      return reject(Error('请用新版 Chrome 或 Edge 直接打开本地 HTML 文件。'))
    const socket = connect(ENDPOINT, pin, send => {
      send(message)
      message = null
    }, async bytes => {
      resolve(JSON.parse(await unpack(bytes, true)))
      socket.close()
    }, code => {
      clearTimeout(timer)
      if (code === 4401 && session === current) session = null
      const error = Error(code === 4401 ? '登录已过期，请重新验证。' : '连接失败，请检查网络和服务器版本。')
      error.code = code
      reject(error)
    })
    const timer = setTimeout(() => socket.close(), 18000)
  })
}

export function account() {
  if (session && session.deadline > Date.now()) return session.account
}
export async function login(name, password, active = () => true) {
  const info = await request({type:'signin', name, password})
  if (!info.ticket) throw Error(info.error === 'limit' ? '尝试次数过多，请稍后再试。' : '服务器口令错误或已过期。')
  if (!active()) return request({type:'logout',ticket:info.ticket})
  // An administrator can extend the pass while this page is open. The server enforces its current expiry.
  session = {ticket:info.ticket, deadline:Date.now()+(info.maxUntil ?? info.until)-info.now, account:{name:info.name}}
}
export async function logout() {
  const ticket = session?.ticket
  session = null
  if (ticket) await request({type:'logout', ticket})
}
export function roomLink(ready, receive, close) {
  const current = session
  return connect(ENDPOINT, pin,
    send => ready(m => send(m.type === 'party' ? {...m,ticket:current?.ticket} : m)),
    async data => receive(JSON.parse(await unpack(data,true))), code => {
      if (code === 4401 && session === current) session = null
      close(code)
    })
}
