// The launcher pins the server signing key. Both ECDH keys change on every connection.
const curve = { name: 'ECDH', namedCurve: 'P-256' }
const signature = { name: 'ECDSA', hash: 'SHA-256' }
const enc = new TextEncoder()
const context = enc.encode('yungu-snowball/channel/1')
const subtle = crypto.subtle
export const signing = { name: 'ECDSA', namedCurve: 'P-256' }

export async function ephemeral() {
  const pair = await subtle.generateKey(curve, false, ['deriveBits'])
  const pub = new Uint8Array(await subtle.exportKey('raw', pair.publicKey))
  return { pub, key: pair.privateKey }
}

function nonce() {
  let counter = 0n
  return () => {
    if (counter >= 2n ** 32n) throw Error('Channel expired')
    const iv = new Uint8Array(12)
    new DataView(iv.buffer).setBigUint64(4, counter++)
    return { name: 'AES-GCM', iv }
  }
}

async function channel(local, remote, transcript, server) {
  const peer = await subtle.importKey('raw', remote, curve, false, [])
  const secret = await subtle.deriveBits({ name: 'ECDH', public: peer }, local.key, 256)
  const base = await subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey'])
  const salt = await subtle.digest('SHA-256', transcript)
  const derive = side => subtle.deriveKey({ name:'HKDF', hash:'SHA-256', salt, info:enc.encode(side) },
    base, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt'])
  const [up,down] = await Promise.all([derive('client'),derive('server')])
  const send = nonce(), receive = nonce()
  return {
    seal: bytes => subtle.encrypt(send(), server ? down : up, bytes),
    open: bytes => subtle.decrypt(receive(), server ? up : down, bytes),
  }
}

export async function accept(client, key) {
  if (client.length !== 65) throw Error('Invalid handshake')
  const local = await ephemeral()
  const transcript = new Uint8Array([...context, ...client, ...local.pub])
  const session = await channel(local, client, transcript, true)
  const proof = await subtle.sign(signature, key, transcript)
  return { session, reply: new Uint8Array([...local.pub, ...new Uint8Array(proof)]) }
}

export async function verify(local, reply, pin) {
  if (reply.length !== 129) throw Error('Invalid handshake')
  const remote = reply.slice(0,65)
  const transcript = new Uint8Array([...context, ...local.pub, ...remote])
  const key = await subtle.importKey('raw', pin, signing, false, ['verify'])
  if (!await subtle.verify(signature, key, reply.slice(65), transcript)) throw Error('Server identity mismatch')
  return channel(local, remote, transcript, false)
}
