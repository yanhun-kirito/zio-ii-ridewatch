export async function applyFinish(T, model) {
  const artwork = new Image()
  artwork.src = new URL('../assets/art.webp', import.meta.url).href
  await artwork.decode()

  const tex = new T.Texture(artwork)
  tex.colorSpace = T.SRGBColorSpace
  tex.flipY = false
  tex.anisotropy = 4
  tex.needsUpdate = true
  let face = document.createElement('canvas')
  face.width = 580
  face.height = 560
  let c = face.getContext('2d')
  c.drawImage(artwork, 0, 0)
  let pix = c.getImageData(0, 0, 580, 560).data
  model.traverse((o) => {
    if (o.isMesh && o.geometry.attributes.uv) {
      o.material.map = tex
      o.material.needsUpdate = true
      o.material.userData.pixels = pix
    }
  })
}
