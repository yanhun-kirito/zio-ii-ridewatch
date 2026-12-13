// LovekovGaming / Kamen-Rider-Craft-Sounds, v2026.11.22, KRC.Sounds.Resource.Pack.zip
// assets/kamenridercraft/sounds/zi-o/ridewatches/
// zi-o_ii, zi-o_ii_desc, zi-o_ii_separate, ridewatch_turn. Full clips, re-encoded for browser playback.
// Alternate activation and separation from vga19pc240019, https://scratch.mit.edu/projects/1221963662/ (CC BY-SA 2.0), level matched and encoded.
const clips = ['zi-o_ii', 'zi-o_ii_desc', 'zi-o_ii_separate', 'ridewatch_turn', 'call', 'split']
const encoded = clips.map(async (name) => {
  try {
    const response = await fetch(new URL('../assets/audio/' + name + '.mp3', import.meta.url))
    if (response.ok) return await response.arrayBuffer()
  } catch {}
  return null
})
export function createAudio(sound, clearAudio, notify) {
  let ac,
    out,
    voices = [],
    talk,
    clickTrack,
    sequence = [0, 0]
  function wake(enabled) {
    if (!enabled) return
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)()
        out = ac.createGain()
        out.gain.value = 1
        out.connect(ac.destination)
        voices = encoded.map(async (data) => {
          const bytes = await data
          return bytes ? ac.decodeAudioData(bytes).catch(() => null) : null
        })
      }
      if (ac.state !== 'running') ac.resume().catch(() => notify('请点按开启音效'))
    } catch (e) {
      sound.checked = false
      notify('当前环境无法播放音频')
    }
  }
  function stopTrack(ch) {
    ++sequence[ch]
    let src = ch ? clickTrack : talk
    if (src) {
      const t = ac.currentTime,
        g = src.fade.gain
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t)
      else {
        const v = g.value
        g.cancelScheduledValues(t)
        g.setValueAtTime(v, t)
      }
      g.linearRampToValueAtTime(0, t + 0.012)
      try {
        src.stop(t + 0.013)
      } catch {}
    }
    if (ch) clickTrack = null
    else talk = null
  }
  function say(n) {
    const ch = n === 3 ? 1 : 0
    stopTrack(ch)
    if (!sound.checked || !ac) return
    const ticket = sequence[ch]
    const alt = clearAudio.checked && (n === 0 || n === 2)
    const take = alt ? voices[n === 0 ? 4 : 5].then((b) => b || voices[n]) : voices[n]
    take.then((buffer) => {
      if (ticket !== sequence[ch] || !sound.checked) return
      if (!buffer) {
        notify('音频解码失败')
        return
      }
      const src = ac.createBufferSource(),
        env = ac.createGain(),
        t = ac.currentTime
      src.buffer = buffer
      src.fade = env
      src.connect(env)
      env.connect(out)
      env.gain.setValueAtTime(0, t)
      env.gain.linearRampToValueAtTime(1, t + 0.004)
      if (ch) clickTrack = src
      else talk = src
      src.onended = () => {
        src.disconnect()
        env.disconnect()
        if (ticket === sequence[ch]) {
          if (ch) clickTrack = null
          else talk = null
        }
      }
      src.start(t)
    })
  }
  function mute() {
    stopTrack(0)
    stopTrack(1)
  }
  return { wake, say, mute }
}
