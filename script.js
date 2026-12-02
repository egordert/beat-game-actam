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
    savePattern()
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

// Data Base

const DB_URL = "https://beat-game-actam-default-rtdb.europe-west1.firebasedatabase.app"

function savePattern() {
    fetch(DB_URL + "/test/pattern.json", {
        method: "PUT",
        body: JSON.stringify(pattern.text())
    })
}

function loadPattern() {
    fetch(DB_URL + "/test/pattern.json")
    .then(answer => answer.json())
    .then(text => {
        if (text !== null) {
            pattern = new Pattern(text)
            render()
        }
    })
}

loadPattern()

let link = new EventSource(DB_URL + "/test/pattern.json")
link.addEventListener("put", loadPattern)


