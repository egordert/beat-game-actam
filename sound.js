const BPM = 100
const STEP = 60 / BPM/ 4

let ctx = null
let snare = null

function startAudio() {
    if (ctx === null) {
        ctx = new AudioContext()
        snare = makeSnare()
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

function playSound(buffer, time) {
    let source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    source.start(time)
}

function playPattern(pattern) {
    startAudio()
    let start = ctx.currentTime + 0.1
    for (let i = 0; i < 16; i++) {
        if (pattern.steps[i]) {
            playSound(snare, start + i * STEP)
        }
    }
}