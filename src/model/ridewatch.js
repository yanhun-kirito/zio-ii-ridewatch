import { letters } from './letters.js'
// V15 procedural geometry. Units and part order are shared with the pivot setup.
export function build(T) {
  const root = new T.Group(),
    P = Math.PI,
    rad = P / 180,
    seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
    both = (f) => [-1, 1].forEach(f),
    { sin, cos } = Math
  let parent = root
  function group(name, x = 0, y = 0, z = 0) {
    let g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    g.name = name
    return g
  }
  function sub(g, f) {
    let h = parent
    parent = g
    f()
    parent = h
  }
  function mat(name, color, metalness = 0.55, roughness = 0.35) {
    return new T.MeshStandardMaterial({ name, color, metalness, roughness })
  }
  const black = mat('Carbon', 0x17161b, 0.33, 0.28),
    ash = mat('Graphite', 0x302e32, 0.28, 0.34),
    dark = mat('Recess', 0x07060b, 0.2, 0.52),
    gold = mat('Champagne gold', 0xffda5f, 0.75, 0.19),
    brass = mat('Bronze', 0xac711c, 0.74, 0.29),
    silver = mat('Platinum', 0xe3e5ed, 0.69, 0.19),
    tin = mat('Satin steel', 0xaeb1b9, 0.55, 0.29),
    chrome = mat('Polished steel', 0xfffeff, 0.8, 0.16),
    orange = mat('Amber', 0xff811c, 0.45, 0.22),
    pink = mat('Magenta', 0xfa0c76, 0.38, 0.24),
    pearl = mat('Iris', 0xffdbf1, 0.2, 0.23),
    rose = mat('Rose', 0xff8ec1, 0.28, 0.3),
    purple = mat('Smoked violet', 0x332338, 0.55, 0.17)
  pink.emissive.setHex(0x900038)
  pearl.emissive.setHex(0x321020)
  function mesh(g, m, x = 0, y = 0, z = 0) {
    let o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    parent.add(o)
    return o
  }
  function extr(m, pts, z, d, b = 1) {
    let shape = new T.Shape(pts.map((p) => new T.Vector2(...p)))
    shape.closePath()
    return mesh(
      new T.ExtrudeGeometry(shape, {
        depth: d,
        bevelEnabled: b > 0,
        bevelThickness: b,
        bevelSize: b,
        bevelSegments: 3,
      }),
      m,
      0,
      0,
      z,
    )
  }
  function box(m, x, y, z, w, h, d, b = 1, a = 0) {
    let u = w * 0.5 - b,
      v = h * 0.5 - b,
      o = extr(
        m,
        [
          [-u, -v],
          [u, -v],
          [u, v],
          [-u, v],
        ],
        z,
        d,
        b,
      )
    o.position.set(x, y, z)
    o.rotation.z = a * rad
    return o
  }
  function disc(m, x, y, z, r, d, r2 = r, n = 80) {
    let o = mesh(new T.CylinderGeometry(r2, r, d, n), m, x, y, z + d / 2)
    o.rotation.x = P / 2
    return o
  }
  function arc(m, x, y, z, r, R, d, a = 0, b = 360, n = 0) {
    n = n || Math.max(3, Math.ceil((b - a) / 3))
    let pts = seq(n + 1, (i) => (a + ((b - a - 0.001) * i) / n) * rad)
    let o = extr(
      m,
      pts.map((t) => [R * cos(t), R * sin(t)]).concat(pts.reverse().map((t) => [r * cos(t), r * sin(t)])),
      z,
      d,
      0,
    )
    o.position.x = x
    o.position.y = y
    return o
  }
  function screw(x, y, z, back = false) {
    sub(group('Fastener', x, y, z), () => {
      if (back) parent.rotation.y = P
      disc(dark, 0, 0, 0, 11, 2)
      disc(ash, 0, 0, 2, 8, 2, 7, 16)
      for (let a of [32, 122]) box(dark, 0, 0, 4, 11, 2, 1, 0.25, a)
    })
  }
  const shell = mat('Textured ABS', 0x22242b, 0.21, 0.33),
    lip = mat('Burnished edge', 0x35363c, 0.25, 0.28),
    crevice = mat('Parting line', 0x0a090f, 0.06, 0.57),
    ni = mat('Nickel recess', 0x818997, 0.62, 0.36),
    cast = mat('Crown stamp', 0x969fae, 0.47, 0.49)
  function wheel(x, y, z, r, len, a, m, n = 28) {
    sub(group('Crown', x, y, z), () => {
      parent.rotation.set(0, P / 2, a * rad, 'ZYX')
      disc(black, 0, 0, -6, r * 0.87, 14)
      disc(m, 0, 0, 6, r - 4, len - 12)
      disc(m, 0, 0, len - 6, r - 4, 6, r * 0.84)
      disc(m, 0, 0, len, r * 0.84, 3, r * 0.76)
      arc(m == black ? lip : tin, 0, 0, len + 3, r * 0.58, r * 0.68, 1.2)
      disc(shell, 0, 0, len + 3, r * 0.55, 1, r * 0.5, 40)
      box(black, 0, 0, len + 3.96, r * 0.88, 1.95, 0.34, 0.26)
      arc(shell, 0, 0, 6, r - 5, r - 1, 3)
      seq(n, (i) => {
        let t = (i * 360) / n
        box(
          m,
          (r - 4) * cos(t * rad),
          (r - 4) * sin(t * rad),
          9,
          r * 0.12,
          (r * 4) / n,
          len - 16,
          Math.min(2, r * 0.04),
          t,
        )
      })
    })
  }
  const mold = mat('Injection moulded ABS', 0x222328, 0.12, 0.38),
    highlight = mat('Embossing', 0x414149, 0.24, 0.4),
    label = mat('Ivory label', 0xf6f4f1, 0.02, 0.62)
  function clear(name, col, opacity) {
    let a = mat(name, col, 0.12, 0.16)
    a.transparent = true
    a.opacity = opacity
    a.depthWrite = false
    return a
  }
  const lucite = clear('Clear base', 0x9c9a95, 0.102),
    rim = clear('Acrylic rails', 0xced4d7, 0.33),
    ice = clear('Polished facets', 0xf2f7ff, 0.51),
    lensCover = clear('Crystal', 0xc0b3d5, 0.045)
  function lettering(msg, x, y, z, width, h, m, angle = 0) {
    let sum = [...msg].reduce((a, c) => a + letters[c][0], 0),
      u = -sum / 2
    let sg = group('Type', x, y, z)
    sg.rotation.z = angle * rad
    sub(sg, () => {
      for (let c of msg) {
        let [advance, loops] = letters[c]
        if (loops.length) {
          let p = new T.ShapePath()
          for (let loop of loops)
            loop.forEach(([a, b], k) =>
              p[k ? 'lineTo' : 'moveTo'](((u + a) * width) / sum, ((b - 380) * h) / 780),
            )
          let shapes = p.toShapes(true)
          if (shapes.length) mesh(new T.ExtrudeGeometry(shapes, { depth: 0.68, bevelEnabled: false }), m)
        }
        u += advance
      }
    })
  }
  function path(m, pts, z, r = 1.3, d = 1.2) {
    for (let j = 1; j < pts.length; j++) {
      let [x, y] = pts[j - 1],
        [a, b] = pts[j],
        l = Math.hypot(a - x, b - y)
      box(
        m,
        (x + a) / 2,
        (y + b) / 2,
        z,
        l + r,
        2 * r,
        d,
        Math.min(0.6, r * 0.55),
        Math.atan2(b - y, a - x) / rad,
      )
    }
  }
  function bolt(x, y, z, r, steel = false) {
    disc(dark, x, y, z, r, 1.5)
    arc(ash, x, y, z + 1, r * 0.82, r, 2.2)
    disc(steel ? chrome : ash, x, y, z + 1.5, r * 0.72, 2, r * 0.63, 32)
    for (let a of [45, -45]) box(dark, x, y, z + 3.5, r * 0.94, r * 0.24, 0.8, 0.3, a)
  }
  function rear(sign) {
    let right = sign < 0
    sub(group('Rear', 0, 0, -103), () => {
      parent.rotation.y = P
      let off = right ? 6 : -9
      // moulded battery side and the notched opposite shell
      if (right) {
        disc(black, off, 0, -1, 217, 16, 211, 128)
        {
          let lim = Math.asin(51 / 208),
            a = seq(122, (i) => -P + lim + ((2 * P - 2 * lim) * i) / 121)
          let profile = a.map((t) => [off + 208 * cos(t), 208 * sin(t)])
          profile.push([-174, 51], [-170, 47], [-170, -47], [-174, -51])
          extr(mold, profile, 15.8, 11.3, 1.03)
        }
        for (let a of [8, 42, 118, 208, 284, 321])
          for (let i = 0; i < 6; i++) arc(ash, off, 0, 1, 211, 219, 14, a + i * 3, a + i * 3 + 1.65)
      } else {
        let arr = seq(96, (i) => {
          let a = (55 + (250 * i) / 95) * rad
          return [off + 204 * cos(a), 204 * sin(a)]
        })
        let half = arr.concat([
          [107, -132],
          [75, -87],
          [63, -44],
          [59, 0],
          [63, 44],
          [75, 87],
          [107, 132],
        ])
        extr(mold, half, 0, 24, 4)
        for (let i = -4; i <= 4; i++) {
          let x = i * 17 - 8,
            h = Math.sqrt(204 ** 2 - (x - off) ** 2) - 129
          box(black, x, -129 - h / 2, 28, 9, h, 1.6, 1)
          box(ash, x + 4, -129 - h / 2, 29, 3, h, 1, 0.6)
          box(ash, x, 189, 28, 10, 15, 1, 1)
        }
      }
      both((j) => {
        for (let i = 0; i < 4; i++) {
          if (right)
            path(
              ash,
              [
                [-151 + i * 6, j * (95 + i * 10)],
                [-112 + i * 6, j * (95 + i * 10)],
                [-99 + i * 6, j * (107 + i * 10)],
              ],
              27.5,
              1.6,
              1.8,
            )
          else if (j < 0)
            path(
              ash,
              [
                [82, -111 - i * 11],
                [61, -111 - i * 11],
                [48, -125 - i * 11],
              ],
              28,
              1.6,
              1.8,
            )
        }
        if (j < 0 || right) {
          let X = right ? 147 : -155
          disc(black, X, j * 113, 27, 14, 2)
          disc(ash, X, j * 113, 29, 10, 1.8)
          path(
            black,
            [
              [X * 0.79, j * 89],
              [X * 0.79, j * 117],
              [X * 0.57, j * 144],
              [X * 0.57, j * 173],
            ],
            28,
            2.35,
          )
          path(
            ash,
            [
              [X * 0.76, j * 89],
              [X * 0.76, j * 114],
              [X * 0.54, j * 141],
              [X * 0.54, j * 170],
            ],
            28,
            1.5,
          )
        }
        if (!right) {
          let tab = [
            [64, 192],
            [100, 155],
            [120, 145],
            [158, 182],
            [165, 196],
            [165, 244],
            [72, 244],
          ].map(([x, y]) => [x, j * y])
          extr(black, tab, -14, 20, 2.1)
          extr(shell, tab, 6, 3, 1.2)
          path(
            mate,
            [
              [85, j * 226],
              [165, j * 226],
            ],
            9.5,
            2,
            1.2,
          )
          disc(crevice, 111, j * 224, 10, 18, 2)
          bolt(111, j * 224, 12, 14)
          seq(9, (i) => box(mold, 11 + i * 7, j * 226, -13, 4, 11, 20, 0.8))
        }
        if (!right) {
          box(black, -152, j * 170, -32, 47, 45, 33, 5, j * 48)
          bolt(-152, j * 170, 4, 12)
        }
      })
      if (right) {
        for (let j of [-1, 1]) {
          let f = (xs) => xs.map(([x, y]) => [x, j * y])
          extr(
            black,
            f([
              [-165, 199],
              [-165, 233],
              [-129, 255],
              [-82, 255],
              [-82, 202],
              [-111, 178],
            ]),
            -17,
            14,
            2,
          )
          disc(black, -125, j * 211, -4, 18, 16)
          disc(mate, -125, j * 211, 12, 16, 2)
          bolt(-125, j * 211, 14, 12)
          arc(rimABS, -125, j * 211, 13, 15, 16, 1.2, 43, 205)
          disc(ash, -140, j * 232, 1, 6, 1)
          box(ash, -108, j * 237, -1, 33, 1, 1, 0.3)
          for (let i = 0; i < 9; i++) box(ash, -75 + i * 6, j * 234, -15, 3, 17, 20, 1)
        }
        let cover = [
          [-100, 63],
          [-100, 167],
          [-64, 187],
          [-37, 187],
          [-37, 224],
          [37, 224],
          [37, 187],
          [68, 187],
          [108, 165],
          [108, 54],
        ]
        extr(dark, cover, 27, 3, 5)
        extr(mold, cover, 31, 3, 2.5)
        disc(black, 0, 194, 34, 27, 4)
        disc(mold, 0, 194, 38, 24, 2)
        bolt(0, 194, 40, 20, true)
        box(dark, 11, 124, 37, 9, 39, 1.2, 1.6)
        box(black, 11, 124, 38, 6, 33, 1, 0.6)
        box(ash, -46, 106, 37, 65, 54, 1, 1)
        box(mold, -46, 106, 38, 61, 51, 1, 0.85)
        arc(highlight, -46, 108, 40, 14, 19, 1, 40, 300)
        box(highlight, -46, 108, 40, 36, 6, 1, 0.5, -45)
        lettering('ボタン電池を', 4, 174, 37, 111, 10, highlight)
        lettering('なめたり、口に入れたり', 4, 160, 37, 140, 10, highlight)
        lettering('しないでください。', -8, 146, 37, 123, 10, highlight)
        lettering('LR44 ×3', 56, 125, 37, 60, 10, highlight)
        path(
          ash,
          [
            [23, 118],
            [23, 105],
            [88, 105],
            [88, 118],
            [23, 118],
          ],
          37,
          1,
        )
        lettering('＋   －', 55, 111, 37, 53, 8, highlight)
        disc(black, -98, -119, 28, 18, 4)
        disc(dark, -98, -119, 32, 12, 2)
        disc(tin, -98, -119, 34, 6, 2)
        path(
          black,
          [
            [-104, -158],
            [-80, -158],
            [-64, -174],
            [-64, -186],
          ],
          28,
          2,
        )
        extr(
          black,
          [
            [-50, -72],
            [54, -72],
            [54, -178],
            [42, -189],
            [-39, -189],
            [-50, -179],
          ],
          28,
          4,
          1,
        )
        extr(
          label,
          [
            [-40, -95],
            [43, -95],
            [43, -174],
            [35, -182],
            [-32, -182],
            [-40, -174],
          ],
          32.2,
          1,
          0.7,
        )
        const codeRows = [
          '11111110101011110111001111111',
          '10000010110001011010101000001',
          '10111010001000111011001011101',
          '10111010111001001100101011101',
          '10111010010010001111001011101',
          '10000010000111001101001000011',
          '11111110101010101010101111110',
          '00000000111111001111100000000',
          '10110111010000000110001001011',
          '10000101010101011011111110110',
          '10010011100111110110101110110',
          '10101100010111110010100001100',
          '01111010000110010101101101111',
          '00101100101101011111101100011',
          '11001111101110010101101101110',
          '11111100101010011011011110010',
          '11111010010110111110100100010',
          '01110101101111111100101100110',
          '10010011100000001010111011100',
          '00000000000010010110111111100',
          '01000111000111010010111111100',
          '00000010100101010011101011110',
          '11111110100111011111100010011',
          '10000010110000111100100010011',
          '10111010110100101100111111110',
          '10111010100111111011110111101',
          '10111010101110111010110111110',
          '10000010101110110010111111010',
          '11111110100110100001101100000',
        ]
        codeRows.forEach((row, j) => {
          for (let i = 0; i < 29; i++)
            if (row[i] === '1') {
              let k = i
              while (row[i + 1] === '1') i++
              box(dark, 2 + (k + i - 28) * 1.04, -105 - j * 2.08, 34, (i - k + 1) * 2.08, 2.09, 0.4, 0)
            }
        })
        lettering('2463940 024', 1, -172, 34, 60, 6.8, dark)
      } else {
        lettering('©2018 石森プロ', -8, 169, 28, 158, 14, highlight)
        lettering('・テレビ朝日・ADK・東映', 16, 149, 28, 173, 14, highlight)
        lettering('BANDAI 2018', -96, 131, 28, 114, 14, highlight)
        lettering('MADE IN CHINA', -76, 111, 28, 156, 14, highlight)
        path(
          ash,
          [
            [-180, 96],
            [-180, 68],
            [-201, 47],
            [-201, -47],
            [-180, -68],
            [-180, -98],
          ],
          28,
          2,
        )
      }
      let a = right ? 1 : -1
      // clear mounting sled
      if (right) {
        box(black, 0, 0, 27, 340, 152, 23, 5)
      } else {
        box(black, 0, 0, 45.4, 340, 152, 5.6, 1.85)
        let bridge = (v, z, d) =>
          extr(
            black,
            [
              [-155, -69],
              [v, -69],
              [v, -56],
              [120, -56],
              [117, -52],
              [117, 52],
              [120, 56],
              [v, 56],
              [v, 69],
              [-155, 69],
            ],
            z,
            d,
            1.55,
          )
        bridge(127, 22, 15)
        bridge(168, 36.8, 8)
        box(black, -162, 0, 36.8, 16, 142, 9, 1.5)
      }
      box(ash, 0, 0, 50, 337, 136, 5, 3)
      box(black, 0, 0, 55, 330, 127, 3, 2)
      for (let j of [-1, 1]) {
        for (let x of right ? [-110, 129] : [-132, 47]) {
          let y = j * (right ? 32 : 41)
          disc(dark, x, y, 57, 18, 3)
          disc(ash, x, y, 60, 14, 2)
          bolt(x, y, 62, 11)
          arc(lucite, x, y, 63, 13, 16, 8)
          disc(ash, x, y, 66, 9, 3)
          disc(mold, x, y, 69, 6, 1)
          arc(rim, x, y, 71, 8, 10, 2)
        }
      }
      box(lucite, 0, 0, 64, 349, 192, 11, 4)
      both((j) => {
        box(rim, 0, j * 83, 54, 349, 32, 22, 5)
        box(ice, 0, j * 94, 75, 342, 2, 1, 0.6)
        box(lucite, 0, j * 71, 78, 340, 3.5, 2, 0.9)
        box(lucite, 0, j * 74, 49, 341, 9, 17, 2)
        box(rim, 0, j * 79, 77, 334, 2.2, 1.5, 0.4)
        box(ice, 0, j * 65, 75, 332, 3, 3, 1)
        box(rim, 0, j * 91, 75, 341, 5, 3, 1.4)
        box(rim, 63 * a, j * 102, 59, 26, 19, 12, 3)
        box(rim, j * 167, 0, 58, 14, 178, 17, 3)
        box(ice, j * 157, 0, 75, 2.2, 124, 1, 0.4)
      })
      for (let i = -1; i <= 1; i++) {
        box(rim, a * 105, i * 31, 75, 116, 14, 10, 2)
        box(lucite, a * 105, i * 31 - 6, 85, 110, 1.5, 1, 0.35)
        box(ice, a * 105, i * 31 + 5, 84, 110, 2, 1.4, 0.6)
        box(rim, a * 105, i * 31 - 5, 84, 110, 1.9, 1.3, 0.65)
        box(ice, a * 50, i * 31, 83, 3, 10, 1, 0.5)
      }
      let positions = right
        ? [
            [-103, 0],
            [-50, 30],
            [5, 0],
            [5, -30],
          ]
        : [
            [-8, 30],
            [-8, 0],
            [46, -30],
            [100, 0],
          ]
      for (let [x, y] of positions) {
        sub(group('Lug', x, y, 75), () => {
          parent.rotation.x = P / 2
          extr(
            rim,
            [
              [-16, 0],
              [16, 0],
              [16, 13],
              [9, 13],
              [-16, 4],
            ],
            -6,
            12,
            1.3,
          )
          box(ice, 12, 13, -5, 7, 2, 10, 0.6)
          box(lucite, -3, 8, -5, 24, 2, 10, 0.55, 20)
        })
      }
      box(rim, -145 * a, 0, 76, 24, 67, 2, 1.6)
      lettering('024', -145 * a, 0, 80, 53, 13, ice, right ? -90 : 90)
    })
  }
  function edge(s) {
    both((j) => {
      if (j > 0) {
        const plate = [
          [35, 219],
          [35, 249],
          [76, 251],
          [82, 260],
          [133, 260],
          [169.6, 239],
          [169.6, 197],
          [147, 177],
          [96, 179],
        ]
        extr(black, plate, -95, 51, 2.7)
        extr(crevice, plate, -43, 4, 0.65)
        extr(shell, plate, -38.4, 54.7, 2.3)
        const shield = [
          [82, 240],
          [82, 258],
          [132, 258],
          [168.5, 238],
          [168.5, 199],
          [150, 193],
          [131, 218],
          [107, 223],
        ]
        extr(jet, shield, 17, 6.6, 2.1)
        extr(
          body9,
          [
            [85, 241],
            [85, 257],
            [132, 257],
            [166, 237],
            [166, 207],
            [146, 207],
            [129, 221],
            [106, 225],
          ],
          23.4,
          1.23,
          0.85,
        )
        // Flush circular mould mark in the tapered corner
        disc(crevice, 129.5, 243, 24.4, 9, 1.14, 8.65)
        disc(black, 129.5, 243, 25.54, 7.77, 0.5, 7.5)
        disc(mate, 129.5, 243, 26.04, 7.5, 0.42, 6.93)
        return
      }
      let end = 167
      let q = [
        [end, 239],
        [127, 259],
        [66, 259],
        [62, 252],
        [-24, 243],
        [-37, 219],
        [64, 181],
        [130, 164],
        [end, 193],
      ]
      let profile = q.map(([x, y]) => [-s * x, y * j])
      extr(black, profile, -96, 52, 2.4)
      extr(crevice, profile, -44, 3, 0.38)
      extr(mate, profile, -40, 54, 2.3)
      extr(black, profile, 14, 4, 1.42)
      let face = [
        [end - 3, 237],
        [126, 256],
        [72, 256],
        [71, 233],
        [97, 221],
        [135, 193],
        [end - 3, 202],
      ]
      extr(
        shell,
        face.map(([x, y]) => [x, y * j]),
        18.4,
        2,
        1.3,
      )
      path(
        crevice,
        [
          [75, 249 * j],
          [90, 249 * j],
          [96, 238 * j],
          [112, 230 * j],
          [133, 208 * j],
          [156, 204 * j],
        ],
        20.6,
        1.95,
        1,
      )
      path(
        rimABS,
        [
          [77, 247 * j],
          [89, 247 * j],
          [95, 236 * j],
          [110, 228 * j],
          [134, 205 * j],
        ],
        21,
        0.85,
        1,
      )
      if (j < 0) {
        disc(black, 130, -240, 20, 8, 2)
        disc(lip, 130, -240, 22, 5.8, 1)
        disc(shell, 130, -240, 23, 4.6, 0.45)
      } else screw(126, j * 237, 21)
      for (let k = 0; k < 11; k++) box(ash, s * (-60 + k * 7), j * 244, -67, 4, 16, 81, 1)
    })
    for (let a of [43, -43]) {
      let t = a * rad
      wheel(s * 211 * cos(t), 211 * sin(t), -15, 35, 48, s > 0 ? a : 180 - a, black, 22)
    }
  }
  const unit = 0.86
  const print = mat('Dial artwork', 0xffffff, 0.04, 0.48),
    alloy = mat('Brushed die cast', 0xffffff, 0.44, 0.38),
    satin = mat('Machined ridges', 0xe1e2eb, 0.65, 0.31),
    rib = mat('Machined ABS', 0x26232a, 0.25, 0.42),
    sun = mat('Polished inlay', 0xffdd5a, 0.46, 0.32)
  function drawing(cx) {
    function map(pts) {
      return pts.map(([x, y]) => [(x - cx) * unit, (378 - y) * unit])
    }
    function plate(m, pts, z, d = 2, b = 1) {
      return extr(m, map(pts), z, d, b)
    }
    function stroke(m, pts, z, r = 1, d = 1) {
      path(m, map(pts), z, r, d)
    }
    return [plate, stroke, map]
  }
  function sym(a) {
    return a.concat(
      a
        .slice()
        .reverse()
        .map(([x, y]) => [x, 756 - y]),
    )
  }
  // D9. Dimensions in the orthographic frontal reference, origin at dial centre.
  const jet = mat('D9 lacquer', 0x141318, 0.23, 0.244),
    body9 = mat('D9 moulding', 0x25242b, 0.23, 0.327),
    rim9 = mat('D9 satin grooves', 0x302e32, 0.28, 0.32)
  const gild = mat('D9 yellow gold', 0xfada79, 0.72, 0.269),
    edge9 = mat('D9 edge gold', 0xba8129, 0.74, 0.268),
    floor9 = mat('D9 channel', 0x09090c, 0.12, 0.45)
  const mate = mat('Interlock ABS', 0x242730, 0.17, 0.25),
    rimABS = mat('Latch bevel', 0x383b44, 0.26, 0.25),
    well = mat('Socket floor', 0x0b0b10, 0.04, 0.57)
  const catchY = 104,
    studX = 207
  // Machined outline of each layer in the D9 shell. Two open mortises
  // with a semicircular end, a narrow entrance and a separate head pocket.
  function slotted(m, r, z, depth, slot, bevel) {
    let cut = catchY + slot + 2,
      turn = Math.asin(cut / r)
    let loop = seq(147, (i) => [
      r * cos(turn + ((2 * P - 2 * turn) * i) / 146),
      r * sin(turn + ((2 * P - 2 * turn) * i) / 146),
    ])
    both((j) => {
      let y = catchY * j
      let rim = (v) => Math.sqrt(r * r - v * v)
      if (j === 1) loop.push([rim(y - slot - 0.18), y - slot - 0.18])
      for (let i = 0; i <= 28; i++) {
        let t = P / 2 + (i * P) / 28,
          b = y - slot * sin(t)
        loop.push([Math.min(rim(b), studX + slot * cos(t)), b])
      }
      if (j === -1) {
        loop.push([rim(y + slot + 0.18), y + slot + 0.18])
        let a = Math.asin((catchY - slot - 2) / r)
        for (let i = 0; i <= 22; i++)
          loop.push([r * cos(-a + (2 * a * i) / 22), r * sin(-a + (2 * a * i) / 22)])
      }
    })
    extr(m, loop, z, depth, bevel)
  }
  sub(group('D9 - Gold relief', -178), () => {
    // D9 rear contacts. Each grey part is a single continuous moulding.
    const topKey = mat('Upper grey contact', 0x8a9bb5, 0.31, 0.268)
    const lowerKey = mat('Lower grey contact', 0x8a9bb5, 0.31, 0.268)
    const seat = mat('Recessed key carrier', 0x191a20, 0.18, 0.34)
    function lateral(m, pts, y, w, b) {
      let obj = extr(m, pts, 0, w - 2 * b, b)
      obj.rotation.x = P / 2
      obj.position.set(0, y + w * 0.5 - b, 0)
    }
    // Subdivide a closed quad cage. Closely spaced rows give a short
    // radius at the transverse shoulder and a softer radius on the nose.
    function roundedPart(points, faces) {
      function avg(ids, p) {
        let v = [0, 0, 0]
        for (let i of ids) for (let h = 0; h < 3; h++) v[h] += p[i][h] / ids.length
        return v
      }
      for (let step = 0; step < 2; step++) {
        let n = points.length,
          p = points.slice(),
          f = [],
          links = new Map()
        let adj = seq(n, () => []),
          around = seq(n, () => [])
        let id = (a, b) => Math.min(a, b) * n + Math.max(a, b)
        for (let face of faces) {
          let center = p.push(avg(face, points)) - 1
          for (let i = 0; i < 4; i++) {
            let a = face[i],
              b = face[(i + 1) % 4],
              key = id(a, b)
            around[a].push(center)
            if (!links.has(key)) {
              links.set(key, { a, b, c: center, j: p.push(null) - 1 })
              adj[a].push(b)
              adj[b].push(a)
            } else {
              let { c, j } = links.get(key)
              p[j] = avg([a, b, c, center], p)
            }
          }
        }
        for (let i = 0; i < n; i++) {
          let d = adj[i].length,
            near = avg(adj[i], points),
            centres = avg(around[i], p)
          p[i] = points[i].map((v, k) => (centres[k] + near[k] + (d - 2) * v) / d)
        }
        faces.forEach((face, i) => {
          let mid = around[face[0]][0]
          for (let v of face) around[v].shift()
          for (let j = 0; j < 4; j++) {
            let a = face[j],
              b = face[(j + 1) % 4],
              c = face[(j + 3) % 4]
            f.push([a, links.get(id(a, b)).j, mid, links.get(id(a, c)).j])
          }
        })
        points = p
        faces = f
      }
      let geom = new T.BufferGeometry()
      geom.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
      geom.setIndex(faces.flatMap(([a, b, c, d]) => [a, b, c, a, c, d]))
      geom.computeVertexNormals()
      return geom
    }
    function makeContact() {
      // X, back surface, underside, half-width, transverse crown
      const stations = [
        [172.4, -139.1, -132.3, 10.55, 0.02],
        [173.6, -139.2, -132.2, 10.65, 0.02],
        [182.1, -139.3, -132.1, 10.75, 0.02],
        [184.25, -139.3, -132.1, 10.75, 0.02],
        [185.6, -139.4, -132.0, 10.8, 0.04],
        [186.9, -139.4, -131.9, 10.85, 0.04],
        [194.6, -139.7, -131.1, 10.95, 0.06],
        [196.1, -139.8, -130.8, 11.05, 0.08],
        [196.65, -140.2, -130.3, 11.7, 0.08],
        [197.15, -144.3, -129.9, 12.25, 0.13],
        [197.85, -146.2, -129.5, 12.65, 0.17],
        [199.45, -146.56, -129.0, 12.8, 0.2],
        [203.2, -146.48, -128, 12.8, 0.22],
        [204.5, -146.12, -127.7, 12.8, 0.25],
        [205.45, -144.35, -127.2, 12.71, 0.31],
        [206.1, -142.67, -126.7, 12.62, 0.37],
        [207.5, -142.45, -126.1, 12.55, 0.4],
        [210.4, -142.2, -124.3, 12.43, 0.5],
        [216.3, -141.27, -119, 12.38, 0.66],
        [221.2, -139.75, -115.6, 12.28, 0.83],
        [224.7, -137.85, -112.5, 12.33, 1.01],
        [227.6, -134.45, -110.4, 12.1, 1.0],
        [229.9, -129.2, -110.1, 11.92, 0.83],
        [230.6, -124.6, -110.2, 11.72, 0.65],
        [230.75, -116.6, -110.4, 11.62, 0.38],
        [230.65, -112.4, -110.8, 11.46, 0.14],
      ]
      let pts = [],
        faces = [],
        idx = new Map(),
        boundary = new Map()
      function point(i, j) {
        let id = i * 11 + j
        if (idx.has(id)) return idx.get(id)
        let [x, z, h, w, c] = stations[i]
        let v = [-w, -w + 1.35, -7.55, -6.35, -5.22, 0, 5.22, 6.35, 7.55, w - 1.35, w][j]
        let a = pts.length
        idx.set(id, a)
        let q = (v / w) ** 2
        pts.push([x + (i > 17 ? 1.08 * (1 - q) : 0), v, z + c * q], [x, v, h])
        return a
      }
      for (let i = 0; i < stations.length - 1; i++)
        for (let j = 0; j < 10; j++) {
          if (i < 4 && j >= 3 && j < 7) continue
          let f = [point(i, j), point(i, j + 1), point(i + 1, j + 1), point(i + 1, j)]
          faces.push(f, f.map((k) => k + 1).reverse())
          for (let m = 0; m < 4; m++) {
            let u = f[m],
              v = f[(m + 1) % 4]
            if (!boundary.delete(v * 1024 + u)) boundary.set(u * 1024 + v, [u, v])
          }
        }
      // Edge loops carry a roundover all the way around the slot, not just its tips.
      let loops = new Map()
      function side(id) {
        if (!loops.has(id)) {
          let start = pts[id],
            end = pts[id + 1],
            length = Math.hypot(...start.map((v, k) => v - end[k]))
          let t = Math.min(0.32, 1.06 / length)
          let insert = (f) => pts.push(start.map((v, k) => v + (end[k] - v) * f)) - 1
          loops.set(id, [id, insert(t), insert(1 - t), id + 1])
        }
        return loops.get(id)
      }
      for (let [a, b] of boundary.values()) {
        let u = side(a),
          v = side(b)
        for (let k = 0; k < 3; k++) faces.push([v[k], u[k], u[k + 1], v[k + 1]])
      }
      return roundedPart(pts, faces)
    }
    let pad = makeContact()
    // individual recessed channels and a divider that stops below the silver shoulders
    lateral(
      seat,
      [
        [171, -129],
        [194, -129],
        [214, -120],
        [220, -96],
        [171, -96],
      ],
      0,
      104,
      1.3,
    )
    lateral(
      mate,
      [
        [170.8, -145.4],
        [207, -145.4],
        [211, -144.7],
        [219.7, -139.7],
        [225.2, -135],
        [226.1, -132.7],
        [226.6, -103],
        [218, -97],
        [171, -97],
      ],
      0,
      22.75,
      1.05,
    )
    lateral(
      shell,
      [
        [211.4, -144.85],
        [219.7, -139.91],
        [224.5, -135.6],
        [221, -135.1],
        [211.4, -141.8],
      ],
      0,
      21.7,
      0.5,
    )
    both((j) => {
      let y = j * 26.45
      lateral(
        well,
        [
          [171, -131],
          [189, -131],
          [209, -128],
          [223, -120],
          [225, -102],
          [174, -99],
        ],
        y,
        29.1,
        0.59,
      )
      lateral(
        mate,
        [
          [172, -142],
          [203, -142.4],
          [212, -141.1],
          [218, -137],
          [222, -132],
          [224, -107],
          [219, -96],
          [175, -96],
        ],
        j * 46,
        9.2,
        1.16,
      )
      lateral(
        shell,
        [
          [211, -141.1],
          [218, -137.4],
          [220, -135],
          [211, -138.7],
        ],
        j * 46,
        8.5,
        0.45,
      )
      // Visible foundation under each fork, clear of its square opening
      lateral(
        black,
        [
          [170, -132.5],
          [190, -132.5],
          [199, -130.1],
          [197, -126],
          [170, -126],
        ],
        y,
        25.9,
        0.65,
      )
      lateral(
        well,
        [
          [171, -135.7],
          [185, -135.7],
          [188, -131.5],
          [170, -130],
        ],
        y,
        12.6,
        0.37,
      )
      lateral(
        mate,
        [
          [167.6, -144.6],
          [172.5, -144.6],
          [174.3, -142.5],
          [174.3, -140.18],
          [171.35, -140.15],
          [171.35, -132],
          [167.6, -131],
        ],
        y,
        27.65,
        0.55,
      )
      for (let k of [-1, 1]) {
        lateral(
          seat,
          [
            [170.8, -139],
            [191, -139],
            [197, -138],
            [197, -130],
            [171, -129],
          ],
          y + k * 12.45,
          2.55,
          0.4,
        )
      }
      mesh(pad.clone(), j > 0 ? topKey : lowerKey, 0, y, 0)
    })
    // Curved bottom stop and its narrow recessed seam
    arc(black, 0, 0, -106.9, 211, 228.3, 5.6, -13.25, 13.25, 32)
    arc(mate, 0, 0, -105.4, 219, 229.8, 5.7, -12.7, 12.7, 36)
    arc(shell, 0, 0, -104.2, 228.9, 230.3, 1.6, -12, 12, 32)
    // stepped lead-ins at the back, split throat and two flanged seats
    slotted(black, 211, -105, 6, 17, 0.7)
    slotted(shell, 219, -99, 8, 17, 0.72)
    slotted(black, 224, -91, 19, 15, 1)
    slotted(mate, 225, -72, 8, 14, 0.9)
    slotted(crevice, 224, -64, 3, 15, 0)
    slotted(black, 225, -61, 7, 15, 0.55)
    slotted(well, 225, -54, 14, 21, 0.5)
    slotted(mate, 225, -40, 10, 20.5, 0.65)
    slotted(black, 225, -30, 6, 21, 0.65)
    disc(dark, 0, 0, -24, 225, 4)
    disc(black, 0, 0, -21, 227, 32)
    disc(jet, 0, 0, 11, 228, 8, 224, 128)
    edge(-1)
    rear(-1)
    arc(black, 0, 0, -92, 218, 225, 61, 35, 325)
    arc(crevice, 0, 0, -69, 223, 225.4, 3.4, 35, 325)
    arc(shell, 0, 0, -65.5, 223, 226.3, 31.5, 35, 325)
    arc(shell, 0, 0, -92, 221, 226, 22, 35, 325)
    arc(mate, 0, 0, -96, 218, 227, 32, -19, 19)
    arc(shell, 0, 0, -61, 219, 228, 34, -19, 19)
    arc(black, 0, 0, -65, 217, 225, 4, -19, 19)
    for (let i = -3; i <= 3; i++) {
      let t = i * 5.5
      sub(group('D9 belly'), () => {
        parent.rotation.z = t * rad
        box(black, 225, 0, -96, 7.5, 18.5, 31, 1)
        box(mate, 226, 0, -60, 7.5, 18.5, 33, 1)
        box(lip, 229, 0, -57, 2, 17, 2, 0.48)
      })
    }
    both((j) => {
      let y = catchY * j
      // the guide lips are open along X
      arc(mate, studX, y, -106, 15.3, 23, 8, 90, 270)
      arc(rimABS, studX, y, -107, 15.3, 18, 2, 90, 270)
      arc(black, studX, y, -98, 13.7, 22.8, 40, 90, 270)
      arc(mate, studX, y, -58, 13.7, 22, 4, 90, 270)
      arc(mate, studX, y, -53, 20.5, 25, 28, 90, 270)
      arc(rimABS, studX, y, -32, 20.1, 25, 6, 90, 270)
      disc(well, studX, y, -25, 17, 2)
      both((k) => {
        let end = j * k < 0 ? 217 : 207
        box(black, (end + 184) / 2, y + 19 * k, -105, end - 184, 10, 50, 1.1)
        box(rimABS, (end + 194) / 2, y + 16 * k, -106, end - 194, 3, 2, 0.6)
        box(shell, (end + 184) / 2, y + 24.5 * k, -52, end - 184, 8, 26, 0.85)
      })
      // back ring visible between the two clip plates
      let a = j > 0 ? 20 : -56,
        b = j > 0 ? 56 : -20
      arc(black, -6, 0, -126, 197, 216, 13, a, b)
      arc(mate, -6, 0, -129, 201, 215, 7, a, b)
      arc(lip, -6, 0, -132, 201, 203, 3, a, b)
      arc(crevice, -6, 0, -133, 185, 219, 5, a, b)
      arc(jet, -6, 0, -135, 184, 189, 5, a, b)
      arc(mate, -6, 0, -135.6, 189, 191, 4, a, b)
      path(
        rimABS,
        [
          [146, 105 * j],
          [110, 105 * j],
          [94, 120 * j],
        ],
        -133.8,
        1.55,
        3,
      )
      path(
        shell,
        [
          [132, 119 * j],
          [114, 119 * j],
          [96, 138 * j],
        ],
        -133.8,
        1.9,
        3,
      )
      path(
        mate,
        [
          [121, 134 * j],
          [110, 134 * j],
          [93, 153 * j],
        ],
        -133.8,
        1.55,
        3,
      )
      for (let i = 0; i < 9; i++) {
        let t = j * (23.3 + i * 3.76)
        sub(group('Radial interlock tooth', -6, 0, 0), () => {
          parent.rotation.z = t * rad
          box(i % 3 === 2 ? shell : mate, 204.4, 0, -134, 32.2, 11.9, 19, 1.15)
          box(rimABS, 210.7, 0, -135.3, 17.7, 11.4, 2, 0.65)
          box(shell, 194, 0, -135, 10, 11.1, 2, 0.65)
          box(crevice, 200.4, 0, -135.4, 1.6, 11, 0.7, 0.32)
        })
      }
    })
    both((j) => {
      for (let a of [42, 138]) {
        sub(group('Button socket'), () => {
          parent.rotation.z = j * (a === 42 ? 46 : a) * rad
          box(black, 221, 0, -85, 22, 74, 50, 3.5)
          box(shell, 228, 0, -32, 18, 69, 42, 2.2)
          for (let k of [-1, 1]) {
            box(shell, 224, k * 43, -90, 16, 9, 56, 1.4)
            box(shell, 225, k * 43, -30, 17, 9, 46, 1.5)
          }
          for (let i of [-2, -1, 0, 1, 2]) box(lip, 232, i * 12, -81, 2.4, 3.1, 34, 0.53)
        })
      }
      for (let a of [64, 114, 160]) {
        sub(group('Shell catch'), () => {
          parent.rotation.z = j * a * rad
          for (let [z, d] of [
            [-91, 53],
            [-34, 44],
          ]) {
            box(black, 223, 0, z, 12, 61, d, 1.5)
            for (let i = -2; i <= 2; i++) box(shell, 229, i * 11, z, 5, 6.8, d, 0.85)
          }
        })
      }
      if (j > 0) return
      sub(group('Corner block', 0, j * 259, 0), () => {
        box(shell, 96, 0, -93, 61, 7, 52, 1.7)
        box(black, 96, 0, -40.8, 62, 5, 3, 0.52)
        box(shell, 96, 0, -36, 61, 7, 50, 1.6)
        for (let x of [68, 124]) box(black, x, 0, -88, 6.5, 9, 99, 1.3)
      })
      // split seam under the comb, with two recessed feet
      for (let k = 0; k < 11; k++) box(shell, 60 - k * 7, j * 247, -92, 4.7, 15 - k * 0.98, 50, 0.85)
      path(
        black,
        [
          [70, j * 230],
          [71, j * 245],
          [82, j * 253],
          [97, j * 253],
        ],
        21,
        2,
        2,
      )
      path(
        rim9,
        [
          [78, j * 230],
          [78, j * 244],
          [83, j * 248],
          [96, j * 248],
        ],
        21,
        1,
        1.7,
      )
    })
    box(black, -216, 0, -79, 25, 115, 92, 3)
    both((j) => box(shell, -228, j * 51, -70, 6, 12, 76, 1.4))
    both((j) => {
      if (j > 0) return
      box(black, 0, j * 227, -84, 83, 21, 58, 2)
      box(shell, 0, j * 233, -77, 72, 13, 45, 2)
    })
    // Moulded upper rocker. Nonuniform X sections describe the scoop,
    // the short raised end and the radiused return around the rear opening.
    const button = mat('D9 upper rocker', 0x99a6bb, 0.32, 0.32)
    {
      const stations = [
        [-60, 258, 246],
        [-59.9, 261, 246],
        [-59, 263.2, 247],
        [-57.6, 264.1, 249],
        [-54.5, 264.9, 252],
        [-50, 266.2, 256],
        [-44, 269, 259.3],
        [-38, 272.9, 263.5],
        [-32.5, 278.1, 267.6],
        [-28, 284.6, 273.1],
        [-24.7, 291.1, 279.7],
        [-23.2, 293.2, 282.3],
        [-20.4, 294.1, 284.1],
        [-17.1, 294.15, 284.5],
        [-4, 294.25, 284.8],
        [4.5, 294.25, 284.8],
        [6.5, 294.1, 284.7],
        [8.3, 293.3, 284.7],
        [9.6, 292.95, 284.6],
        [12, 292.92, 284.6],
        [13.5, 293.4, 284.5],
        [15, 294.2, 284.3],
        [17, 294.45, 284.3],
        [18.8, 294.45, 284],
        [20.4, 294.45, 282.3],
        [21, 294.45, 278.2],
        [21.2, 294.45, 246],
        [21.8, 294.45, 240.5],
        [24.2, 294.35, 238.7],
        [27, 294.1, 238.2],
        [29.5, 293.4, 238.4],
        [30.2, 291.3, 238.8],
      ]
      let p = [],
        f = [],
        Z = [-61, -59.9, -57, -51, -43, -34, -29, -27.6, -27, -26.6, -25, -22, -19.2, -18]
      let nx = stations.length,
        nz = Z.length
      let id = (i, k, h) => h * nx * nz + i * nz + k
      for (let h = 0; h < 4; h++)
        stations.forEach(([x, y, inner], i) =>
          Z.forEach((z, k) => {
            let rim = Math.min(1, (z + 61) / 3, (-18 - z) / 3)
            let low =
              7 +
              [
                inner,
                inner,
                inner,
                inner,
                inner,
                inner,
                inner,
                inner - 1.1,
                inner - 3.2,
                240,
                237.8,
                237,
                237,
                237.7,
              ][k]
            low = Math.min(
              low,
              inner >= 252 && k < 9 ? inner - (k === 8 ? 3.2 : k === 7 ? 1.1 : 0) : Math.max(inner, 244.5),
            )
            let hi = y - 0.00145 * (z + 39) ** 2 - 1.18 * (1 - rim)
            let flute = Math.max(0, Math.min(1, (x - 5.9) / 3.6, (16.8 - x) / 3.6))
            p.push([
              x,
              [low, low + 1.68, hi - 2.1, hi][h],
              z -
                flute * Math.max(0, (z + 29) / 11) * 1.9 +
                (h === 0 || h === 3 ? (k === 0 ? 0.9 : k === nz - 1 ? -0.85 : 0) : 0),
            ])
          }),
        )
      for (let i = 0; i < nx - 1; i++)
        for (let k = 0; k < nz - 1; k++) {
          for (let h of [0, 3]) {
            let a = id(i, k, h),
              q = [a, a + nz, a + nz + 1, a + 1]
            f.push(h ? q.reverse() : q)
          }
        }
      for (let h = 0; h < 3; h++) {
        for (let i = 0; i < nx - 1; i++)
          for (let k of [0, nz - 1]) {
            let q = [id(i, k, h), id(i + 1, k, h), id(i + 1, k, h + 1), id(i, k, h + 1)]
            f.push(k ? q : q.reverse())
          }
        for (let k = 0; k < nz - 1; k++)
          for (let i of [0, nx - 1]) {
            let q = [id(i, k, h), id(i, k, h + 1), id(i, k + 1, h + 1), id(i, k + 1, h)]
            f.push(i ? q : q.reverse())
          }
      }
      const used = [...new Set(f.flat())],
        remap = new Map(used.map((i, k) => [i, k]))
      mesh(
        roundedPart(
          used.map((i) => p[i]),
          f.map((q) => q.map((i) => remap.get(i))),
        ),
        button,
      )
    }
    // Plunger under the shell and two sides of the guide well
    box(well, -14, 224, -64, 102, 12, 49, 1.5)
    extr(
      mate,
      [
        [-18, 226],
        [-16, 261],
        [-8, 269],
        [12, 269],
        [14, 226],
      ],
      -56,
      24,
      1.5,
    )
    box(black, 0, 261, -57, 25, 16, 3, 1.25)
    let seatTop = [
      [-111, 196],
      [-110, 223],
      [-78, 239],
      [-60, 242],
      [-52, 248],
      [-28, 252],
      [-24, 258],
      [17, 258],
      [24, 251],
      [40, 250],
      [40, 205],
    ]
    extr(black, seatTop, -92, 25, 2.4)
    extr(mate, seatTop, -69.5, 4, 1.4)
    box(black, -3, 245, -96, 46, 31, 28, 2)
    box(jet, -2, 249, -97.2, 43, 22, 4, 1.3)
    let bridge = [
      [-125, 190],
      [-119, 224],
      [-109, 228],
      [-88, 238],
      [-68, 246],
      [-45, 252],
      [-24, 256],
      [-20, 259],
      [18.5, 259],
      [23, 255],
      [38, 253],
      [39, 210],
    ]
    extr(black, bridge, -13.7, 28.8, 2.1)
    extr(body9, bridge, 16.4, 5, 1.35)
    extr(
      jet,
      [
        [-111, 216],
        [-83, 231],
        [-65, 237],
        [-47, 242],
        [-23, 246],
        [23, 246],
        [26, 225],
        [-33, 216],
      ],
      22,
      5,
      1,
    )
    // Head of the twelve o'clock index and its wraparound shoulder
    box(black, 0, 244, -11.6, 46, 36, 32, 2.6)
    box(jet, 0, 245, 21.6, 44, 31, 5, 1.6)
    box(body9, 0, 253, 27, 42, 15, 2.3, 1.2)
    box(crevice, 10, 237, 27, 21, 9.3, 1.5, 0.8)
    box(mate, 10, 237.3, 28.6, 19, 6.75, 0.6, 0.65)
    // Recesses between ribs stop on the solid carrier
    box(black, 57.4, 241, -91, 49.8, 31, 48, 1.6)
    box(black, 57.4, 241, -37.3, 49.8, 31, 59, 1.5)
    box(jet, 53.4, 240, 21.5, 57, 31, 3.4, 1.25)
    // Twin banks of grip ribs straddle the mould split.
    for (let i = 0; i < 7; i++) {
      let x = 27.8 + i * 8.02
      for (let [z, d] of [
        [-93, 49.5],
        [-37.4, 56],
      ]) {
        if (!i) (z = z > -50 ? -13.4 : -93), (d = z > -50 ? 31.8 : 28)
        box(black, x, 248, z, 6, 20.6, d, 1.28)
        box(mate, x, 257.8, z, 5.7, 4.25, d, 0.98)
      }
      box(black, x, 240.8, 19.9, 5.7, 31, 5, 0.91)
      box(mate, x, 249.2, 25.2, 5.5, 19.6, 2.5, 0.9)
      box(jet, x, 231.1, 25, 5.5, 12.2, 2, 0.84)
    }
    // Smooth left button and fluted outer skirt
    sub(group('D9 crown', -204, 0, -24), () => {
      parent.rotation.y = -P / 2
      disc(black, 0, 0, 0, 64, 19, 64)
      disc(jet, 0, 0, 19, 64, 6, 62)
      disc(rim9, 0, 0, 25, 62, 2, 60)
      disc(black, 0, 0, 27, 60, 12, 54)
      disc(jet, 0, 0, 39, 52, 4, 48)
      arc(lip, 0, 0, 42.5, 44, 48, 1.8)
      disc(shell, 0, 0, 43, 44, 1.2)
      box(crevice, 0, 0, 44, 1.8, 88, 0.5, 0.25)
      for (let k of [-1, 0, 1]) {
        box(crevice, 0, k * 21, 44.13, k ? 39 : 64, 2.25, 0.55, 0.36)
        box(lip, 0, k * 21 - 1.65, 44.1, k ? 38 : 62, 0.81, 0.28, 0.2)
      }
    })
    seq(144, (i) => {
      let t = i * 2.5
      box(i % 2 ? black : jet, 223 * cos(t * rad), 223 * sin(t * rad), -22, 13, 7.8, 39, 1.1, t)
    })
    disc(jet, 0, 0, 16, 226, 5, 224, 160)
    disc(body9, 0, 0, 21, 220, 4, 218, 160)
    arc(black, 0, 0, 25, 136, 219, 1.4)
    arc(floor9, 0, 0, 25, 133, 141, 2.5)
    arc(rim9, 0, 0, 27, 135, 136.6, 1.5)
    disc(jet, 0, 0, 24, 134, 5, 133, 144)
    disc(body9, 0, 0, 29, 133, 1.1, 132, 144)
    function xy(a) {
      return a.map(([x, y]) => [x - 268, 268 - y])
    }
    function slab(m, a, z, d, b) {
      return extr(m, xy(a), z, d, b)
    }
    function ln(m, a, z, r = 0.9, d = 0.8) {
      path(m, xy(a), z, r, d)
    }
    function facet(a, z = 38, b = 0.8, base = 30, metal = gild) {
      slab(floor9, a, base - 0.15, 1.1, b + 1.08)
      slab(jet, a, base + 0.8, z - base - 2.5, b + 0.77)
      slab(edge9, a, z - 2.2, 1.03, b * 1.34)
      slab(metal, a, z - 1.6, 1.45, b * 1.05)
    }
    // Map the DX photograph onto the dial plane, correcting perspective.
    function dx(a) {
      return a.map(([x, y]) => {
        let q = 1 - 0.000114861576 * x + 0.000579307341 * y
        let u = (0.637140435 * x + 0.171530321 * y - 68.2319993) / q,
          v = (-0.0544966731 * x + 0.921767689 * y - 127.829476) / q
        return [268 + (u - 268) * 0.991, 268 + (v - 265) * 1.008]
      })
    }
    const crest = (a, z = 39, b = 0.72) => facet(dx(a), z, b, 30)
    // forehead bars, interlocking asymmetric numerals
    crest(
      [
        [443, 325],
        [451, 330],
        [534, 331],
        [544, 326],
        [544, 340],
        [531, 350],
        [454, 347],
        [444, 339],
      ],
      39.3,
    )
    crest(
      [
        [449, 356],
        [488, 358],
        [488, 380],
        [448, 394],
      ],
      39.2,
    )
    crest(
      [
        [502, 358],
        [544, 358],
        [541, 365],
        [503, 374],
      ],
      39.2,
    )
    crest(
      [
        [451, 408],
        [459, 401],
        [472, 398],
        [471, 456],
        [466, 454],
        [465, 412],
        [461, 412],
        [460, 452],
        [455, 451],
        [455, 415],
        [450, 417],
      ],
      39.8,
      0.52,
    )
    crest(
      [
        [480, 400],
        [489, 404],
        [496, 416],
        [513, 389],
        [530, 379],
        [525, 396],
        [518, 398],
        [503, 425],
        [512, 441],
        [511, 453],
        [496, 433],
        [481, 459],
        [475, 460],
        [475, 451],
        [490, 425],
        [483, 413],
        [478, 412],
      ],
      39.8,
      0.55,
    )
    crest(
      [
        [517, 410],
        [522, 404],
        [525, 404],
        [525, 422],
        [517, 422],
      ],
      39.6,
      0.46,
    )
    crest(
      [
        [534, 405],
        [540, 407],
        [539, 448],
        [516, 460],
        [517, 431],
        [525, 430],
        [525, 444],
        [533, 441],
      ],
      39.8,
      0.53,
    )
    crest(
      [
        [473, 495],
        [489, 480],
        [525, 470],
        [502, 494],
        [500, 586],
        [480, 585],
        [481, 527],
        [490, 519],
        [490, 509],
        [482, 513],
      ],
      40.2,
    )
    // frame and brows traced separately
    crest(
      [
        [405, 325],
        [433, 319],
        [432, 343],
        [435, 348],
        [433, 423],
        [405, 410],
        [408, 383],
      ],
      39,
    )
    crest(
      [
        [555, 325],
        [581, 332],
        [573, 386],
        [579, 419],
        [554, 428],
        [553, 353],
      ],
      39,
    )
    crest(
      [
        [401, 415],
        [432, 430],
        [432, 454],
        [454, 481],
        [472, 527],
        [470, 537],
        [443, 491],
        [398, 462],
      ],
      39.8,
    )
    crest(
      [
        [554, 435],
        [582, 424],
        [584, 472],
        [537, 496],
        [512, 536],
        [512, 520],
        [531, 480],
        [554, 455],
      ],
      39.8,
    )
    crest(
      [
        [395, 472],
        [431, 494],
        [438, 514],
        [396, 490],
      ],
      39,
    )
    crest(
      [
        [553, 503],
        [584, 484],
        [585, 516],
        [575, 523],
        [574, 553],
        [512, 585],
        [513, 554],
        [540, 536],
      ],
      39,
    )
    crest(
      [
        [361, 340],
        [372, 336],
        [373, 411],
        [378, 419],
        [381, 411],
        [381, 332],
        [394, 329],
        [396, 383],
        [387, 426],
        [378, 536],
        [358, 535],
        [313, 485],
        [314, 459],
        [355, 509],
        [369, 510],
        [369, 449],
        [355, 408],
      ],
      40.2,
    )
    crest(
      [
        [592, 338],
        [605, 343],
        [605, 418],
        [609, 427],
        [614, 426],
        [616, 349],
        [628, 354],
        [631, 408],
        [620, 446],
        [620, 519],
        [631, 517],
        [666, 484],
        [669, 469],
        [688, 448],
        [689, 453],
        [667, 477],
        [665, 500],
        [620, 542],
        [601, 539],
        [596, 432],
        [585, 391],
      ],
      40.2,
    )
    crest(
      [
        [295, 393],
        [298, 376],
        [334, 353],
        [307, 382],
      ],
      38,
      0.55,
    )
    crest(
      [
        [653, 371],
        [684, 392],
        [685, 403],
      ],
      38,
      0.55,
    )
    crest(
      [
        [337, 373],
        [348, 358],
        [346, 377],
      ],
      39,
      0.5,
    )
    crest(
      [
        [642, 375],
        [653, 387],
        [644, 390],
      ],
      39,
      0.5,
    )
    crest(
      [
        [333, 376],
        [345, 382],
        [343, 406],
        [354, 429],
        [325, 409],
        [330, 402],
      ],
      39.5,
    )
    crest(
      [
        [645, 396],
        [657, 391],
        [660, 424],
        [632, 441],
        [644, 414],
      ],
      39.5,
    )
    crest(
      [
        [289, 430],
        [291, 426],
        [309, 440],
        [315, 459],
      ],
      39,
      0.52,
    )
    crest(
      [
        [317, 417],
        [331, 422],
        [322, 438],
        [316, 431],
      ],
      39.2,
      0.5,
    )
    crest(
      [
        [339, 435],
        [357, 446],
        [359, 460],
        [332, 447],
      ],
      39.2,
      0.5,
    )
    crest(
      [
        [329, 457],
        [358, 474],
        [358, 490],
        [327, 466],
      ],
      39.2,
      0.5,
    )
    crest(
      [
        [658, 434],
        [666, 428],
        [673, 437],
        [664, 449],
      ],
      39.2,
      0.5,
    )
    crest(
      [
        [625, 456],
        [633, 452],
        [635, 474],
        [625, 481],
      ],
      39.2,
      0.5,
    )
    crest(
      [
        [638, 450],
        [647, 443],
        [657, 462],
        [642, 473],
      ],
      39.2,
      0.5,
    )
    crest(
      [
        [623, 494],
        [655, 473],
        [661, 460],
        [658, 478],
        [624, 505],
      ],
      39.2,
      0.5,
    )
    // asymmetrical eye panels and flared cheek plates
    crest(
      [
        [323, 574],
        [357, 589],
        [387, 576],
        [393, 504],
        [470, 554],
        [470, 585],
        [467, 594],
        [391, 634],
        [338, 605],
      ],
      41,
      1,
    )
    crest(
      [
        [525, 597],
        [549, 585],
        [584, 602],
        [614, 585],
        [616, 556],
        [631, 554],
        [650, 536],
        [659, 553],
        [638, 615],
        [587, 640],
      ],
      41,
      1,
    )
    crest(
      [
        [588, 539],
        [606, 557],
        [590, 568],
      ],
      39,
      0.6,
    )
    crest(
      [
        [291, 600],
        [298, 590],
        [325, 637],
        [321, 663],
      ],
      39,
    )
    crest(
      [
        [658, 644],
        [675, 605],
        [685, 614],
        [657, 665],
      ],
      39,
    )
    crest(
      [
        [305, 565],
        [329, 607],
        [382, 649],
        [422, 631],
        [418, 715],
        [405, 702],
        [403, 675],
        [355, 637],
        [354, 648],
        [330, 626],
        [301, 574],
      ],
      39.3,
      0.74,
    )
    crest(
      [
        [558, 638],
        [586, 654],
        [647, 622],
        [669, 568],
        [672, 586],
        [650, 628],
        [626, 650],
        [624, 643],
        [577, 682],
        [573, 704],
        [557, 718],
      ],
      39.3,
      0.74,
    )
    crest(
      [
        [439, 631],
        [473, 612],
        [481, 598],
        [499, 598],
        [508, 611],
        [540, 632],
        [541, 708],
        [529, 719],
        [496, 728],
        [493, 679],
        [490, 675],
        [483, 675],
        [480, 679],
        [478, 728],
        [455, 721],
        [436, 710],
      ],
      40.6,
      0.92,
    )
    crest(
      [
        [436, 753],
        [456, 749],
        [467, 740],
        [508, 741],
        [517, 750],
        [532, 755],
        [533, 772],
        [436, 769],
      ],
      38,
    )
    crest(
      [
        [337, 650],
        [346, 658],
        [348, 687],
        [392, 729],
        [401, 728],
        [404, 719],
        [417, 730],
        [415, 776],
        [368, 741],
        [342, 706],
      ],
      39,
    )
    crest(
      [
        [559, 735],
        [574, 720],
        [577, 730],
        [585, 730],
        [630, 682],
        [629, 667],
        [646, 649],
        [636, 701],
        [607, 740],
        [559, 778],
      ],
      39,
    )
    crest(
      [
        [257, 684],
        [259, 666],
        [280, 691],
        [318, 718],
        [371, 753],
        [400, 781],
        [350, 762],
        [312, 741],
        [281, 715],
      ],
      38,
    )
    crest(
      [
        [579, 784],
        [611, 757],
        [667, 723],
        [696, 697],
        [710, 681],
        [711, 699],
        [685, 723],
        [651, 746],
        [611, 769],
      ],
      38,
    )
    // End plates, overlapping concentric trim and ribbed bosses
    both((j) => {
      if (j < 0) {
        let y = j * 231
        box(black, 0, y, 5, 44, 21, 21, 2)
        box(body9, 0, y, 25, 42, 15, 3, 1.5)
        for (let i = 0; i < 10; i++) box(mold, 28 + i * 6.2, y, -2, 3.4, 20, 24, 1)
        for (let i = 0; i < 11; i++) box(jet, 29 + i * 6.2, y + 2 * j, 19, 4, 15, 5, 0.75)
        box(jet, 122, 230 * j, 12, 34, 25, 7, 3)
      }
      wheel(152, 151 * j, -11, 34, 44, j * 44, black, 24)
      for (let s of [-1, 1]) {
        let yz = (a) => a.map(([x, y]) => [x * s, y * j])
        extr(
          jet,
          yz([
            [56, 199],
            [68, 191],
            [100, 174],
            [131, 155],
            [157, 125],
            [176, 99],
            [194, 104],
            [186, 125],
            [160, 151],
            [135, 175],
            [108, 195],
            [78, 208],
          ]),
          11,
          10,
          1.7,
        )
        for (let i = 0; i < 7; i++) {
          let a = (31 + i * 4.5) * rad
          let x = 217 * cos(a) * s,
            y = 217 * sin(a) * j
          box(jet, x, y, 12, 20, 8.3, 14, 1.2, (31 + i * 4.5) * s * j)
        }
        let pts = [
          [55, 147],
          [81, 160],
          [94, 176],
          [115, 187],
          [131, 176],
          [120, 162],
          [83, 134],
        ]
        extr(jet, yz(pts), 18, 12, 1.6)
        for (let k = 0; k < 5; k++) {
          let t = rad * (46.5 + 2.4 * k)
          path(
            k % 2 ? black : rim9,
            yz([
              [153 * cos(t), 153 * sin(t)],
              [181 * cos(t), 181 * sin(t)],
              [219 * cos(t), 219 * sin(t)],
            ]),
            32,
            1.3,
            0.8,
          )
        }
        for (let k = 0; k < 3; k++) {
          let y = 125 + k * 5
          path(
            jet,
            yz([
              [92, y],
              [119, y + 14],
              [135, y + 19],
            ]),
            31.8,
            1.3,
            0.7,
          )
        }
      }
    })
    arc(black, 0, 0, 22, 213, 225, 4, 64, 116)
    arc(black, 0, 0, 22, 213, 225, 4, 244, 296)
    arc(rim9, 0, 0, 26, 222, 224, 2, 64, 116)
    arc(rim9, 0, 0, 26, 222, 224, 2, 244, 296)
    arc(black, 0, 0, 19, 219, 231, 9, -26, 26)
    arc(body9, 0, 0, 20, 218, 233, 9, 154, 206)
    arc(jet, 0, 0, 26, 219, 230, 6, -12, 12)
    arc(jet, 0, 0, 27, 212, 230, 6, 167, 193)
    // Indexed black pockets with separate raised gold keys
    both((j) => {
      const f = (a) => a.map(([x, y]) => [x, j > 0 ? y : 536 - y])
      const p = (m, a, ...r) => slab(m, f(a), ...r)
      p(
        jet,
        [
          [201, 72],
          [231, 64],
          [248, 62],
          [251, 55],
          [286, 55],
          [290, 62],
          [311, 65],
          [335, 73],
          [293, 122],
          [244, 122],
        ],
        24,
        5,
        2.3,
      )
      p(
        rim9,
        [
          [207, 76],
          [235, 69],
          [301, 69],
          [327, 76],
          [317, 85],
          [219, 85],
        ],
        29,
        1,
        0.65,
      )
      p(
        floor9,
        [
          [215, 78],
          [240, 73],
          [296, 73],
          [319, 78],
          [304, 89],
          [229, 89],
        ],
        30,
        1,
        0.6,
      )
      let topEdge = j > 0 ? 37 : 55
      p(
        jet,
        [
          [246, topEdge],
          [289, topEdge],
          [279, 110],
          [255, 110],
        ],
        28,
        6,
        2,
      )
      if (j > 0)
        p(
          rim9,
          [
            [249, 40],
            [286, 40],
            [277, 105],
            [258, 105],
          ],
          34,
          1.25,
          0.88,
        )
      facet(
        f([
          [252, topEdge + 6],
          [282, topEdge + 6],
          [275, 102],
          [259, 102],
        ]),
        40,
        1.1,
        34,
      )
      both((s) => {
        const q = (a) => a.map(([x, y]) => [s === 1 ? x : 536 - x, j > 0 ? y : 536 - y])
        const tile = (a, h = 39, b = 0.77) => facet(q(a), h, b, 32)
        const land = (m, a, ...r) => slab(m, q(a), ...r)
        const rule = (m, a, z, r = 0.8, d = 0.8) => ln(m, q(a), z, r, d)
        land(
          jet,
          [
            [78, 154],
            [102, 124],
            [136, 92],
            [156, 73],
            [176, 81],
            [203, 76],
            [239, 124],
            [206, 139],
            [170, 162],
            [144, 190],
          ],
          19,
          10,
          2.35,
        )
        land(
          body9,
          [
            [78, 149],
            [122, 112],
            [145, 127],
            [170, 107],
            [203, 127],
            [181, 150],
            [145, 180],
          ],
          29,
          2.5,
          1.2,
        )
        land(
          jet,
          [
            [107, 107],
            [143, 82],
            [165, 71],
            [188, 76],
            [232, 124],
            [191, 145],
            [165, 168],
          ],
          28,
          4,
          1.8,
        )
        for (let i = 0; i < 4; i++) {
          let x = 91 + 9 * i,
            y = 142 - 8 * i
          rule(
            rim9,
            [
              [x, y],
              [x + 23, y + 15],
            ],
            32,
            2.5,
            1,
          )
          rule(
            floor9,
            [
              [x, y - 3],
              [x + 22, y + 12],
            ],
            32,
            0.92,
            1,
          )
        }
        rule(
          rim9,
          [
            [126, 100],
            [168, 140],
          ],
          33,
          1.8,
        )
        rule(
          floor9,
          [
            [129, 97],
            [172, 137],
          ],
          33,
          1.1,
        )
        rule(
          rim9,
          [
            [147, 85],
            [189, 124],
          ],
          33,
          2,
        )
        rule(
          floor9,
          [
            [151, 82],
            [193, 121],
          ],
          33,
          1.35,
        )
        rule(
          rim9,
          [
            [174, 85],
            [211, 121],
          ],
          33,
          1.9,
        )
        tile(
          [
            [126, 96],
            [133, 90],
            [163, 117],
            [155, 123],
          ],
          40,
        )
        tile(
          [
            [148, 80],
            [157, 73],
            [188, 102],
            [179, 108],
          ],
          40,
        )
        tile(
          [
            [180, 88],
            [187, 86],
            [200, 97],
            [204, 96],
            [193, 82],
            [202, 79],
            [235, 121],
            [223, 124],
          ],
          39.4,
          0.65,
        )
        tile(
          [
            [135, 123],
            [142, 118],
            [150, 126],
            [138, 138],
            [123, 131],
            [127, 126],
            [136, 130],
            [139, 128],
          ],
          38,
          0.56,
        )
        tile(
          [
            [143, 143],
            [156, 131],
            [165, 137],
            [151, 150],
          ],
          38,
        )
        tile(
          [
            [124, 161],
            [136, 149],
            [145, 155],
            [135, 167],
          ],
          38,
        )
        tile(
          [
            [104, 153],
            [108, 148],
            [117, 151],
            [120, 147],
            [112, 142],
            [118, 137],
            [132, 145],
            [120, 158],
          ],
          38,
          0.67,
        )
        land(
          jet,
          [
            [65, 161],
            [73, 149],
            [117, 163],
            [111, 183],
            [78, 173],
          ],
          16,
          16,
          2,
        )
        tile(
          [
            [70, 160],
            [75, 152],
            [115, 166],
            [111, 175],
          ],
          39,
        )
        land(
          black,
          [
            [54, 205],
            [69, 167],
            [115, 185],
            [169, 221],
            [168, 268],
            [48, 268],
          ],
          19,
          13,
          2.1,
        )
        tile(
          [
            [69, 207],
            [82, 172],
            [110, 182],
            [96, 215],
          ],
          40,
          1,
        )
        if (j > 0)
          facet(
            q([
              [104, 218],
              [116, 187],
              [164, 224],
              [164, 315],
              [117, 353],
              [104, 324],
              [150, 309],
              [150, 235],
            ]),
            40,
            1,
            32,
          )
        for (let k = 0; k < 4; k++) {
          let x = 125 + k * 5.6
          rule(
            k === 3 ? rim9 : body9,
            [
              [x + 2, 230 + k],
              [x - 1, 244],
              [x - 2, 268],
            ],
            32.6,
            1.8,
            1.6,
          )
          rule(
            floor9,
            [
              [x + 5, 232 + k],
              [x + 2, 246],
              [x + 1, 268],
            ],
            32.6,
            0.96,
            1,
          )
        }
        for (let k = 0; k < 5; k++) {
          let y = 214 + k * 7
          rule(
            rim9,
            [
              [62 - 1.4 * k, y],
              [94, y + 6],
            ],
            33,
            1.7,
            1.3,
          )
        }
      })
    })
    // left cut-out, serrated inner lip and independent right-pointing arrow
    slab(
      jet,
      [
        [55, 248],
        [94, 247],
        [105, 237],
        [105, 298],
        [93, 303],
        [53, 298],
      ],
      31,
      3,
      2.2,
    )
    facet(
      [
        [64, 254],
        [94, 253],
        [94, 265],
        [79, 265],
        [76, 267],
        [76, 271],
        [80, 275],
        [93, 275],
        [93, 287],
        [65, 287],
      ],
      40,
      0.91,
      34,
    )
    facet(
      [
        [97, 228],
        [108, 228],
        [110, 225],
        [126, 230],
        [121, 248],
        [120, 272],
        [121, 292],
        [126, 305],
        [110, 313],
        [106, 310],
        [97, 312],
        [97, 303],
        [104, 302],
        [109, 296],
        [106, 272],
        [109, 246],
        [105, 239],
        [96, 237],
      ],
      39,
      0.77,
      32,
    )
    slab(
      jet,
      [
        [403, 216],
        [454, 216],
        [490, 247],
        [490, 281],
        [456, 317],
        [403, 317],
        [408, 272],
      ],
      31,
      3,
      2.3,
    )
    facet(
      [
        [410, 226],
        [445, 226],
        [452, 222],
        [454, 233],
        [414, 232],
      ],
      38.5,
      0.8,
      34,
    )
    facet(
      [
        [414, 297],
        [451, 299],
        [449, 309],
        [443, 306],
        [411, 304],
      ],
      38.5,
      0.8,
      34,
    )
    facet(
      [
        [426, 245],
        [455, 245],
        [457, 242],
        [457, 230],
        [463, 230],
        [486, 253],
        [486, 274],
        [462, 296],
        [458, 296],
        [458, 285],
        [455, 283],
        [427, 283],
        [427, 270],
        [444, 270],
        [448, 268],
        [448, 264],
        [445, 261],
        [427, 261],
      ],
      41,
      0.86,
      34,
    )
  })
  sub(group('D3 - Rail and crown', 178), () => {
    let body = [
      [-95, 0],
      [-101, 86],
      [-113, 130],
      [-123, 171],
      [-146, 227],
      [-10, 227],
      [44, 221],
      [98, 203],
      [153, 172],
      [191, 136],
      [209, 91],
      [213, 0],
    ]
    let outline = body.concat(
      body
        .slice(1, -1)
        .reverse()
        .map(([x, y]) => [x, -y]),
    )
    extr(black, outline, -103, 77, 5)
    extr(dark, outline, -27, 7, 3)
    extr(black, outline, -17, 39, 5)
    rear(1)
    // Recess matched to the radius of the opposite half
    for (let i = -4; i <= 4; i++) {
      let t = i * 4.55
      sub(group('Guide land', -356, 0, 0), () => {
        parent.rotation.z = t * rad
        box(black, 259, 0, -101, 44, 18, 63, 1)
        box(mate, 254, 0, -98, 35, 17.2, 30, 1.1)
        box(shell, 257, 0, -66, 41, 17.2, 26, 0.9)
        box(mate, 258, 0, -36, 42, 17.2, 51, 1)
        box(black, 237, 0, -27, 3.9, 16, 38, 0.65)
      })
    }
    arc(black, -356, 0, -102, 239, 287, 110, -22, 22)
    arc(crevice, -356, 0, -40, 238, 258, 3, -21, 21)
    arc(mate, -356, 0, -29, 236, 273, 44, -20, 20)
    // rear return ledge follows the exposed D9 sector
    both((j) => {
      let lipPts = [
        [-80, 86],
        [-154, 86],
        [-162, 104],
        [-172, 120],
        [-182, 134],
        [-179, 145],
        [-163, 157],
        [-137, 176],
        [-112, 159],
        [-86, 131],
      ]
      extr(
        black,
        lipPts.map(([x, y]) => [x, y * j]),
        -125,
        13,
        1.7,
      )
      path(
        black,
        [
          [-153, 92 * j],
          [-160, 109 * j],
          [-168, 122 * j],
          [-177, 135 * j],
          [-156, 155 * j],
        ],
        -128,
        2.8,
        3.7,
      )
      path(
        shell,
        [
          [-149, 91 * j],
          [-156, 111 * j],
          [-170, 134 * j],
          [-149, 157 * j],
        ],
        -129,
        1.45,
        4,
      )
      extr(
        mate,
        [
          [-97, 90],
          [-143, 90],
          [-157, 119],
          [-163, 134],
          [-129, 163],
          [-110, 158],
          [-84, 125],
        ].map(([u, v]) => [u, v * j]),
        -127.8,
        3,
        1.4,
      )
      for (let r = 0; r < 3; r++)
        path(
          shell,
          [
            [-97, j * (103 + 10 * r)],
            [-132 - r * 6, j * (103 + 10 * r)],
            [-144 - r * 5, j * (115 + 10 * r)],
          ],
          -130,
          1.2,
          2.4,
        )
      disc(black, -135, j * 138, -133, 10, 6, 10, 40)
      disc(mate, -135, j * 138, -134, 6.8, 3, 6.8, 40)
    })

    both((j) => {
      let y = j * catchY,
        x = studX - 356
      let wing = (pts) => pts.map(([u, v]) => [u, v * j])
      extr(
        black,
        wing([
          [-114, 81],
          [-124, 81],
          [-134, 89],
          [-139, 94],
          [-145, 94],
          [-145, 114],
          [-133, 114],
          [-126, 130],
          [-90, 130],
          [-85, 92],
        ]),
        -101,
        45,
        1.7,
      )
      extr(
        mate,
        wing([
          [-91, 85],
          [-127, 85],
          [-134, 94],
          [-142, 94],
          [-142, 115],
          [-127, 117],
          [-122, 125],
          [-91, 125],
        ]),
        -101,
        42,
        0.8,
      )
      // flanged post behind the shroud, visible from inside and behind
      disc(black, x, y, -102, 11.4, 47, 11.4, 56)
      disc(mate, x, y, -99, 11.75, 43, 11.75, 56)
      disc(shell, x, y, -56, 11.9, 3, 11.9, 56)
      disc(black, x, y, -53, 14.5, 1.8, 17.9, 56)
      disc(mate, x, y, -51.2, 17.9, 7.2, 17.9, 56)
      disc(rimABS, x, y, -44, 17.9, 1.4, 16.4, 56)
      disc(black, x, y, -42.6, 16.4, 1.6, 15.4, 56)
      disc(shell, x, y, -41, 14.2, 1, 13.7, 56)
      disc(black, x, y, -103, 10, 1.1, 11, 48)
      disc(mate, x, y, -103.5, 7, 1, 7.5, 48)
      box(mate, x + 14, y, -101, 23, 18, 44, 1.15)
      box(shell, x + 15, y, -102, 19, 7, 3, 0.9)
      // stepped lands beside the two studs
      extr(
        mate,
        wing([
          [-108, 121],
          [-130, 127],
          [-147, 156],
          [-141, 170],
          [-108, 176],
        ]),
        -97,
        58,
        1.4,
      )
      extr(
        black,
        wing([
          [-112, 125],
          [-130, 127],
          [-141, 148],
          [-134, 165],
          [-110, 170],
        ]),
        -32,
        40,
        1.7,
      )
      extr(
        mate,
        wing([
          [-154, 188],
          [-161, 194],
          [-170, 204],
          [-170, 225],
          [-145, 225],
          [-131, 188],
        ]),
        -100,
        43,
        1.6,
      )
      box(mate, -142, 199 * j, -97, 18, 47, 47, 2)
      box(black, -142, 199 * j, -46, 18, 47, 54, 2)
      // shell seam travelling across the top, bottom and outboard ribs
      let foot = [
        [-166, 205],
        [-167, 257],
        [-83, 257],
        [-74, 249],
        [-26, 254],
        [-23, 262],
        [14, 262],
        [24, 258],
        [53, 254],
        [72, 237],
        [119, 217],
        [161, 180],
        [175, 161],
        [183, 130],
        [114, 168],
        [20, 203],
      ].map(([x, y]) => [x, j * y])
      extr(black, foot, -88, 47, 3)
      extr(crevice, foot, -40, 4, 1.4)
      extr(shell, foot, -34, 53, 3)
      if (j > 0) {
        // Upper D3 shell. The rear and front halves share the tooth spacing.
        for (let [z, d] of [
          [-88, 47.4],
          [-34, 53.8],
        ]) {
          box(black, -125, 252.5, z, 83.6, 14.3, d, 1.9)
          box(black, -54, 248, z, 59, 16.5, d, 1.2)
          for (let i = 0; i < 8; i++) {
            let x = -81.1 + i * 7.44
            box(mate, x, 252.5, z, 5.55, 13.25, d, 1.18)
          }
          box(jet, -6, 254.5, z, 41.2, 19.8, d, 1.9)
          box(shell, 19.5, 251.8, z, 8.5, 17.7, d, 1.3)
        }
        box(crevice, -5, 260.8, -39.4, 39, 3.4, 3.4, 0.82)
      } else {
        for (let i = 0; i < 10; i++) {
          box(shell, -89 + i * 6.5, j * 253, -84, 4.85, 16, 42, 0.98)
          box(shell, -89 + i * 6.5, j * 253, -33, 4.85, 16, 54, 0.98)
        }
        box(black, -123, 257 * j, -82, 52, 8, 44, 1.4)
        box(black, -123, 257 * j, -33, 52, 8, 51, 1.4)
        box(shell, -6, j * 261, -32, 40, 7, 51, 1.5)
        box(shell, -6, j * 261, -85, 40, 7, 43, 1.5)
      }
      box(black, 195, 86 * j, -89, 31, 49, 103, 3)
      box(shell, 208, 69 * j, -88, 15, 51, 50, 1.7)
      for (let k = 0; k < 3; k++) box(black, 207, 100 * j, -85 + k * 31, 24, 18, 27, 2)
      sub(group('D3 key surround'), () => {
        parent.rotation.z = 45 * j * rad
        box(black, 222, 0, -87, 25, 80, 48, 2.1)
        box(shell, 225, 0, -34, 24, 75, 55, 2.1)
        for (let k of [-1, 1]) box(shell, 225, 39 * k, -79, 26, 8, 96, 1.6)
      })
    })
    // fixed neck under the recessed rotary cap
    sub(group('D3 collar', 202, 7, -18), () => {
      parent.rotation.y = P / 2
      disc(black, 0, 0, 0, 73, 12, 73, 96)
      disc(mate, 0, 0, 10, 81, 2.7, 85, 96)
      disc(crevice, 0, 0, 12.7, 85, 3.1, 84.5, 96)
      disc(shell, 0, 0, 15.8, 86.5, 1, 87, 96)
      disc(black, 0, 0, 16.8, 85, 2, 85, 96)
    })
    const [pl, ln] = drawing(747)
    pl(
      black,
      sym([
        [609, 226],
        [711, 183],
        [945, 188],
        [979, 209],
        [979, 349],
        [955, 375],
        [905, 376],
        [770, 371],
        [686, 360],
        [657, 331],
        [657, 281],
        [610, 269],
      ]),
      23,
      4,
      2,
    )
    pl(
      rib,
      sym([
        [477, 276],
        [893, 276],
        [868, 326],
        [868, 351],
        [683, 351],
        [631, 332],
        [477, 330],
      ]),
      46,
      3,
      1.6,
    )
    pl(
      mold,
      sym([
        [514, 319],
        [826, 319],
        [870, 307],
        [870, 375],
        [514, 375],
      ]),
      49,
      2,
      1,
    )
    both((j) => {
      let flip = (pts) => pts.map(([x, y]) => [x, j > 0 ? y : 756 - y])
      let p = (m, a, ...args) => pl(m, flip(a), ...args)
      let l = (m, a, ...args) => ln(m, flip(a), ...args)
      if (j > 0) {
        p(
          black,
          [
            [719, 74],
            [763, 74],
            [767, 79],
            [805, 86],
            [828, 104],
            [889, 128],
            [952, 170],
            [961, 205],
            [709, 163],
          ],
          -33,
          55,
          2,
        )
      } else
        p(
          black,
          [
            [719, 74],
            [763, 74],
            [767, 79],
            [805, 86],
            [828, 104],
            [889, 128],
            [952, 170],
            [961, 205],
            [709, 163],
          ],
          -43,
          65,
          2,
        )
      p(
        black,
        [
          [956, 168],
          [979, 182],
          [981, 223],
          [996, 227],
          [982, 240],
          [982, 276],
          [918, 248],
        ],
        6,
        22,
        3,
      )
      p(
        black,
        [
          [846, 137],
          [899, 119],
          [929, 139],
          [961, 167],
          [945, 185],
          [861, 193],
        ],
        5,
        26,
        2,
      )
      if (j < 0)
        p(
          black,
          [
            [554, 80],
            [651, 80],
            [668, 92],
            [730, 85],
            [784, 88],
            [833, 116],
            [882, 129],
            [937, 175],
            [937, 250],
            [607, 250],
            [606, 192],
            [554, 146],
          ],
          -88,
          110,
          3,
        )
      p(
        black,
        [
          [718, 74],
          [762, 74],
          [764, 112],
          [719, 112],
        ],
        0,
        28,
        2,
      )
      if (j < 0)
        p(
          ash,
          [
            [553, 80],
            [646, 80],
            [653, 87],
            [719, 84],
            [719, 109],
            [553, 109],
          ],
          19,
          3,
          1.5,
        )
      if (j < 0) for (let i = 0; i < 9; i++) box(black, -80 + i * 6.6, j * 245, -61, 4.4, 22, 83, 0.9)
      p(
        black,
        [
          [554, 115],
          [770, 111],
          [841, 126],
          [915, 155],
          [956, 191],
          [965, 225],
          [604, 224],
          [600, 192],
          [554, 150],
        ],
        23,
        5,
        2,
      )
      let pad = [
        [555, 84],
        [645, 84],
        [662, 92],
        [723, 92],
        [729, 106],
        [654, 106],
        [643, 100],
        [562, 100],
        [555, 96],
      ]
      if (j > 0) {
        p(
          body9,
          [
            [553, 80],
            [648, 80],
            [652, 86],
            [658, 106],
            [645, 111],
            [553, 111],
          ],
          20,
          6.6,
          2,
        )
        p(
          black,
          [
            [650, 85],
            [719, 85],
            [719, 110],
            [650, 110],
          ],
          19,
          4,
          1.6,
        )
        for (let k = 0; k < 8; k++) {
          let x = -81.1 + k * 7.44
          box(black, x, 243, 19.6, 5.55, 29.8, 6.9, 1.17)
          box(mate, x, 251.2, 26, 5.3, 13.7, 1.66, 0.7)
        }
        box(body9, -6, 249.3, 24.8, 41, 29.4, 4.75, 1.78)
        box(jet, -6, 245, 29.8, 39.8, 19.6, 1.7, 1.3)
      } else p(mate, pad, 23.5, 3.5, 1.1)
      l(
        black,
        [
          [554, 109],
          [650, 109],
          [660, 104],
          [710, 104],
        ],
        27,
        2.3,
        1,
      )
      l(
        lip,
        [
          [556, 112],
          [653, 112],
          [662, 108],
          [712, 108],
        ],
        27,
        0.8,
        1,
      )
      p(
        shell,
        [
          [555, 116],
          [694, 116],
          [674, 123],
          [626, 128],
          [578, 128],
          [556, 150],
        ],
        28,
        2.6,
        1,
      )
      p(
        black,
        [
          [555, 119],
          [643, 119],
          [629, 129],
          [579, 130],
          [556, 151],
        ],
        31,
        1.8,
        1,
      )
      if (j < 0) {
        for (let i = 0; i < 13; i++) box(shell, -100 + i * 4.1, 248 * j, 26, 2.9, 8, 2.4, 0.65)
        disc(black, -151, 246 * j, 27, 7.2, 1.1, 7, 36)
        disc(shell, -151, 246 * j, 28.1, 5.7, 0.52, 5.2, 36)
        arc(rimABS, -151, 246 * j, 28.5, 5.7, 6.4, 0.64, 40, 175)
      }
      p(
        mold,
        [
          [768, 115],
          [826, 131],
          [807, 153],
          [774, 175],
        ],
        27,
        4,
        1.5,
      )
      p(
        black,
        [
          [723, 111],
          [768, 111],
          [754, 171],
          [733, 171],
        ],
        28,
        7,
        1.5,
      )
      p(
        sun,
        [
          [729, 114],
          [762, 114],
          [752, 164],
          [737, 164],
        ],
        35,
        4,
        1.5,
      )
      p(
        black,
        [
          [779, 197],
          [850, 125],
          [896, 119],
          [936, 152],
          [963, 188],
          [942, 207],
        ],
        29,
        4,
        2,
      )
      for (let i = 0; i < 4; i++)
        l(
          ash,
          [
            [792 + 31 * i, 194],
            [860 + i * 21, 129 + i * 10],
          ],
          34,
          2,
        )
      p(
        gold,
        [
          [789, 192],
          [833, 134],
          [845, 137],
          [831, 151],
          [833, 157],
          [867, 132],
          [800, 194],
        ],
        34,
        4,
        1,
      )
      p(
        sun,
        [
          [850, 165],
          [889, 130],
          [897, 135],
          [860, 169],
        ],
        34,
        4,
        1.4,
      )
      p(
        gold,
        [
          [879, 182],
          [916, 148],
          [924, 154],
          [887, 186],
        ],
        34,
        4,
        1.2,
      )
      p(
        sun,
        [
          [886, 196],
          [908, 179],
          [920, 189],
          [919, 201],
          [899, 201],
        ],
        34,
        4,
      )
      p(
        brass,
        [
          [933, 170],
          [979, 174],
          [980, 224],
          [961, 225],
          [961, 202],
          [926, 202],
          [913, 188],
        ],
        29,
        6,
        1.5,
      )
      p(
        sun,
        [
          [914, 176],
          [972, 175],
          [980, 186],
          [933, 186],
          [929, 193],
          [970, 194],
          [981, 202],
          [982, 220],
          [974, 227],
          [970, 207],
          [932, 203],
          [919, 196],
          [931, 191],
        ],
        35,
        4,
        1,
      )
      p(
        gold,
        [
          [978, 231],
          [996, 223],
          [998, 230],
          [978, 239],
        ],
        30,
        5,
        1.4,
      )
      // Deep guide channels, top and bottom lips and the recessed end stop
      p(
        crevice,
        [
          [608, 206],
          [954, 206],
          [965, 212],
          [965, 268],
          [957, 274],
          [608, 274],
        ],
        29.4,
        1.7,
        1,
      )
      p(
        black,
        [
          [608, 200],
          [954, 200],
          [968, 210],
          [968, 269],
          [958, 277],
          [608, 277],
          [608, 271],
          [956, 271],
          [961, 267],
          [961, 212],
          [954, 207],
          [608, 207],
        ],
        31,
        15,
        1.4,
      )
      p(
        dark,
        [
          [608, 208],
          [955, 208],
          [960, 212],
          [960, 267],
          [954, 270],
          [608, 270],
        ],
        30.9,
        1,
        0.3,
      )
      l(
        mold,
        [
          [608, 205],
          [952, 205],
          [964, 211],
          [964, 267],
          [957, 274],
          [608, 274],
        ],
        46.4,
        1.1,
        1,
      )
      l(
        black,
        [
          [608, 221],
          [873, 221],
        ],
        32,
        1.65,
        1.8,
      )
      p(
        black,
        [
          [864, 209],
          [955, 209],
          [958, 264],
          [864, 269],
        ],
        32,
        1,
        0.7,
      )
      for (let v of [870, 946]) {
        p(
          shell,
          [
            [v, 210],
            [v + 8, 210],
            [v + 8, 268],
            [v, 268],
          ],
          32,
          10,
          0.8,
        )
      }
      p(
        mold,
        [
          [892, 215],
          [930, 215],
          [934, 225],
          [890, 225],
        ],
        33,
        6,
        1.4,
      )
      p(
        mold,
        [
          [890, 252],
          [936, 252],
          [929, 265],
          [893, 265],
        ],
        33,
        6,
        1.4,
      )
      p(
        black,
        [
          [608, 277],
          [908, 277],
          [869, 315],
          [857, 318],
          [608, 318],
        ],
        32,
        14,
        1.7,
      )
      p(
        black,
        [
          [558, 281],
          [887, 281],
          [854, 307],
          [550, 307],
        ],
        46,
        2,
        1,
      )
      l(
        rib,
        [
          [555, 283],
          [864, 283],
          [884, 276],
        ],
        48,
        1.4,
        1,
      )
      l(
        rib,
        [
          [560, 301],
          [828, 301],
          [870, 286],
        ],
        48,
        2.1,
        1.4,
      )
      l(
        ash,
        [
          [555, 310],
          [843, 310],
          [873, 299],
        ],
        47,
        1.1,
        1.5,
      )
      p(
        black,
        [
          [686, 316],
          [856, 316],
          [864, 375],
          [686, 375],
        ],
        49.5,
        2,
        1,
      )
      p(
        shell,
        [
          [677, 314],
          [717, 314],
          [717, 378],
          [677, 378],
        ],
        50,
        3,
        1,
      )
      p(
        black,
        [
          [867, 328],
          [950, 269],
          [982, 250],
          [984, 375],
          [885, 378],
        ],
        18,
        12,
        1.5,
      )
      p(
        black,
        [
          [868, 326],
          [936, 273],
          [959, 272],
          [980, 240],
          [987, 275],
          [987, 378],
          [868, 378],
        ],
        28,
        8,
        2,
      )
      p(
        edge9,
        [
          [873, 327],
          [945, 276],
          [953, 307],
          [885, 331],
          [885, 378],
          [873, 378],
        ],
        37,
        4,
        1.4,
      )
      p(
        gild,
        [
          [874, 327],
          [943, 277],
          [952, 306],
          [884, 330],
          [884, 378],
          [874, 378],
        ],
        41,
        1.5,
        1,
      )
      p(
        black,
        [
          [886, 332],
          [922, 320],
          [925, 378],
          [886, 378],
        ],
        35,
        5,
        1,
      )
      p(
        gold,
        [
          [952, 277],
          [966, 272],
          [975, 248],
          [981, 247],
          [981, 298],
          [961, 304],
        ],
        37,
        5,
        1.6,
      )
      for (let k = 0; k < 4; k++)
        l(
          mold,
          [
            [954, 321 + 6 * k],
            [982, 311 + 7 * k],
          ],
          40,
          1.9,
        )
      for (let k = 0; k < 4; k++)
        l(
          rib,
          [
            [891 + k * 7, 331 - k * 2],
            [895 + k * 7, 353],
            [895 + k * 7, 378],
          ],
          40,
          1.8,
          1.5,
        )
      p(
        gild,
        [
          [924, 320],
          [963, 313],
          [967, 322],
          [941, 333],
          [941, 378],
          [928, 378],
        ],
        38,
        4,
        1.2,
      )
      p(
        black,
        [
          [950, 349],
          [984, 344],
          [984, 378],
          [950, 378],
        ],
        39,
        4,
        1.2,
      )
      p(
        gold,
        [
          [959, 352],
          [978, 350],
          [979, 370],
          [959, 370],
        ],
        44,
        3,
        1,
      )
      wheel(153, 155 * j, -18, 33, 41, j * 45, black, 20)
    })
    box(mold, -104, 0, 23, 36, 170, 25, 2)
    both((j) => {
      box(black, -138, 117 * j, 45, 57, 49, 5, 1.6)
      box(mold, -139, 117 * j, 49, 47, 28, 2.2, 1)
      box(shell, -139, 117 * j, 51, 40, 15, 2, 1)
      box(black, -123, 77 * j, 47, 84, 18, 5, 1.5)
    })
    box(black, 0, 0, 50, 166, 80, 6, 1.7)
    box(shell, 0, 0, 57, 150, 63, 2, 1.5)
    // DX crown. The same axial section defines the grip, turned lip,
    // sunken ring and soft dome. Local Z follows the spindle, towards +X.
    sub(group('D3 crown', 219.5, 7, -18), () => {
      parent.rotation.y = P / 2
      let finish = (name, col, m, r) => mat('D3 crown / ' + name, col, m, r)
      let resin = finish('Pearl silver', 0x919cad, 0.35, 0.37)
      let cap = finish('Convex face', 0x8d99ae, 0.36, 0.34)
      let line = finish('Recess', 0x717c92, 0.34, 0.38)
      let rim = finish('Rounded lip', 0x9eabbe, 0.39, 0.314)
      let grain = finish('Grained inset', 0x8895ac, 0.34, 0.4)
      let imprint = finish('Satin relief', 0xa4aec0, 0.31, 0.31)
      let relief = finish('Stamp edge', 0x55647e, 0.21, 0.39)
      // 18 flats. Preserve the rounded transitions at the edges of each reed.
      const pitches = [
        [-10, 0],
        [-8, 0],
        [-6.4, 0],
        [-5.95, 0.025],
        [-5.55, 0.105],
        [-4.95, 0.79],
        [-4.64, 0.91],
        [-4.26, 0.977],
        [-3.93, 0.997],
        [-2.6, 1],
        [0, 1],
        [2.6, 1],
        [3.93, 0.997],
        [4.26, 0.977],
        [4.64, 0.91],
        [4.95, 0.79],
        [5.55, 0.105],
        [5.95, 0.025],
        [6.4, 0],
        [8, 0],
      ]
      function skin(m, section, ribbed = false) {
        let pos = [],
          ind = []
        const N = 360
        for (let j = 0; j < section.length; j++) {
          let [z, r, lift = 0] = section[j]
          for (let k = 0; k < N; k++) {
            let [ang, frac] = ribbed ? pitches[k % pitches.length] : [0, 0]
            let t = ribbed ? (180 + 20 * Math.floor(k / pitches.length) + ang) * rad : (k * 2 * P) / N
            // flatten the lands just slightly. The groove floor stays circular
            let R = r + frac * lift * (1 + (0.051 * (1 - Math.cos(ang * rad))) / 0.003)
            if (ribbed) {
              let f = Math.min(1, Math.max(0, (z - 64) / 4.65) + Math.max(0, 1 - z / 2.4))
              t = t * (1 - f) + ((k * 2 * P) / N + 170 * rad) * f
            }
            pos.push(R * cos(t), R * sin(t), z)
            if (j) {
              let a = (j - 1) * N + k,
                b = (j - 1) * N + ((k + 1) % N)
              ind.push(a, b, a + N, b, b + N, a + N)
            }
          }
        }
        let g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        g.setIndex(ind)
        g.computeVertexNormals()
        mesh(g, m)
      }
      {
        let base = new T.CircleGeometry(95.7, 360, 170 * rad)
        base.rotateX(P)
        mesh(base, resin)
      }
      // Seam at the bottom, long straight knurling, rolling out onto the shoulder
      skin(
        resin,
        [
          [0, 95.7],
          [0, 97.2],
          [0.23, 98.2],
          [0.78, 99.4],
          [1.54, 100.28, 0.08],
          [2.6, 101, 0.53],
          [4.5, 101.6, 2.48],
          [6.2, 101.9, 4.34],
          [7.5, 102.05, 5.05],
          [8.7, 102.1, 5.28],
          [10.5, 102.1, 5.35],
          [17, 102.08, 5.35],
          [47, 101.96, 5.35],
          [54, 101.94, 5.35],
          [55.4, 101.93, 5.24],
          [56.7, 101.9, 4.85],
          [58, 101.84, 3.95],
          [60, 101.72, 2.15],
          [61.5, 101.49, 1.03],
          [62.8, 101.11, 0.43],
          [64, 100.61, 0.09],
          [65, 99.93],
          [66, 98.97],
          [67, 97.78],
          [67.75, 96.61],
          [68.35, 95.26],
          [68.72, 93.89],
        ],
        true,
      )
      skin(rim, [
        [68.72, 93.89],
        [68.9, 92.6],
        [68.98, 91.45],
        [68.98, 89.8],
        [68.87, 89.03],
        [68.52, 88.42],
        [67.97, 87.95],
        [67.15, 87.61],
        [66.44, 87.44],
      ])
      skin(line, [
        [66.44, 87.44],
        [65.25, 87.06],
        [64.78, 86.61],
        [64.6, 85.7],
        [64.6, 84.66],
      ])
      skin(resin, [
        [64.6, 84.66],
        [64.6, 80.53],
        [64.69, 79.88],
        [64.96, 79.14],
      ])
      skin(line, [
        [64.96, 79.14],
        [65.5, 78.65],
        [66.4, 78.38],
        [67.1, 78.2],
      ])
      skin(cap, [
        [67.1, 78.2],
        [68, 77.92],
        [68.8, 77.53],
        [69.45, 77.0],
        [70.15, 76.15],
        [70.82, 75.44],
        [71.75, 74.66],
        [72.89, 70.87],
        [73.9, 66.9],
        [74.58, 63.14],
        [75.19, 59.09],
        [75.5, 55.5],
        [75.46, 54.58],
        [75.28, 54.12],
        [75.15, 53.6],
        [75.05, 53.25],
      ])
      // Stippled central mould. Small real variations in height, without a bitmap.
      let pos = [0, 0, 75.12],
        ind = [],
        seed = 71
      function rnd() {
        seed = (1664525 * seed + 1013904223) >>> 0
        return seed / 4294967296
      }
      const rings = 60
      let prev = 0,
        prevN = 0
      for (let j = 1; j <= rings; j++) {
        let samples = 6 * j,
          row = pos.length / 3
        for (let k = 0; k < samples; k++) {
          let outer = j === rings
          let t = (2 * P * (k + (outer ? 0 : 0.48 * (rnd() - 0.5)))) / samples
          let r = (53.25 * j) / rings + (outer ? 0 : 0.51 * (rnd() - 0.5))
          let u = r * cos(t),
            v = r * sin(t)
          let z = outer ? 75.05 : 75.1 + (rnd() - 0.5) * 0.52 + 0.046 * sin(0.7 * u + 1.15 * v)
          pos.push(u, v, z)
        }
        if (j === 1) {
          for (let k = 0; k < samples; k++) ind.push(0, row + k, row + ((k + 1) % samples))
        } else {
          let k = 0,
            l = 0
          while (k < prevN || l < samples) {
            let a = prev + (k % prevN),
              b = row + (l % samples)
            if ((k + 0.5) * samples < (l + 0.5) * prevN) ind.push(a, b, prev + (++k % prevN))
            else ind.push(a, b, row + (++l % samples))
          }
        }
        prev = row
        prevN = samples
      }
      let g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setIndex(ind)
      g.computeVertexNormals()
      mesh(g, grain)
      // Outline traced after correcting the photographic foreshortening of the stamp.
      function stamp(pts) {
        let p = pts.map(([x, y]) => [(x - 153) * 0.391, (154 - y) * 0.371])
        extr(relief, p, 75.15, 0.54, 0.97)
        extr(imprint, p, 75.96, 0.67, 0.43)
      }
      stamp([
        [48, 132],
        [54, 112],
        [109, 76],
        [105, 265],
        [94, 258],
        [94, 118],
        [79, 129],
        [78, 250],
        [66, 242],
        [65, 137],
        [52, 143],
      ])
      stamp([
        [115, 73],
        [139, 87],
        [155, 133],
        [199, 37],
        [211, 44],
        [212, 62],
        [164, 153],
        [199, 220],
        [196, 240],
        [154, 174],
        [118, 257],
        [116, 231],
        [144, 153],
        [127, 117],
        [115, 111],
      ])
      stamp([
        [208, 89],
        [223, 74],
        [224, 143],
        [209, 146],
      ])
      stamp([
        [245, 81],
        [259, 88],
        [257, 213],
        [207, 252],
        [207, 167],
        [222, 162],
        [222, 211],
        [242, 197],
      ])
    })
  })
  sub(group('Sliding bezel'), () => {
    sub(group('Bezel offset', 0, 0, 10), () => {
      const [panel, line, uv] = drawing(540)
      // Short shoes seat inside the two inset tracks
      both((j) => {
        box(black, 89, j * 118, 29, 23, 28, 36, 1.3)
        box(shell, 89, j * 118, 28, 24, 30, 4, 1)
      })
      // Left side of sliding carriage
      let sh = sym([
        [405, 194],
        [258, 194],
        [243, 205],
        [231, 204],
        [225, 210],
        [226, 220],
        [219, 224],
        [211, 219],
        [193, 240],
        [193, 260],
        [190, 264],
        [190, 295],
        [207, 311],
        [207, 334],
      ])
      panel(black, sh, 55, 9, 3.3)
      // Reverse of the two wings. Webs stop short of the crown relief.
      both((t) => {
        let rail = (a, r = 2.3, z = 47, d = 6) =>
          line(
            shell,
            a.map(([x, y]) => [x, t > 0 ? y : 756 - y]),
            z,
            r,
            d,
          )
        rail(
          [
            [226, 329],
            [199, 303],
            [199, 253],
            [231, 214],
            [266, 198],
            [342, 198],
          ],
          3,
        )
        rail(
          [
            [226, 329],
            [312, 329],
            [337, 311],
          ],
          2.3,
        )
        rail(
          [
            [201, 283],
            [276, 283],
            [318, 245],
            [341, 245],
          ],
          2.7,
        )
        rail(
          [
            [229, 219],
            [302, 299],
            [329, 299],
          ],
          2.6,
        )
        rail(
          [
            [251, 207],
            [290, 249],
            [305, 249],
          ],
          1.9,
        )
        rail(
          [
            [223, 307],
            [250, 283],
            [250, 242],
          ],
          2.3,
        )
        rail(
          [
            [207, 253],
            [226, 253],
            [226, 275],
          ],
          1.6,
        )
        let [[x, y]] = uv([[250, t > 0 ? 275 : 481]])
        disc(black, x, y, 45, 10, 9, 11, 24)
        arc(mold, x, y, 44, 6.2, 9.4, 1.7, 0, 360, 24)
        disc(crevice, x, y, 44.6, 5.7, 0.5, 6, 24)
      })
      box(shell, -269, 0, 46, 8, 88, 8, 1)
      box(black, -247, 0, 47, 37, 63, 6, 1)
      box(crevice, -247, 0, 46, 29, 53, 2, 0.6)
      panel(
        rib,
        sym([
          [365, 199],
          [262, 199],
          [242, 217],
          [230, 216],
          [221, 231],
          [211, 225],
          [195, 243],
          [195, 264],
          [193, 271],
          [193, 293],
          [210, 311],
          [211, 328],
        ]),
        65,
        2,
        1.8,
      )
      both((t) => {
        let p = (m, a, ...rest) =>
          panel(
            m,
            a.map(([x, y]) => [x, t > 0 ? y : 756 - y]),
            ...rest,
          )
        let seam = (m, a, z, w = 1.3, d = 1.3) =>
          line(
            m,
            a.map(([x, y]) => [x, t > 0 ? y : 756 - y]),
            z,
            w,
            d,
          )
        p(
          black,
          [
            [196, 242],
            [215, 224],
            [233, 240],
            [333, 240],
            [309, 258],
            [196, 258],
          ],
          67,
          4,
          1.1,
        )
        p(
          mate,
          [
            [195, 261],
            [310, 261],
            [300, 279],
            [248, 279],
            [211, 266],
            [195, 266],
          ],
          67,
          3,
          0.55,
        )
        p(
          black,
          [
            [195, 270],
            [211, 271],
            [242, 284],
            [297, 284],
            [281, 306],
            [214, 306],
            [194, 291],
          ],
          67,
          3,
        )
        p(
          black,
          [
            [211, 309],
            [248, 308],
            [278, 308],
            [275, 331],
            [213, 332],
          ],
          67,
          2.5,
        )
        p(
          shell,
          [
            [226, 213],
            [235, 205],
            [254, 221],
            [332, 221],
            [321, 238],
            [249, 238],
          ],
          68,
          2,
        )
        p(
          black,
          [
            [240, 206],
            [259, 193],
            [334, 193],
            [334, 218],
            [258, 218],
          ],
          68,
          2,
        )
        seam(
          lip,
          [
            [195, 244],
            [289, 244],
          ],
          71,
          0.96,
        )
        seam(
          crevice,
          [
            [195, 259],
            [294, 259],
          ],
          69,
          1.72,
        )
        seam(
          rimABS,
          [
            [195, 262],
            [292, 262],
          ],
          70,
          1.1,
        )
        seam(
          lip,
          [
            [194, 269],
            [212, 269],
            [245, 282],
            [286, 282],
          ],
          70,
          1.35,
        )
        seam(
          shell,
          [
            [195, 293],
            [224, 304],
            [278, 304],
          ],
          70,
          1.6,
        )
        seam(
          lip,
          [
            [225, 220],
            [246, 239],
            [304, 239],
          ],
          70,
          1.34,
        )
        seam(
          black,
          [
            [230, 214],
            [251, 232],
            [303, 232],
          ],
          71,
          1.85,
        )
        seam(
          rimABS,
          [
            [242, 214],
            [258, 224],
            [319, 224],
          ],
          71,
          1.1,
        )
        seam(
          shell,
          [
            [245, 206],
            [262, 218],
            [318, 218],
          ],
          71,
          1.84,
        )
        seam(
          lip,
          [
            [250, 203],
            [264, 213],
            [318, 213],
          ],
          71,
          0.9,
        )
      })
      panel(
        black,
        sym([
          [209, 315],
          [240, 307],
          [277, 308],
          [277, 365],
          [211, 365],
        ]),
        67,
        1.6,
        0.75,
      )
      panel(
        shell,
        sym([
          [210, 318],
          [217, 314],
          [217, 370],
          [210, 370],
        ]),
        68,
        1,
        0.54,
      )
      panel(
        black,
        sym([
          [220, 318],
          [241, 312],
          [274, 312],
          [274, 370],
          [220, 370],
        ]),
        68,
        1.6,
        0.75,
      )
      // Outer contour follows the four angled knuckles, the left arrow and the crown guards
      let top = [
        [244, 372],
        [274, 337],
        [283, 298],
        [280, 288],
        [295, 249],
        [306, 246],
        [318, 227],
        [360, 181],
        [364, 165],
        [393, 146],
        [430, 128],
        [450, 121],
        [462, 125],
        [487, 118],
        [496, 111],
        [584, 111],
        [592, 118],
        [618, 125],
        [630, 121],
        [651, 128],
        [687, 146],
        [717, 166],
        [720, 182],
        [761, 227],
        [774, 246],
        [785, 249],
        [801, 288],
        [797, 298],
        [789, 300],
        [790, 317],
        [790, 371],
      ]
      let outer = sym(top)
      let scale = (a, k) => a.map(([x, y]) => [540 + (x - 540) * k, 378 + (y - 378) * k])
      panel(black, scale(outer, 0.976), 61, 10, 3)
      panel(tin, scale(outer, 0.992), 73, 15, 3)
      panel(satin, outer, 89, 2, 1.2)
      // Recessed panels follow the angled silver flank
      function flank(a, b, spans, depth = 33) {
        let [[x, y], [u, v]] = uv([a, b]),
          theta = Math.atan2(v - y, u - x)
        let nx = -Math.sin(theta),
          ny = Math.cos(theta)
        if ((x + u) * nx + (y + v) * ny < 0) {
          nx = -nx
          ny = -ny
        }
        let w = Math.hypot(u - x, v - y)
        sub(group('Silver segment', (x + u) * 0.5, (y + v) * 0.5, 72), () => {
          parent.rotation.z = theta
          parent.rotateX(ny * Math.cos(theta) - nx * Math.sin(theta) > 0 ? -P / 2 : P / 2)
          let sign = ny * Math.cos(theta) - nx * Math.sin(theta) > 0 ? -1 : 1
          if (y > 0 && v > 0 && Math.min(y, v) > 178) {
            // Cast rim with inset rectangular fields. Cut actual openings
            // in the outer wall, with the inner layer visible through them.
            let central = w > 64,
              h = central ? 41.1 : depth + 4.25
            let size = central ? 29.5 : Math.min(w * 0.58, 21),
              deep = central ? 24.7 : 21.3
            let cy = sign * (h - deep * 0.5 - 2.85)
            let contour = (cx, cy, d, e, b) =>
              [
                [d - b, -e],
                [-d + b, -e],
                [-d, -e + b],
                [-d, e - b],
                [-d + b, e],
                [d - b, e],
                [d, e - b],
                [d, -e + b],
              ].map(([X, Y]) => new T.Vector2(cx + X, cy + Y))
            let shape = new T.Shape(contour(0, (sign * h) / 2, w / 2 - 0.26, h / 2, 0.8))
            shape.holes.push(new T.Path(contour(0, cy, size / 2, deep / 2, 1.13).reverse()))
            mesh(
              new T.ExtrudeGeometry(shape, {
                depth: 4.55,
                bevelEnabled: true,
                bevelSize: 0.47,
                bevelThickness: 0.52,
                bevelSegments: 3,
              }),
              tin,
              0,
              0,
              -1.96,
            )
            box(ni, 0, cy, 0.98, size + 1.9, deep + 1.8, 0.54, 0.34)
            box(tin, 0, cy, 1.56, size - 1.37, deep - 1.46, 0.34, 0.3)
            if (central)
              both((s) => box(satin, s * (w * 0.5 - 1.55), sign * h * 0.5, 2.8, 3.7, h + 0.4, 1.24, 0.74))
            return
          }
          box(tin, 0, sign * depth * 0.5, -3.6, w, depth, 4.3, 0.91)
          for (let i = 0; i < spans; i++) {
            let t = w / spans,
              xc = t * (i - (spans - 1) / 2)
            box(ni, xc, sign * (depth * 0.42), 0.63, t * 0.67, depth * 0.68, 0.68, 0.46)
            box(satin, xc, sign * (depth * 0.42), 1.25, t * 0.67 - 2.8, depth * 0.68 - 2.7, 0.52, 0.44)
            box(tin, xc, sign * (depth * 0.42), 1.74, t * 0.67 - 5.1, depth * 0.68 - 4.8, 0.28, 0.22)
          }
          both((s) => box(satin, s * (w / 2 - 2), sign * depth * 0.5, 0.34, 3.7, depth, 1.45, 0.72))
        })
      }
      both((j) => {
        let flip = ([x, y]) => [x, j > 0 ? y : 756 - y]
        flank(flip([496, 111]), flip([584, 111]), 1, 37)
        both((s) => {
          let u = (a) => flip([s === 1 ? a[0] : 1080 - a[0], a[1]])
          flank(u([364, 165]), u([393, 146]), 1, 31)
          flank(u([393, 146]), u([430, 128]), 1, 31)
          flank(u([318, 227]), u([360, 181]), 2, 25)
          flank(u([280, 288]), u([295, 249]), 1, 34)
          flank(u([462, 125]), u([487, 118]), 1, 22)
        })
      })
      // Separate inset, circular aperture bevel, clear cover and hour hands
      let win = sym([
        [390, 361],
        [390, 276],
        [394, 259],
        [408, 244],
        [432, 226],
        [455, 214],
        [475, 207],
        [488, 205],
        [592, 205],
        [605, 207],
        [625, 214],
        [648, 226],
        [671, 244],
        [686, 259],
        [690, 276],
        [690, 361],
      ])
      panel(alloy, scale(win, 1.125), 91, 5, 2.4)
      panel(chrome, scale(win, 1.056), 96, 3, 1.5)
      panel(purple, scale(win, 1.018), 99, 3, 1.4)
      panel(print, win, 102.2, 1.6, 1.1)
      // actual decorated layers on the face
      let left = [
        [424, 325],
        [432, 296],
        [451, 306],
        [466, 323],
        [501, 348],
        [506, 366],
        [503, 370],
        [450, 340],
      ]
      let mask = [
        [423, 332],
        [536, 393],
        [536, 432],
        [513, 448],
        [478, 468],
        [436, 444],
        [431, 416],
        [458, 430],
        [478, 418],
        [477, 384],
        [420, 353],
      ]
      let right = [
        [547, 392],
        [577, 373],
        [582, 355],
        [621, 326],
        [628, 307],
        [655, 292],
        [665, 323],
        [667, 361],
        [674, 364],
        [674, 387],
        [666, 389],
        [656, 441],
        [610, 472],
        [561, 444],
        [582, 424],
        [607, 437],
        [625, 425],
        [630, 397],
        [611, 409],
        [616, 380],
        [637, 367],
        [636, 355],
        [610, 370],
        [602, 397],
        [549, 431],
      ]
      for (let a of [
        left,
        mask,
        right,
        [
          [523, 355],
          [582, 278],
          [583, 318],
          [545, 381],
        ],
      ])
        panel(print, a, 104, 1.5, 0.35)
      panel(
        print,
        [
          [539, 395],
          [438, 253],
          [455, 241],
          [544, 366],
          [647, 242],
          [657, 250],
          [552, 394],
        ],
        106,
        2,
        0.5,
      )
      let [pin] = uv([[544, 393]])
      disc(black, ...pin, 108, 9, 2)
      disc(pink, ...pin, 110, 6.3, 2)
      disc(purple, ...pin, 112, 4, 1)
      disc(chrome, pin[0] - 2, pin[1] + 2, 113, 1.5, 1)
      panel(lensCover, win, 114.6, 1.4, 1.5)
      // Hierarchy of silver mouldings
      both((j) => {
        let fold = (pts) => pts.map(([x, y]) => [x, j > 0 ? y : 756 - y])
        let p = (m, a, ...args) => panel(m, fold(a), ...args)
        p(
          alloy,
          [
            [450, 130],
            [486, 116],
            [594, 116],
            [630, 130],
            [640, 151],
            [657, 213],
            [620, 195],
            [595, 185],
            [485, 185],
            [460, 195],
            [423, 213],
          ],
          93,
          8,
          1.5,
        )
        p(
          satin,
          [
            [484, 121],
            [496, 112],
            [584, 112],
            [596, 121],
            [596, 153],
            [570, 197],
            [510, 197],
            [484, 153],
          ],
          101,
          5,
          1.5,
        )
        p(
          alloy,
          [
            [488, 116],
            [498, 111],
            [582, 111],
            [592, 116],
            [592, 152],
            [567, 192],
            [513, 192],
            [488, 152],
          ],
          106,
          3,
          1.1,
        )
        p(
          tin,
          [
            [510, 156],
            [570, 156],
            [558, 179],
            [522, 179],
          ],
          110,
          1,
          0.8,
        )
        p(
          alloy,
          [
            [512, 157],
            [568, 157],
            [557, 177],
            [523, 177],
          ],
          112,
          1,
          0.45,
        )
        p(
          alloy,
          [
            [486, 118],
            [497, 111],
            [502, 111],
            [502, 149],
            [578, 149],
            [578, 111],
            [583, 111],
            [594, 117],
            [594, 152],
            [589, 157],
            [491, 157],
            [486, 152],
          ],
          109,
          4,
          1.5,
        )
        p(
          alloy,
          [
            [504, 114],
            [576, 114],
            [576, 144],
            [504, 144],
          ],
          109,
          2,
          1.2,
        )
        both((s) => {
          let mirror = (a) => fold(a.map(([x, y]) => [s === 1 ? x : 1080 - x, y]))
          let q = (m, a, ...args) => panel(m, mirror(a), ...args)
          let l = (m, a, ...args) => line(m, mirror(a), ...args)
          q(
            alloy,
            [
              [307, 243],
              [360, 182],
              [366, 252],
              [357, 290],
            ],
            93,
            7,
            1.5,
          )
          q(
            alloy,
            [
              [361, 168],
              [376, 155],
              [423, 131],
              [452, 121],
              [452, 180],
              [425, 200],
              [425, 219],
              [397, 243],
              [382, 260],
              [380, 328],
              [357, 309],
            ],
            98,
            7,
            2.3,
          )
          q(
            chrome,
            [
              [367, 168],
              [373, 164],
              [373, 279],
              [365, 292],
              [362, 258],
            ],
            105,
            4,
            1,
          )
          q(
            chrome,
            [
              [446, 126],
              [452, 122],
              [453, 179],
              [429, 196],
              [428, 219],
              [399, 243],
              [389, 258],
              [384, 310],
              [379, 306],
              [383, 255],
              [398, 236],
              [419, 217],
              [420, 193],
              [446, 176],
            ],
            105,
            3,
            1.5,
          )
          q(
            alloy,
            [
              [376, 177],
              [408, 157],
              [438, 144],
              [438, 175],
              [409, 195],
              [408, 216],
              [376, 242],
            ],
            105,
            1.8,
            1,
          )
          l(
            chrome,
            [
              [377, 164],
              [401, 151],
              [438, 135],
            ],
            107,
            1.5,
            1.2,
          )
          l(
            tin,
            [
              [376, 202],
              [403, 187],
              [404, 161],
            ],
            107,
            1.3,
          )
          for (let i = 0; i < 3; i++)
            l(
              i == 1 ? tin : chrome,
              [
                [314 + i * 8, 234 - i * 10],
                [358, 268 - i * 16],
              ],
              101,
              1.5,
            )
          q(
            alloy,
            [
              [281, 298],
              [361, 315],
              [352, 370],
              [275, 373],
            ],
            94,
            7,
            2,
          )
          q(
            alloy,
            [
              [279, 313],
              [342, 331],
              [336, 374],
              [279, 372],
            ],
            102,
            4,
            1,
          )
          l(
            chrome,
            [
              [284, 310],
              [342, 326],
            ],
            106,
            0.85,
          )
          q(
            alloy,
            [
              [343, 309],
              [404, 322],
              [405, 376],
              [339, 376],
            ],
            101,
            5,
            1,
          )
          q(
            alloy,
            [
              [357, 327],
              [369, 330],
              [363, 355],
              [362, 378],
              [351, 378],
              [353, 350],
            ],
            107,
            2,
            1.1,
          )
          q(
            alloy,
            [
              [378, 334],
              [389, 338],
              [388, 378],
              [370, 378],
              [372, 353],
            ],
            107,
            2,
            1,
          )
          q(
            alloy,
            [
              [368, 327],
              [377, 331],
              [371, 355],
              [370, 378],
              [362, 378],
              [364, 355],
            ],
            109,
            6,
            1.2,
          )
          q(
            alloy,
            [
              [354, 327],
              [342, 323],
              [337, 353],
              [336, 378],
              [345, 378],
              [348, 353],
            ],
            108,
            4,
            1.4,
          )
          q(
            alloy,
            [
              [278, 289],
              [286, 267],
              [298, 243],
              [408, 322],
              [408, 378],
              [391, 378],
              [391, 337],
              [366, 326],
            ],
            109,
            9,
            2,
          )
          q(
            alloy,
            [
              [279, 291],
              [287, 265],
              [298, 245],
              [407, 323],
              [407, 378],
              [395, 378],
              [395, 333],
              [371, 324],
            ],
            118,
            2,
            1,
          )
          q(
            alloy,
            [
              [281, 291],
              [290, 265],
              [298, 246],
              [344, 280],
              [326, 306],
            ],
            120,
            2,
            1.1,
          )
          l(
            chrome,
            [
              [300, 244],
              [407, 322],
              [407, 377],
            ],
            120.4,
            0.8,
          )
        })
      })
      panel(
        alloy,
        [
          [277, 337],
          [280, 351],
          [326, 351],
          [326, 414],
          [281, 414],
          [277, 434],
          [242, 395],
          [242, 371],
        ],
        105,
        8,
        1.8,
      )
      panel(
        alloy,
        [
          [276, 356],
          [320, 356],
          [320, 407],
          [275, 407],
          [252, 389],
          [252, 376],
        ],
        114,
        2,
        1.5,
      )
      line(
        chrome,
        [
          [277, 340],
          [244, 372],
          [244, 394],
          [275, 431],
        ],
        116,
        2.3,
      )
      line(
        chrome,
        [
          [277, 354],
          [325, 354],
          [325, 411],
          [277, 411],
        ],
        116,
        2.2,
      )
      panel(
        alloy,
        [
          [751, 345],
          [781, 345],
          [783, 414],
          [751, 414],
        ],
        106,
        7,
        2,
      )
      both((j) => {
        let y = 381 + j * 20
        line(
          satin,
          [
            [785, y],
            [765, y],
            [765, 381 + j * 11],
            [783, 381 + j * 11],
          ],
          114,
          2,
        )
      })
    })
  })
  // consolidate by part and finish
  root.updateMatrixWorld(true)
  for (let part of root.children) {
    let batches = new Map(),
      inv = part.matrixWorld.clone().invert()
    part.traverse((o) => {
      if (!o.isMesh) return
      let g = o.geometry
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
      let m = o.material
      if (m === alloy && !g.index) {
        let side = batches.get(tin)
        let ns = g.attributes.normal,
          ps = g.attributes.position,
          ip = []
        for (let k = 0; k < ps.count; k += 3) {
          if (ns.getZ(k) > 0.66) {
            ip.push(k, k + 1, k + 2)
            continue
          }
          let os = side[0].length / 3
          for (let a = k; a < k + 3; a++) {
            side[0].push(ps.getX(a), ps.getY(a), ps.getZ(a))
            side[1].push(ns.getX(a), ns.getY(a), ns.getZ(a))
            side[2].push(os + a - k)
          }
        }
        g.setIndex(ip)
      }
      if (!batches.has(m)) batches.set(m, [[], [], []])
      let [p, n, i] = batches.get(m),
        off = p.length / 3
      let ns = g.attributes.normal,
        ps = g.attributes.position
      if (m === gild || m === edge9) {
        for (let k = 0; k < ns.count; k++) {
          if (ns.getZ(k) < 0.99) continue
          let x = ps.getX(k),
            y = ps.getY(k),
            a =
              x / 1050 +
              0.075 * Math.sin(x * 0.042 + y * 0.026) +
              0.063 * Math.cos(y * 0.039) +
              0.029 * Math.cos(y * 0.236 + x * 0.239),
            b = y / 1200 + 0.087 * Math.sin(y * 0.045 + x * 0.023) + 0.03 * Math.sin(0.29 * x - 0.13 * y)
          let len = Math.hypot(a, b, 1)
          ns.setXYZ(k, a / len, b / len, 1 / len)
        }
      } else if (m.metalness > 0.32 && !m.name.startsWith('D3 crown /'))
        for (let k = 0; k < ns.count; k++) {
          if (ns.getZ(k) < 0.99) continue
          let x = ps.getX(k),
            y = ps.getY(k),
            a = x / 1080 + 0.085 * Math.sin(x * 0.041) + 0.045 * Math.cos(y * 0.037),
            b = y / 880 + 0.05 * Math.cos(y * 0.062)
          let q = 1 / Math.hypot(a, b, 1)
          ns.setXYZ(k, a * q, b * q, q)
        }
      for (let v of g.attributes.position.array) p.push(v)
      for (let v of g.attributes.normal.array) n.push(v)
      if (g.index) for (let j of g.index.array) i.push(j + off)
      else for (let j = 0; j < g.attributes.position.count; j++) i.push(j + off)
      g.dispose()
    })
    part.clear()
    for (let [m, [p, n, i]] of batches) {
      let g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
      g.setIndex(i)
      if (m === print || m === alloy) {
        let tex = []
        for (let k = 0; k < p.length; k += 3)
          tex.push((p[k] / unit + 300) / 580, (280 - p[k + 1] / unit) / 560)
        g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
      }
      let a = new T.Mesh(g, m)
      a.castShadow = a.receiveShadow = !m.transparent
      if (m.transparent) a.renderOrder = Math.round(m.opacity * 100)
      a.name = part.name + ' ' + m.name
      part.add(a)
    }
  }
  root.name = 'Zi-O Ridewatch II V15'
  return root
}
