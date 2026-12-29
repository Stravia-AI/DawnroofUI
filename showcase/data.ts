export function tabs(labels: string[]) {
  return labels.map((label, i) => ({ label, id: String(i), href: `#view-${i}` }))
}

export const nodes = ['上海一站', '杭州二站', '南京一站', '宁波三站', '上海二站', '合肥一站']
const messages = ['上游响应超时', '负载均衡已恢复', '路由表更新', '队列接近上限', '健康检查通过']
export const events = Array.from({ length: 36 }, (_, i) => ({
  time: `14:${String(59 - i).padStart(2, '0')}:12`,
  node: nodes[i % nodes.length],
  message: messages[i % messages.length],
  level: i % 5 === 0 ? '异常' : i % 5 === 3 ? '提醒' : '正常',
  latency: i % 5 === 0 ? 3000 : 46 + (i * 17) % 70,
}))
