// MODEL
let pattern = new Pattern("................")

// VIEW
let grid = document.getElementById("grid")
let cells = []

for (let i = 0; i < 16; i++) {
    let cell = document.createElement("div")
    cell.classList.add("cell")
    cell.onclick = function () {
        clickCell(i)
    }
    grid.appendChild(cell)
    cells.push(cell)
}

function render() {
    for (let i = 0; i < 16; i++) {
        cells[i].classList.toggle("on", pattern.steps[i])
    }
    document.getElementById("text").textContent = pattern.text()
}

// CONTROLLER
function clickCell(i) {
    pattern.toggle(i)
    if (pattern.steps[i]) {
        startAudio()
        playSound(snare, ctx.currentTime)
    }
    render()
}

document.getElementById("play").onclick = function () {
    playPattern(pattern)
}

render()