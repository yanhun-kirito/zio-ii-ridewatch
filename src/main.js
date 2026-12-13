import * as T from '../vendor/three/three.module.min.js'
import { build } from './model/ridewatch.js'
import { software } from './software.js'
import { applyFinish } from './finish.js'
import { createAudio } from './audio.js'
const box = document.getElementById('ridewatch'),
  canvas = box.querySelector('canvas'),
  scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 5000)
// A cached depth buffer is much faster than shader emulation on CPU-only devices.
let model = build(T)
scene.add(model)
const [left, right, face] = model.children,
  rotor = new T.Group(),
  keycap = new T.Group()
const parts = [left, right, face, keycap, rotor],
  V = T.Vector3
let renderer
try {
  const probe = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  if (probe) {
    const ext = probe.getExtension('WEBGL_debug_renderer_info')
    const useCPU =
      ext &&
      /SwiftShader|llvmpipe|softpipe|software rasterizer/i.test(
        probe.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      )
    probe.getExtension('WEBGL_lose_context')?.loseContext()
    if (!useCPU) renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  }
} catch (e) {}
if (!renderer) renderer = software(T, canvas, parts, () => ({ w, h, zoom, mode }))
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
function pivot(src, dest, x, y, z, name) {
  src.add(dest)
  dest.position.set(x, y, z)
  for (let o of [...src.children])
    if (o.isMesh && o.material.name.startsWith(name)) {
      o.geometry.translate(-x, -y, -z)
      dest.add(o)
    }
}
pivot(left, keycap, -14, 267, -39, 'D9 upper rocker')
pivot(right, rotor, 257.25, 7, -18, 'D3 crown /')
await applyFinish(T, model)

let env = document.createElement('canvas')
env.width = 1024
env.height = 512
let ctx = env.getContext('2d'),
  gradient = ctx.createLinearGradient(0, 0, 0, 512)
for (let [y, c] of [
  [0, '#fff'],
  [0.28, '#abb5c4'],
  [0.49, '#505765'],
  [0.51, '#232332'],
  [0.76, '#898181'],
  [1, '#eee'],
])
  gradient.addColorStop(y, c)
ctx.fillStyle = gradient
ctx.fillRect(0, 0, 1024, 512)
for (let [x, y, w, h] of [
  [40, 75, 190, 165],
  [310, 130, 42, 210],
  [695, 163, 31, 165],
  [802, 175, 83, 45],
  [243, 155, 18, 148],
  [540, 60, 200, 120],
  [779, 90, 42, 235],
  [920, 176, 48, 130],
  [350, 335, 275, 38],
]) {
  ctx.fillStyle = '#fff'
  ctx.fillRect(x, y, w, h)
}
let map = new T.CanvasTexture(env)
map.mapping = T.EquirectangularReflectionMapping
map.colorSpace = T.SRGBColorSpace
scene.environment = map
model.traverse((o) => {
  if (o.isMesh) o.material.envMapIntensity = o.geometry.attributes.uv ? 0.88 : 1.24
})
scene.add(new T.HemisphereLight(0xeaf3ff, 0xffdfcf, 0.84))
function lamp(x, y, z, c, p) {
  let l = new T.DirectionalLight(c, p)
  l.position.set(x, y, z)
  l.target.position.set(0, 0, 0)
  scene.add(l, l.target)
  return l
}
let key = lamp(480, 750, 800, 0xfff3dd, 1.91)
key.castShadow = true
key.shadow.mapSize.set(1024, 1024)
Object.assign(key.shadow.camera, { left: -810, right: 810, top: 650, bottom: -650, near: 1, far: 2000 })
key.shadow.camera.updateProjectionMatrix()
key.shadow.bias = -0.00016
key.shadow.normalBias = 1.15
lamp(-400, 380, -860, 0xfff3e5, 1.9)
lamp(-500, 580, 250, 0xc3dcff, 1.03)
lamp(280, 840, -450, 0xe3faff, 2.23)

const [sound, clearAudio] = box.querySelectorAll('input')
const { wake, say, mute } = createAudio(sound, clearAudio, notify)
const [pressBtn, turnBtn, pullBtn] = box.querySelectorAll('button'),
  choice = box.querySelector('select'),
  status = box.querySelector('[role=status]')
