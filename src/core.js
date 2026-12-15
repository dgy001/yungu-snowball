export const perimeter = [-46, 245, -245, 86],
  step = 1 / 60,
  clamp = (a, b, c) => Math.max(b, Math.min(c, a)),
  tau = Math.PI * 2
export const colors = [
  '#df2036',
  '#f94c43',
  '#ff901f',
  '#8646d8',
  '#3aaa4c',
  '#eb4d96',
  '#227be4',
  '#e2ac17',
]
export const names = ['你', '橘子', '阿柚', '芋圆', '青团', '桃桃', '海盐', '布丁']
export const rank = (players) =>
  [...players]
    .sort((a, b) => b.score - a.score || a.id - b.id)
    .map((a) => ({ ...a, rank: 1 + players.filter((b) => b.score > a.score).length }))
export const len = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const houses = ['旸谷', '容川', '栖云', '含谿', 'G11', 'G12']
export const uniforms = ['#f47311', '#1a1f2b', '#1964dd', '#9a39d4', '#1d70dc', '#ec3245']
