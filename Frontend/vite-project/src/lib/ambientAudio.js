/**
 * Client-side ambient music & soundscape synthesizer using Web Audio API
 * plus custom local audio file playback. Zero external MP3 dependencies.
 */
function createNoiseBuffer(ctx, type = 'pink') {
  const length = ctx.sampleRate * 3
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)

  if (type === 'white') {
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1
    }
    return buffer
  }

  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1
    if (type === 'brown') {
      data[i] = (b0 + 0.02 * white) / 1.02
      b0 = data[i]
      data[i] *= 3.2
    } else {
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08
      b6 = white * 0.115926
    }
  }
  return buffer
}

class AmbientAudioEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.nodes = []
    this.timers = []
    this.audioEl = null
    this.customUrl = null
    this.currentTrack = 'off'
    this.playing = false
    this.volume = 0.4
    this.muted = false
    this.loop = true
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.0001
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  stopSynth() {
    for (const timer of this.timers) {
      window.clearInterval(timer)
      window.clearTimeout(timer)
    }
    this.timers = []

    for (const node of this.nodes) {
      try {
        if (typeof node.stop === 'function') node.stop()
      } catch {
        // Node may already be stopped
      }
      try {
        if (typeof node.disconnect === 'function') node.disconnect()
      } catch {
        // Ignore disconnect errors
      }
    }
    this.nodes = []
  }

  stopCustomAudio() {
    if (this.audioEl) {
      this.audioEl.pause()
      this.audioEl.currentTime = 0
    }
  }

  setCustomAudioUrl(url) {
    this.customUrl = url || null
    if (!this.audioEl) {
      this.audioEl = new Audio()
      this.audioEl.preload = 'auto'
    }
    if (this.customUrl) {
      this.audioEl.src = this.customUrl
      this.audioEl.loop = this.loop
      this.audioEl.volume = this.muted ? 0 : this.volume
    } else {
      this.stopCustomAudio()
      this.audioEl.removeAttribute('src')
      this.audioEl.load()
    }
  }

  setVolume(volume, muted = this.muted) {
    this.volume = Math.max(0, Math.min(1, Number(volume) || 0))
    this.muted = Boolean(muted)
    const target = this.muted ? 0 : this.volume

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, target * 0.7), now, 0.12)
    }
    if (this.audioEl) {
      this.audioEl.volume = target
      this.audioEl.muted = this.muted
    }
  }

  setLoop(loop) {
    this.loop = Boolean(loop)
    if (this.audioEl) {
      this.audioEl.loop = this.loop
    }
  }

  playSynthTrack(trackId) {
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    this.stopSynth()
    this.stopCustomAudio()

    const now = ctx.currentTime
    const target = this.muted ? 0.0001 : Math.max(0.0001, this.volume * 0.7)
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(0.0001, now)
    this.masterGain.gain.exponentialRampToValueAtTime(target, now + 0.6)

    if (trackId === 'rain') {
      const source = ctx.createBufferSource()
      source.buffer = createNoiseBuffer(ctx, 'pink')
      source.loop = true

      const lowpass = ctx.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.frequency.value = 1800

      const highpass = ctx.createBiquadFilter()
      highpass.type = 'highpass'
      highpass.frequency.value = 260

      const gain = ctx.createGain()
      gain.gain.value = 0.85

      source.connect(highpass)
      highpass.connect(lowpass)
      lowpass.connect(gain)
      gain.connect(this.masterGain)
      source.start()

      this.nodes.push(source, highpass, lowpass, gain)
      return
    }

    if (trackId === 'ocean') {
      const source = ctx.createBufferSource()
      source.buffer = createNoiseBuffer(ctx, 'brown')
      source.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 420

      const swellGain = ctx.createGain()
      swellGain.gain.value = 0.35

      const lfo = ctx.createOscillator()
      lfo.type = 'sine'
      lfo.frequency.value = 0.11

      const lfoGain = ctx.createGain()
      lfoGain.gain.value = 0.25

      const filterLfoGain = ctx.createGain()
      filterLfoGain.gain.value = 220

      lfo.connect(lfoGain)
      lfoGain.connect(swellGain.gain)
      lfo.connect(filterLfoGain)
      filterLfoGain.connect(filter.frequency)

      source.connect(filter)
      filter.connect(swellGain)
      swellGain.connect(this.masterGain)

      source.start()
      lfo.start()
      this.nodes.push(source, filter, swellGain, lfo, lfoGain, filterLfoGain)
      return
    }

    if (trackId === 'breeze') {
      const source = ctx.createBufferSource()
      source.buffer = createNoiseBuffer(ctx, 'pink')
      source.loop = true

      const bandpass = ctx.createBiquadFilter()
      bandpass.type = 'bandpass'
      bandpass.frequency.value = 380
      bandpass.Q.value = 1.6

      const lfo = ctx.createOscillator()
      lfo.type = 'sine'
      lfo.frequency.value = 0.08
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = 170

      const gain = ctx.createGain()
      gain.gain.value = 0.5

      lfo.connect(lfoGain)
      lfoGain.connect(bandpass.frequency)
      source.connect(bandpass)
      bandpass.connect(gain)
      gain.connect(this.masterGain)

      source.start()
      lfo.start()
      this.nodes.push(source, bandpass, lfo, lfoGain, gain)
      return
    }

    if (trackId === 'piano') {
      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0], // G6
      ]
      let chordIdx = 0

      const playChord = () => {
        if (!this.playing || this.currentTrack !== 'piano') return
        const t = ctx.currentTime
        const chord = chords[chordIdx % chords.length]
        chordIdx += 1

        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const env = ctx.createGain()
          const filter = ctx.createBiquadFilter()

          osc.type = i === 0 ? 'triangle' : 'sine'
          osc.frequency.setValueAtTime(freq, t)
          filter.type = 'lowpass'
          filter.frequency.value = 900

          env.gain.setValueAtTime(0.0001, t)
          env.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.08, t + 0.9 + i * 0.12)
          env.gain.exponentialRampToValueAtTime(0.0001, t + 5.8)

          osc.connect(filter)
          filter.connect(env)
          env.connect(this.masterGain)
          osc.start(t)
          osc.stop(t + 6.0)
        })
      }

      playChord()
      const timer = window.setInterval(playChord, 5200)
      this.timers.push(timer)
      return
    }

    if (trackId === 'lofi') {
      const chords = [
        [220.0, 261.63, 329.63, 392.0, 493.88],
        [196.0, 246.94, 293.66, 349.23, 440.0],
        [174.61, 220.0, 261.63, 329.63, 392.0],
        [164.81, 196.0, 246.94, 293.66, 392.0],
      ]
      let step = 0

      // Soft dusty vinyl hiss layer
      const hiss = ctx.createBufferSource()
      hiss.buffer = createNoiseBuffer(ctx, 'white')
      hiss.loop = true
      const hissFilter = ctx.createBiquadFilter()
      hissFilter.type = 'bandpass'
      hissFilter.frequency.value = 2400
      hissFilter.Q.value = 0.7
      const hissGain = ctx.createGain()
      hissGain.gain.value = 0.015
      hiss.connect(hissFilter)
      hissFilter.connect(hissGain)
      hissGain.connect(this.masterGain)
      hiss.start()
      this.nodes.push(hiss, hissFilter, hissGain)

      const playWarmChord = () => {
        if (!this.playing || this.currentTrack !== 'lofi') return
        const t = ctx.currentTime
        const chord = chords[step % chords.length]
        step += 1

        chord.forEach((freq) => {
          const osc = ctx.createOscillator()
          const filter = ctx.createBiquadFilter()
          const env = ctx.createGain()

          osc.type = 'sawtooth'
          osc.frequency.setValueAtTime(freq * 0.5, t)
          osc.detune.setValueAtTime((Math.random() - 0.5) * 8, t)

          filter.type = 'lowpass'
          filter.frequency.setValueAtTime(340, t)
          filter.frequency.linearRampToValueAtTime(560, t + 1.4)
          filter.frequency.linearRampToValueAtTime(280, t + 4.2)

          env.gain.setValueAtTime(0.0001, t)
          env.gain.linearRampToValueAtTime(0.05, t + 0.55)
          env.gain.exponentialRampToValueAtTime(0.0001, t + 4.6)

          osc.connect(filter)
          filter.connect(env)
          env.connect(this.masterGain)
          osc.start(t)
          osc.stop(t + 4.8)
        })
      }

      playWarmChord()
      const timer = window.setInterval(playWarmChord, 4200)
      this.timers.push(timer)
      return
    }

    if (trackId === 'chimes') {
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]
      const triggerChime = () => {
        if (!this.playing || this.currentTrack !== 'chimes') return
        const t = ctx.currentTime
        const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)]
        const osc = ctx.createOscillator()
        const env = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, t)
        env.gain.setValueAtTime(0.0001, t)
        env.gain.linearRampToValueAtTime(0.11, t + 0.03)
        env.gain.exponentialRampToValueAtTime(0.0001, t + 3.4)

        osc.connect(env)
        env.connect(this.masterGain)
        osc.start(t)
        osc.stop(t + 3.6)

        const nextDelay = 1300 + Math.random() * 2100
        const timeout = window.setTimeout(triggerChime, nextDelay)
        this.timers.push(timeout)
      }

      // Soft airy bed under chimes
      const bed = ctx.createOscillator()
      const bedGain = ctx.createGain()
      bed.type = 'sine'
      bed.frequency.value = 130.81
      bedGain.gain.value = 0.05
      bed.connect(bedGain)
      bedGain.connect(this.masterGain)
      bed.start()
      this.nodes.push(bed, bedGain)

      triggerChime()
    }
  }

  async play(trackId) {
    this.currentTrack = trackId || 'off'
    if (this.currentTrack === 'off') {
      this.stop()
      return false
    }

    this.playing = true

    if (this.currentTrack === 'custom') {
      this.stopSynth()
      if (!this.customUrl || !this.audioEl) {
        this.playing = false
        return false
      }
      this.audioEl.loop = this.loop
      this.audioEl.volume = this.muted ? 0 : this.volume
      this.audioEl.muted = this.muted
      try {
        await this.audioEl.play()
        return true
      } catch {
        this.playing = false
        return false
      }
    }

    this.playSynthTrack(this.currentTrack)
    return true
  }

  pause() {
    this.playing = false
    this.stopSynth()
    if (this.audioEl) {
      this.audioEl.pause()
    }
  }

  stop() {
    this.playing = false
    this.currentTrack = 'off'
    this.stopSynth()
    this.stopCustomAudio()
  }
}

export const ambientAudio = new AmbientAudioEngine()