const clamp = (v, l = 0, h = 1) => Math.min(h, Math.max(l, v)),
  reduced = matchMedia('(prefers-reduced-motion: reduce)')
let w = 1,
  h = 1,
  yaw = 0.31,
  pitch = 0.27,
  zoom = 1,
  dx = 0,
  dy = 0,
  mode = 0
let twist = 0,
  latched = false,
  spindle = null
let slide = 0,
  split = 0,
  down = 0,
  held = false,
  lastSay = 1,
  task = null,
  spring = null,
  frame = 0,
  timer,
  note = '',
  uptime = 0,
  saveID
const angles = [
  [0.31, 0.27],
  [0, 0],
  [Math.PI, 0.04],
  [-0.16, 1.08],
  [-0.57, 0.71],
  [1, 0.18],
  [0.23, 0.52],
  [-0.22, 0.1],
  [0.48, 0.17],
  [2.43, 0.18],
]
const fingers = new Map()
function pose(i) {
  mode = i
  choice.selectedIndex = i
  ;[yaw, pitch] = angles[i]
  zoom = 1
  dx = dy = 0
}
const active = () => task || spindle || ['turn', 'pull', 'pair', 'cover'].includes(gesture?.type)
const state = () =>
  split > 0.999
    ? '双盘已分离'
    : split > 0.001
      ? '连接处松开'
      : slide > 0.999
        ? '表盖已滑开'
        : slide > 0.001
          ? '表盖滑动中'
          : '双盘合拢'
