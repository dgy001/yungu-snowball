import { addresses, lanServer } from './lan.js'
import { accessSync } from 'node:fs'

const html = '云谷雪球大战-联机版.html'
accessSync(html)
const port = 3215
const service = lanServer(html)
service.on('error',err=>{
  console.error(err.code === 'EADDRINUSE' ? '3215 端口已占用，请检查是否已启动。' : err.message)
  process.exitCode = 1
})
service.listen(port,process.env.SNOW_LOOPBACK === '1' ? '127.0.0.1' : '0.0.0.0',()=>{
  console.log(`\n云谷雪球大战 r7.2 · 本机打开 http://127.0.0.1:${port}/`)
  const ips = process.env.SNOW_LOOPBACK === '1' ? [] : addresses()
  for (const ip of ips) console.log(`同一局域网玩家打开 http://${ip}:${port}/`)
  if (!ips.length) console.log('暂无可分享的内网 IPv4 地址。连接 Wi-Fi 后请重新启动。')
  console.log('仅在可信网络中使用。请保持窗口开启。按 Control+C 停止服务并清空房间。')
})
