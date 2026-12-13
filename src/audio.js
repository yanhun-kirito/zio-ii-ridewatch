// Original short earcons. Keys alternate between the first two patterns.
// Cover and latch use their own channel so they never interrupt a key press.
const tones = [
  [
    [0, 440, 0.1],
    [0.08, 660, 0.14],
    [0.18, 880, 0.23],
  ],
  [
    [0, 660, 0.09],
    [0.09, 554, 0.09],
    [0.18, 494, 0.12],
    [0.3, 740, 0.26],
  ],
  [
    [0, 880, 0.1],
    [0.09, 587, 0.15],
    [0.2, 392, 0.2],
  ],
  [
    [0, 280, 0.034],
    [0.024, 176, 0.045],
  ],
]
let context
const channels = [null, null]
export function wake(enabled) {
  if (!enabled || !window.AudioContext) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') context.resume().catch(() => {})
  } catch {
    /* Controls still work on devices without audio. */
  }
}
function stop(index) {
  const gain = channels[index]
  if (!gain) return
  gain.gain.setTargetAtTime(0, context.currentTime, 0.004)
  channels[index] = null
}
export function mute() {
  stop(0)
  stop(1)
}
export function say(id, bright) {
  if (!context) return
  const channel = id === 3 ? 1 : 0
  stop(channel)
  const bus = context.createGain()
  bus.connect(context.destination)
  channels[channel] = bus
  const now = context.currentTime
  const accent = bright && (id === 0 || id === 2)
  let remaining = tones[id].length
  for (const [delay, hz, length] of tones[id]) {
    const start = now + delay
    const oscillator = context.createOscillator()
    const amp = context.createGain()
    oscillator.type = id === 3 ? 'triangle' : 'sine'
    oscillator.frequency.value = hz * (accent ? 1.5 : 1)
    amp.gain.setValueAtTime(0, start)
    amp.gain.linearRampToValueAtTime(0.105, start + 0.004)
    amp.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(amp).connect(bus)
    oscillator.onended = () => {
      oscillator.disconnect()
      amp.disconnect()
      if (--remaining === 0) {
        bus.disconnect()
        if (channels[channel] === bus) channels[channel] = null
      }
    }
    oscillator.start(start)
    oscillator.stop(start + length + 0.002)
  }
}