function ui() {
  const action = task?.k || gesture?.type
  const turning = gesture?.type === 'turn' || !!spindle
  choice.options[9].disabled = split !== 1 || !!active()
  let label = state()
  if (action === 'pull' || action === 'pair') label = '中央连接处'
  if (action === 'cover') label = task?.to === 1 ? '表盖弹出中' : '表盖推回中'
  if (turning) {
    let n = twist === 1 ? 30 : Math.floor(twist * 30)
    let tag =
      spindle?.stage === 'home'
        ? '旋钮复位中'
        : action === 'cover'
          ? '表盖弹出中'
          : slide === 1
            ? '表盖已弹开'
            : '顺时针'
    label = tag + ' · ' + n + '°'
  }
  if (note) label = note
  if (status.textContent !== label) status.textContent = label
  let turn = slide === 1 && !turning ? '推回表盖' : '拧旋钮',
    pull = split > 0.5 ? '合上双盘' : '拔开双盘'
  if (turnBtn.textContent !== turn) turnBtn.textContent = turn
  if (pullBtn.textContent !== pull) pullBtn.textContent = pull
  turnBtn.disabled = !spindle && (!!active() || split > 0)
  pullBtn.disabled = !!active() || slide < 1
}
function notify(msg = '', time = 1200) {
  note = msg
  clearTimeout(timer)
  if (msg)
    timer = setTimeout(() => {
      note = ''
      ui()
    }, time)
  ui()
}
// Keep only the current tab's view, stable detents and sound settings.
const storageKey = 'ridewatch-v15-full'
function save() {
  clearTimeout(saveID)
  saveID = setTimeout(() => {
    if (active()) return
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          mode,
          yaw,
          pitch,
          zoom,
          dx,
          dy,
          slide,
          split,
          lastSay,
          clear: clearAudio.checked,
          on: sound.checked,
        }),
      )
    } catch {}
  }, 145)
}
function restore() {
  let v
  try {
    v = JSON.parse(sessionStorage.getItem(storageKey))
  } catch {
    return
  }
  if (
    !v ||
    !Number.isInteger(v.mode) ||
    !angles[v.mode] ||
    ![v.yaw, v.pitch, v.zoom, v.dx, v.dy].every(Number.isFinite) ||
    ![0, 1].includes(v.split) ||
    ![0, 1].includes(v.slide) ||
    v.split > v.slide ||
    v.zoom < 0.72 ||
    v.zoom > 3.6 ||
    fingers.size ||
    held ||
    active()
  )
    return
  pose(v.mode)
  ;({ slide, split, yaw, pitch, zoom, dx, dy } = v)
  wasJoined = !split
  lastSay = v.lastSay === 0 ? 0 : 1
  clearAudio.checked = v.clear === true
  sound.checked = v.on !== false
}
function view() {
  let gap = 178 + 171 * split
  left.position.x = -gap
  right.position.x = gap
  face.position.x = 178 * slide + 171 * split
  rotor.rotation.x = (-twist * Math.PI) / 6
  keycap.position.y = 267 - down * 11
  model.updateMatrixWorld(true)
  let target = new V(26, 15, -12),
    width = 1018 + 342 * split
  if (mode === 3) target.set(20, 10, -26)
  if (mode === 4) {
    target.set(-gap - 6, 242, -31)
    width = 310
  }
  if (mode === 5) {
    target.set(gap + 247, 7, -18)
    width = 426
  }
  if (mode === 6) {
    target.set(0, 17, -45)
    width = 565 + split * 284
  }
  if (mode === 7) {
    target.set(-gap, 6, 0)
    width = 918
  }
  if (mode === 8) {
    target.set(gap + 32, 6, 0)
    width = 925
  }
  if (mode === 9) {
    target.set(-gap + 209, 0, -123)
    width = 365
  }
  let f = new V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)),
    x = new V(Math.cos(yaw), 0, -Math.sin(yaw)),
    y = f.clone().cross(x)
  let size = width / zoom
  target.addScaledVector(x, dx * size).addScaledVector(y, dy * size)
  camera.position.copy(target).addScaledVector(f, 1800)
  camera.lookAt(target)
  camera.right = size * 0.5
  camera.left = -camera.right
  camera.top = (size * h) / (2 * w)
  camera.bottom = -camera.top
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
function draw() {
  if (w <= 1) return
  view()
  renderer.render(scene, camera)
}
function point(part, x = 0, y = 0, z = 0) {
  let v = new V(x, y, z).applyMatrix4(part.matrixWorld).project(camera)
  return { x: (w * (v.x + 1)) / 2, y: (h * (1 - v.y)) / 2 }
}
function hit(p) {
  let scale = w / (2 * camera.right)
  let area = (center, a, b, pad = 0) =>
    Math.hypot((p.x - center.x) / Math.max(a * scale, pad), (p.y - center.y) / Math.max(b * scale, pad)) <= 1
  if (pitch > -0.43 && area(point(keycap, 0, 9), 64, 41, 23)) return 'key'
  if (Math.sin(yaw) > -0.58 && area(point(rotor, 6), 68 + 35 * Math.abs(Math.sin(yaw)), 116, 23))
    return 'turn'
  let l = point(left),
    r = point(right)
  if (area(l, 261, 277) || area(r, 260, 275) || area(point(face), 260, 238)) {
    return Math.hypot(l.x - p.x, l.y - p.y) < Math.hypot(r.x - p.x, r.y - p.y) ? 'left' : 'right'
  }
  return 'orbit'
}
function invalidate() {
  if (!frame) frame = requestAnimationFrame(tick)
}
function move(k, q) {
  if (k === 'pull') split = clamp(q)
  else slide = clamp(q)
}
function settle(k, to) {
  task = null
  move(k, to)
  if ((k === 'cover' && !to) || (k === 'pull' && !to && !wasJoined)) cue(3)
  if (k === 'pull' && to && wasJoined) {
    cue(2)
    notify('双盘已分离 · ジオウ！', clearAudio.checked ? 3273 : 3396)
  } else notify()
  if (k === 'pull') wasJoined = !to
  save()
}
function snap(k, to) {
  if (k === 'pull' && mode === 9) pose(0)
  const from = k === 'pull' ? split : slide
  if (from === to || reduced.matches) {
    settle(k, to)
    invalidate()
    return
  }
  const duration = k === 'pull' ? 300 : to ? 205 : 270
  task = { k, from, to, start: performance.now(), duration: duration * Math.sqrt(Math.abs(to - from)) }
  notify()
  invalidate()
}
// The return spring and the sliding cover have separate end stops.
function wind(q) {
  twist = clamp(q)
  if (twist === 1 && !latched) {
    latched = true
    if (slide === 0 && split === 0 && !task) {
      cue(3)
      snap('cover', 1)
    }
  }
  ui()
}
function home() {
  if (!twist || reduced.matches) {
    twist = 0
    spindle = null
    ui()
    invalidate()
    save()
    return
  }
  spindle = { stage: 'home', from: twist, time: performance.now() }
  invalidate()
}
function turn(auto = true) {
  if (task || split || spindle) return
  wake(sound.checked)
  latched = false
  spindle = { stage: 'wind', auto, time: performance.now() }
  notify()
  invalidate()
}
function letGo() {
  if (spindle?.stage === 'hold') home()
  else if (spindle?.stage === 'wind') spindle.auto = true
}
function tick() {
  frame = 0
  const now = performance.now()
  if (spindle) {
    const motor = spindle,
      elapsed = now - motor.time
    if (motor.stage === 'wind') {
      const t = reduced.matches ? 1 : clamp(elapsed / 119)
      wind(t * t * (3 - 2 * t))
      if (t === 1) spindle = { stage: motor.auto ? 'pause' : 'hold', time: now }
    } else if (motor.stage === 'pause') {
      if (elapsed >= 65) home()
    } else if (motor.stage === 'home') {
      const t = clamp(elapsed / 165)
      twist = motor.from * (1 - t) ** 3 * (1 + 3 * t)
      if (t === 1) {
        spindle = null
        save()
      }
      ui()
    }
  }
  if (task) {
    let { k, from, to, start, duration } = task,
      t = clamp((now - start) / duration)
    if (t >= 1) settle(k, to)
    else {
      // The cover accelerates out of the latch, taps its end stop and seats.
      let u = t * t * (3 - 2 * t)
      if (k === 'cover' && to)
        u =
          t < 0.69
            ? 1 - Math.cos(((t / 0.69) * Math.PI) / 2) ** 2
            : 1 - 0.024 * Math.sin(((t - 0.69) * Math.PI) / 0.31) ** 2
      move(k, from + (to - from) * u)
    }
  }
  if (spring) {
    let t = clamp((now - spring.begin) / spring.ms)
    down = spring.from + (spring.to - spring.from) * (1 - (1 - t) ** 3)
    if (t === 1) spring = null
  }
  draw()
  if (task || spring || (spindle && spindle.stage !== 'hold')) invalidate()
}
function push() {
  if (held) return
  wake(sound.checked)
  held = true
  uptime = performance.now()
  if (reduced.matches) {
    spring = null
    down = 1
  } else spring = { from: down, to: 1, begin: uptime, ms: 62 }
  lastSay = 1 - lastSay
  cue(lastSay)
  notify(
    lastSay ? 'ライドウォッチⅡでパワーアップ！' : 'ジオウⅡ！',
    lastSay ? 9378 : clearAudio.checked ? 5906 : 5878,
  )
  invalidate()
  save()
}
function release() {
  if (!held) return
  held = false
  let start = uptime,
    t = Math.max(start + 96, performance.now())
  setTimeout(
    () => {
      if (held || uptime !== start) return
      if (reduced.matches) {
        down = 0
        spring = null
      } else spring = { from: 1, to: 0, begin: performance.now(), ms: 118 }
      invalidate()
    },
    Math.max(0, t - performance.now()),
  )
}
function press() {
  push()
  release()
}
pressBtn.onpointerdown = (e) => {
  if (e.button === 0) {
    pressBtn.setPointerCapture(e.pointerId)
    push()
  }
}
pressBtn.onlostpointercapture = pressBtn.onpointerup = pressBtn.onpointercancel = release
pressBtn.onclick = (e) => {
  if (e.detail === 0) press()
}
function returnCover() {
  if (active() || split || slide !== 1) return
  wake(sound.checked)
  snap('cover', 0)
}
function activateControl(auto) {
  if (active() || split) return
  if (slide === 1) returnCover()
  else turn(auto)
}
turnBtn.onpointerdown = (e) => {
  if (e.button !== 0 || active() || split) return
  turnBtn.setPointerCapture(e.pointerId)
  activateControl(false)
}
turnBtn.onpointerup = turnBtn.onpointercancel = turnBtn.onlostpointercapture = letGo
turnBtn.onclick = (e) => {
  if (!e.detail) activateControl(true)
}
turnBtn.onkeydown = (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault()
    if (!e.repeat) activateControl(false)
  }
}
turnBtn.onkeyup = (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault()
    letGo()
  }
}
turnBtn.onblur = letGo
pullBtn.onclick = () => {
  if (active() || slide < 1) return
  wake(sound.checked)
  snap('pull', split === 0 ? 1 : 0)
}
choice.onchange = () => {
  pose(choice.selectedIndex)
  notify()
  invalidate()
  save()
}
let gesture = null,
  wasJoined = true
