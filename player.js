// MODEL
let code = null
let myId = null
let myName = ""
let error = ""

let state = "lobby"
let round = 0
let rhythm = null
let mine = new Pattern("................")
let listensLeft = 2
let submitted = false
let roundStart = 0

//VIEw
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
    let joined = (myId !== null)
    document.getElementById("join").hidden = joined
    document.getElementById("waiting").hidden = !joined || state === "playing"
    document.getElementById("playing").hidden = !joined || state !== "playing"

    document.getElementById("hello").textContent = "Hi " + myName + "! Welcome to the game " + code + "."
    document.getElementById("error").textContent = error

    document.getElementById("roundTitle").textContent = "Round " + round
    document.getElementById("listen").textContent = "Listen (" + listensLeft + ")"
    document.getElementById("listen").disabled = (listensLeft === 0)

    document.getElementById("submit").hidden = submitted
    document.getElementById("sent").hidden = !submitted

    for (let i = 0; i < 16; i++) {
        cells[i].classList.toggle("on", mine.steps[i])
    }
}

// called every time smth changes in our game in the database
function gameChanged(game) {
    if (game === null) return
    if (game.round && game.round !== round) {
        round = game.round
        rhythm = new Pattern(game.rhythm)
        mine = new Pattern("................")
        listensLeft = 2
        submitted = false
        roundStart = Date.now()
    }
    state = game.state
    render()
}



// CONTROLLER
document.getElementById("joinButton").onclick = function () {
    let typedCode = document.getElementById("codeInput").value.trim()
    let typedName = document.getElementById("nameInput").value.trim()

    if (typedCode === "" || typedName === "") {
        error = "Please write the game code and your name:3"
        render()
        return
    }

    dbRead("games/" + typedCode + "/state").then(function (state) {
        if (state === null) {
            error = "Game " + typedCode + " not found."
        } else if (state !== "lobby") {
            error = "This game has already started :("
        } else {
            code = typedCode
            myName = typedName
            myId = "p" + Math.floor(Math.random() * 1000000)
            dbWrite("games/" + code + "/players/" + myId, {name: myName, score: 0})
            dbListen("games/" + code, gameChanged)
            error = ""
        }
        render()
    })
}

function clickCell(i) {
    if (submitted) return
    mine.toggle(i)
    if (mine.steps[i]) {
        startAudio()
        playSound(snare, ctx.currentTime)
    }
    render()
}

document.getElementById("listen").onclick = function () {
    if (listensLeft === 0) return
    listensLeft = listensLeft - 1
    playPattern(rhythm)
    render()
}

document.getElementById("playMine").onclick = function () {
    playPattern(mine)
}

document.getElementById("submit").onclick = function () {
    if (submitted) return
    submitted = true
    let seconds = (Date.now() - roundStart) / 1000
    let answer = {
        pattern: mine.text(),
        time: Math.round(seconds * 10) / 10,
        listens: 2 - listensLeft
    }
    dbWrite("games/" + code + "/answers/" + round + "/" + myId, answer)
    render()
}

render()









