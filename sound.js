const BPM = 100
const STEP = 60 / BPM / 4

let ctx = null
let snare = null
let tick = null

function startAudio() {
    if (ctx === null) {
        ctx = new AudioContext()
        snare = makeSnare()
        tick = makeTick()
    }
}

function makeSnare() {
    let n = Math.round(0.2 * ctx.sampleRate)
    let buffer = ctx.createBuffer(1, n, ctx.sampleRate)
    let data = buffer.getChannelData(0)

    for (let i = 0; i < n; i++) {
        let t = i / ctx.sampleRate
        let body = Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t / 0.03)
        let wires = (Math.random() * 2 - 1) * Math.exp(-t / 0.05)
        data[i] = 0.25 * (0.5 * body + 0.7 * wires)
    }
    return buffer

}

function makeTick() {
    let n = Math.round(0.05 * ctx.sampleRate)
    let buffer = ctx.createBuffer(1, n, ctx.sampleRate)
    let data = buffer.getChannelData(0)
    let previous = 0
    for (let i = 0; i < n; i++) {
        let t = i / ctx.sampleRate
        let noise = Math.random() * 2 - 1
        data[i] = 0.15 * (noise - previous) / 2 * Math.exp(-t / 0.012)
        previous = noise
    }
    return buffer
}

function playSound(buffer, time) {
    let source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start(time)
}

function playPattern(pattern) {
    startAudio()
    let start = ctx.currentTime + 0.1

    for (let beat = 0; beat < 4; beat++) {
        playSound(tick, start + beat * 4 * STEP)
    }

    let rhythmStart = start + 16 * STEP
    for (let i = 0; i < 16; i++) {
        if (i % 4 === 0) playSound(tick, rhythmStart + i * STEP)
        if (pattern.steps[i]) playSound(snare, rhythmStart + i * STEP)
    }



}