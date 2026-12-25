import { ephemeral, verify } from './channel.js'

export function connect(endpoint, pin, onReady, onData, onClose) {
  const socket = new WebSocket(endpoint)
  socket.binaryType = 'arraybuffer'
  let session, incoming = Promise.resolve(), outgoing = Promise.resolve(), failed = false
  const local = ephemeral()
  const timeout = setTimeout(fail, 15000)
  function fail() {
    failed = true
    socket.close()
  }
  socket.onopen = () => local.then(({ pub }) => socket.send(pub)).catch(fail)
  socket.onmessage = ({ data }) => {
    incoming = incoming.then(async () => {
      if (failed) return
      if (typeof data === 'string' || data.byteLength > 300000) return fail()
      if (!session) {
        session = await verify(await local, new Uint8Array(data), pin)
        clearTimeout(timeout)
        onReady(send)
      } else await onData(await session.open(data))
    }).catch(fail)
  }
  socket.onclose = event => {
    clearTimeout(timeout)
    incoming.finally(() => onClose(event.code))
  }
  function send(m) {
    const bytes = new TextEncoder().encode(JSON.stringify(m))
    outgoing = outgoing.then(async () => {
      if (failed || socket.readyState !== 1) return
      socket.send(await session.seal(bytes))
    }).catch(fail)
  }
  return socket
}

export async function unpack(bytes, compressed = false) {
  if (compressed) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return new Response(stream).text()
  }
  return new TextDecoder().decode(bytes)
}
