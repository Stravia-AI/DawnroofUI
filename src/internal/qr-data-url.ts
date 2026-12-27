// 仅作为 img 源，不把解码内容注入文档。
export function isQrDataUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !/^data:image\/(?:png|svg\+xml|webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return false
  const payload = value.slice(value.indexOf(',') + 1)
  return payload.length % 4 === 0
}
