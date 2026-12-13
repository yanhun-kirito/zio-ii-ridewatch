// Software rasterizer for devices without accelerated WebGL.
export function software(T, canvas, parts, getView) {
  const ctx = canvas.getContext('2d'),
    maps = new Map()
  function bake(part, M, scale, sig) {
    let bounds = new T.Box3()
    for (let o of part.children)
      if (o.isMesh) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
        bounds.union(o.geometry.boundingBox.clone().applyMatrix4(M))
      }
    const x0 = Math.floor(bounds.min.x * scale) - 2,
      y0 = Math.floor(-bounds.max.y * scale) - 2,
      W = Math.ceil(bounds.max.x * scale) - x0 + 3,
      H = Math.ceil(-bounds.min.y * scale) - y0 + 3
    let buf = new Uint8ClampedArray(4 * W * H),
      zb = new Float32Array(W * H).fill(-1e6)
    for (let o of part.children) {
      if (!o.isMesh || o.material.opacity < 0.2) continue
      let g = o.geometry,
        v = g.attributes.position.array,
        n = g.attributes.normal.array,
        ix = g.index.array
      let mat = M.elements
      let p = new Float32Array(v.length),
        light = new Float32Array(v.length / 3),
        shine = new Float32Array(light.length)
      let pix = o.material.userData.pixels,
        uv = g.attributes.uv?.array
      let col = o.material.color.clone().convertLinearToSRGB(),
        m = o.material.metalness
      let R = col.r * 255,
        G = col.g * 255,
        B = col.b * 255
      for (let j = 0, k = 0; j < v.length; j += 3, k++) {
        let a = v[j],
          b = v[j + 1],
          c = v[j + 2]
        p[j] = -x0 + scale * (mat[0] * a + mat[4] * b + mat[8] * c + mat[12])
        p[j + 1] = -y0 - scale * (mat[1] * a + mat[5] * b + mat[9] * c + mat[13])
        p[j + 2] = mat[2] * a + mat[6] * b + mat[10] * c + mat[14]
        a = n[j]
        b = n[j + 1]
        c = n[j + 2]
        let x = mat[0] * a + mat[4] * b + mat[8] * c,
          y = mat[1] * a + mat[5] * b + mat[9] * c,
          z = mat[2] * a + mat[6] * b + mat[10] * c
        let spec = Math.max(0, 0.33 * x + 0.43 * y + 0.841 * z)
        spec *= spec
        spec *= spec
        spec *= spec
        spec *= spec
        spec *= spec
        light[k] =
          0.54 +
          0.49 * Math.max(0, 0.47 * x + 0.7 * y + 0.53 * z) +
          0.28 * Math.max(0, -x + 0.36 * y) +
          m * (0.25 * Math.max(0, 1 - Math.abs(y * z * 2 - 0.44) * 4) - 0.07)
        shine[k] = (spec * 112 + Math.max(0, 1 - Math.abs(z) * 3) * 65) * (0.29 + m)
      }
      for (let j = 0; j < ix.length; j += 3) {
        let A = ix[j],
          B1 = ix[j + 1],
          C = ix[j + 2],
          a = A * 3,
          b = B1 * 3,
          c = C * 3,
          x = p[a],
          y = p[a + 1],
          xx = p[b],
          yy = p[b + 1],
          u = p[c],
          v1 = p[c + 1]
        let bx = xx - x,
          by = yy - y,
          cx = u - x,
          cy = v1 - y,
          d = bx * cy - by * cx
        if (d >= -0.001) continue
        let xmin = Math.max(0, Math.ceil(Math.min(x, xx, u))),
          xmax = Math.min(W - 1, Math.floor(Math.max(x, xx, u))),
          ymin = Math.max(0, Math.ceil(Math.min(y, yy, v1))),
          ymax = Math.min(H - 1, Math.floor(Math.max(y, yy, v1)))
        if (xmin > xmax) continue
        for (let Y = ymin; Y <= ymax; Y++)
          for (let X = xmin; X <= xmax; X++) {
            let l = ((X - x) * cy - (Y - y) * cx) / d,
              h = ((Y - y) * bx - (X - x) * by) / d,
              t = 1 - l - h
            if (l < 0 || h < 0 || t < 0) continue
            let Z = t * p[a + 2] + l * p[b + 2] + h * p[c + 2],
              k = Y * W + X
            if (Z < zb[k]) continue
            zb[k] = Z
            let L = t * light[A] + l * light[B1] + h * light[C],
              S = t * shine[A] + l * shine[B1] + h * shine[C]
            if (pix) {
              let xTex = Math.min(
                579,
                Math.max(0, Math.floor(580 * (t * uv[2 * A] + l * uv[2 * B1] + h * uv[2 * C]))),
              )
              let yTex = Math.min(
                559,
                Math.max(0, Math.floor(560 * (t * uv[2 * A + 1] + l * uv[2 * B1 + 1] + h * uv[2 * C + 1]))),
              )
              let ss = (xTex + yTex * 580) * 4
              R = pix[ss]
              G = pix[ss + 1]
              B = pix[ss + 2]
              L = L * 0.43 + 0.6
              S *= 0.4
            }
            k *= 4
            let alpha = o.material.opacity
            buf[k] = (R * L + S) * alpha + buf[k] * (1 - alpha)
            buf[k + 1] = (G * L + S) * alpha + buf[k + 1] * (1 - alpha)
            buf[k + 2] = (B * L + S) * alpha + buf[k + 2] * (1 - alpha)
            buf[k + 3] = 255
          }
      }
    }
    return { x0, y0, W, H, colors: new Uint32Array(buf.buffer), depth: zb, sig }
  }
  let img, zbuf, dest
  return {
    shadowMap: {},
    setPixelRatio() {},
    setSize() {},
    render(scene, cam) {
      const { w, h, zoom, mode } = getView()
      let scale = Math.min(2.15, Math.max(0.75, (w * 1.83) / (mode > 3 ? 460 : 977)) * Math.min(zoom, 1.6))
      let W = Math.min(1580, Math.ceil(cam.right * 2 * scale)),
        H = Math.round((W * h) / w)
      if (!img || W !== img.width || H !== img.height) {
        canvas.width = W
        canvas.height = H
        img = ctx.createImageData(W, H)
        dest = new Uint32Array(img.data.buffer)
        zbuf = new Float32Array(W * H)
      }
      dest.fill(0)
      zbuf.fill(-1e6)
      let ratio = W / (2 * cam.right * scale)
      for (let part of parts) {
        let M = new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse, part.matrixWorld)
        let [x, y, z] = M.elements.slice(12)
        M.setPosition(0, 0, 0)
        let sig = [...M.elements.slice(0, 12).map((a) => a.toFixed(5)), scale].join(',')
        let m = maps.get(part)
        if (!m || m.sig !== sig) {
          m = bake(part, M, scale, sig)
          maps.set(part, m)
        }
        let X = Math.round(W * 0.5 + ratio * (m.x0 + x * scale)),
          Y = Math.round(H * 0.5 + ratio * (m.y0 - y * scale))
        let x1 = Math.min(W, X + Math.floor(m.W * ratio)),
          y1 = Math.min(H, Y + Math.floor(m.H * ratio))
        for (let j = Math.max(0, Y); j < y1; j++) {
          let offset = Math.floor((j - Y) / ratio) * m.W,
            base = j * W
          for (let i = Math.max(0, X); i < x1; i++) {
            let k = offset + Math.floor((i - X) / ratio),
              p = base + i,
              l = m.depth[k] + z
            if (l <= zbuf[p] || l < -9e5) continue
            zbuf[p] = l
            dest[p] = m.colors[k]
          }
        }
      }
      ctx.putImageData(img, 0, 0)
    },
  }
}