const pos = (e) => {
  let r = canvas.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}
function measure() {
  let [a, b] = [...fingers.values()]
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    len: Math.max(2, Math.hypot(a.x - b.x, a.y - b.y)),
    sep: Math.abs(a.x - b.x),
  }
}
function rescale(z, x, y) {
  let old = zoom
  zoom = clamp(z, 0.72, 3.6)
  dx = ((dx + x / w - 0.5) * zoom) / old - x / w + 0.5
  dy = ((dy + (h * 0.5 - y) / w) * zoom) / old - (h * 0.5 - y) / w
}
canvas.onpointerdown = (e) => {
  if (fingers.size > 1) return
  canvas.setPointerCapture(e.pointerId)
  const p = pos(e)
  fingers.set(e.pointerId, p)
  if (fingers.size === 2) {
    if (gesture?.type === 'key') release()
    if (gesture?.type === 'pull' && !task) snap('pull', split >= 0.5 ? 1 : 0)
    if (gesture?.type === 'turn') home()
    if (gesture?.type === 'cover' && !task) snap('cover', slide >= 0.5 ? 1 : 0)
    let [a, b] = [...fingers.values()],
      m = measure()
    let dual =
      !task &&
      !spindle &&
      mode < 4 &&
      slide === 1 &&
      m.sep > Math.abs(a.y - b.y) &&
      ['left', 'right'].includes(hit(a)) &&
      ['left', 'right'].includes(hit(b)) &&
      hit(a) !== hit(b)
    gesture = { type: dual ? 'pair' : 'pinch', ...m, start: split }
    if (dual) {
      wake(sound.checked)
      notify()
    }
    return
  }
  let kind = hit(p),
    type = e.button === 2 || e.shiftKey ? 'pan' : kind
  if (type === 'key') {
    push()
  } else if (type === 'turn') {
    wake(sound.checked)
    if (split > 0 || task || spindle) {
      type = 'wait'
      if (split > 0) notify('先合上双盘，再推回表盖')
    } else if (mode === 4) type = 'orbit'
    else {
      latched = false
      notify()
    }
  } else if (type === 'left' || type === 'right') {
    type = [0, 1, 2, 3, 6, 7, 8].includes(mode) ? 'body' : 'orbit'
    if (type === 'body') wake(sound.checked)
  }
  canvas.style.cursor = 'grabbing'
  let faceCenter = point(face, 0, 0, 98),
    isFace = Math.hypot(p.x - faceCenter.x, p.y - faceCenter.y) < (215 * w) / (camera.right * 2)
  const c = point(rotor, 37),
    rx = p.x - c.x,
    ry = p.y - c.y
  const ring =
    type === 'turn' && Math.sin(yaw) > 0.6 && Math.hypot(rx, ry) > Math.max(13, (36 * w) / (2 * camera.right))
  gesture = {
    type,
    isFace,
    ring,
    c,
    angle: Math.atan2(ry, rx),
    x: p.x,
    y: p.y,
    prev: p,
    start: split,
    s: slide,
    sign: (kind === 'left' ? -1 : 1) * (Math.cos(yaw) < 0 ? -1 : 1),
    moved: false,
  }
  ui()
}
canvas.onpointermove = (e) => {
  const p = pos(e)
  if (!fingers.has(e.pointerId)) {
    if (!gesture) {
      let k = hit(p)
      canvas.style.cursor =
        k === 'key'
          ? 'pointer'
          : k === 'turn'
            ? 'ns-resize'
            : k !== 'orbit' && slide === 1
              ? 'ew-resize'
              : 'grab'
    }
    return
  }
  fingers.set(e.pointerId, p)
  let g = gesture
  if (!g) return
  if (g.type === 'pair' || g.type === 'pinch') {
    let m = measure()
    if (g.type === 'pair') move('pull', g.start + (m.sep - g.sep) / Math.max(44, w * 0.21))
    else {
      dx -= (m.x - g.x) / w
      dy += (m.y - g.y) / w
      rescale((zoom * m.len) / g.len, m.x, m.y)
      Object.assign(g, m)
    }
    invalidate()
    return
  }
  let a = p.x - g.x,
    b = p.y - g.y,
    x = p.x - g.prev.x,
    y = p.y - g.prev.y
  if (!g.moved && Math.hypot(a, b) < 4) return
  g.moved = true
  if (g.type === 'body') {
    if (Math.abs(a) > Math.abs(b) * 1.1 && !task && !spindle) {
      if (g.isFace && slide === 1 && split === 0 && a * Math.cos(yaw) < 0) {
        g.type = 'cover'
        notify()
      } else if (slide === 1) {
        g.type = 'pull'
        notify()
      } else if (a * g.sign > 0) {
        g.type = 'wait'
        notify('表盖未打开 · 先拧旋钮')
      } else g.type = 'orbit'
    } else g.type = 'orbit'
  }
  if (g.type === 'pan') {
    dx -= x / w
    dy += y / w
  } else if (g.type === 'orbit') {
    yaw -= x * 0.008
    pitch = clamp(pitch + y * 0.008, -1.555, 1.555)
  } else if (g.type === 'turn') {
    const range = clamp((53 * w) / (2 * camera.right), 24, 82)
    if (g.ring) {
      const phi = Math.atan2(p.y - g.c.y, p.x - g.c.x),
        delta = phi - g.angle
      wind((Math.atan2(Math.sin(delta), Math.cos(delta)) * 6) / Math.PI)
    } else wind(Math.abs(b) / range)
  } else if (g.type === 'cover') {
    move('cover', 1 + (a * Math.sign(Math.cos(yaw))) / Math.max(38, (178 * w) / (camera.right * 2)))
  } else if (g.type === 'pull') move('pull', g.start + (a * g.sign) / Math.max(35, w * 0.14))
  g.prev = p
  invalidate()
}
canvas.ondblclick = (e) => {
  if (hit(pos(e)) === 'orbit') {
    pose(mode)
    invalidate()
    save()
  }
}
function finish(e) {
  if (!fingers.delete(e.pointerId)) return
  let g = gesture
  gesture = null
  if (g?.type === 'turn') {
    if (!g.moved && e.type === 'pointerup') turn()
    else home()
  } else if (g?.type === 'cover') {
    snap('cover', slide < 0.38 ? 0 : 1)
  } else if (g?.type === 'pull' || g?.type === 'pair') {
    snap('pull', g.start === 0 ? (split > 0.32 ? 1 : 0) : split < 0.68 ? 0 : 1)
  } else if (g?.type === 'key') release()
  canvas.style.cursor = 'grab'
  ui()
  save()
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = finish
canvas.onwheel = (e) => {
  e.preventDefault()
  if (hit(pos(e)) === 'turn' && !split && !e.ctrlKey) {
    wake(sound.checked)
    if (e.deltaY > 0 && !active()) turn()
  } else if (!task && !gesture) {
    rescale(zoom * Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY)
    invalidate()
    save()
  }
}
function resize() {
  let W = canvas.clientWidth,
    H = canvas.clientHeight
  if (!W || !H || (w === W && h === H)) return
  w = W
  h = H
  renderer.setSize(w, h, false)
  draw()
}
function cue(id) {
  if (sound.checked) say(id)
}
sound.onchange = () => {
  mute()
  wake(sound.checked)
  save()
}
clearAudio.onchange = () => {
  mute()
  lastSay = 1
  notify(clearAudio.checked ? '清晰版 · 启动和分离音' : '原版音效')
  save()
}
restore()
function cancelInput() {
  release()
  letGo()
  for (const id of [...fingers.keys()]) finish({ pointerId: id, type: 'pointercancel' })
}
window.addEventListener('blur', cancelInput)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelInput()
})
ui()
resize()
new ResizeObserver(resize).observe(canvas)
