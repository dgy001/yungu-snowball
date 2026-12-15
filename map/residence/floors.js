import { columns } from './survey.js'
export const residenceHeights = [0.125, 5.16, 8.52, 11.88, 15.24, 18.6, 21.96]
export const inResidence = (x, z) => x >= 154 && x < 231 && z >= 14 && z < 67
export function loadResidence(source = columns, offset = 0) {
  const b = atob(source)
  let cursor = 0
  const byte = () => b.charCodeAt(cursor++)
  const word = () => byte() + 256 * byte()
  const long = () => word() + 65536 * word()
  const book = Array.from({ length: long() }, () =>
    Array.from({ length: byte() }, () => offset + (byte() - 1) / 8),
  )
  const cells = new Map()
  while (cursor < b.length) {
    const first = long(),
      col = book[word()],
      count = byte()
    for (let i = 0; i < count; i++) cells.set(first + i, col)
  }
  return cells
}
