// Both renderers share the original 580 × 560 UV layout. All paint is generated locally.
export function applyFinish(T, model) {
  const finishes = new Map()
  model.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.geometry.attributes.uv) return
    const material = mesh.material
    if (finishes.has(material)) return
    const canvas = document.createElement('canvas')
    canvas.width = 580
    canvas.height = 560
    const c = canvas.getContext('2d')
    if (material.name === 'Dial artwork') dial(c)
    else steel(c)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.flipY = false
    tex.anisotropy = 4
    material.map = tex
    material.userData.pixels = c.getImageData(0, 0, 580, 560).data
    finishes.set(material, tex)
  })
}

function steel(c) {
  const g = c.createLinearGradient(100, 0, 420, 560)
  for (const [at, color] of [
    [0, '#9298a4'],
    [0.27, '#e2e6ec'],
    [0.43, '#a8acb9'],
    [0.68, '#d2d7e3'],
    [1, '#7c8495'],
  ])
    g.addColorStop(at, color)
  c.fillStyle = g
  c.fillRect(0, 0, 580, 560)
  c.fillStyle = 'rgba(55,61,73,.08)'
  for (let j = 0; j < 560; j += 3) c.fillRect(0, j, 580, 1)
}

function dial(c) {
  c.translate(300, 280)
  const g = c.createRadialGradient(0, -30, 12, 0, 0, 190)
  g.addColorStop(0, '#403850')
  g.addColorStop(0.7, '#191727')
  g.addColorStop(1, '#070713')
  c.fillStyle = g
  c.fillRect(-300, -280, 580, 560)
  for (const radius of [52, 56, 92, 122, 129, 150, 155]) {
    c.strokeStyle = radius === 150 ? '#c69952' : '#82778a'
    c.lineWidth = radius === 150 ? 3 : 1
    c.beginPath()
    c.arc(0, 0, radius, 0, Math.PI * 2)
    c.stroke()
  }
  for (let i = 0; i < 60; i++) {
    c.save()
    c.rotate((i * Math.PI) / 30)
    const major = i % 5 === 0
    c.fillStyle = major ? '#ffe6a7' : '#c6bdcf'
    c.fillRect(major ? -3 : -1, -145, major ? 6 : 2, major ? 18 : 9)
    c.restore()
  }
  // Paired hour markers and sweeping hands, separate from the case finish.
  for (const s of [-1, 1]) {
    c.fillStyle = '#f9e0a0'
    c.fillRect(s * 10 - 5, -112, 10, 37)
    c.fillStyle = '#ff408c'
    c.fillRect(s * 10 - 4, 81, 8, 30)
    c.save()
    c.translate(4, 15)
    c.rotate(s * 0.64)
    c.shadowColor = '#b20050'
    c.shadowBlur = 12
    c.fillStyle = '#f52680'
    c.beginPath()
    c.moveTo(0, -161)
    c.lineTo(14, -53)
    c.lineTo(5, 11)
    c.lineTo(-5, 11)
    c.lineTo(-14, -53)
    c.closePath()
    c.fill()
    c.shadowBlur = 0
    c.strokeStyle = '#ffd8eb'
    c.lineWidth = 3
    c.stroke()
    c.fillStyle = '#ffb6dc'
    c.fillRect(-2, -123, 4, 119)
    c.restore()
  }
}
