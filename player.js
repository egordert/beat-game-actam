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
let myPoints = 0          // my points in this round
let myScore = 0           // my total score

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
  let joined = (myId !== null)
  let inRound = (state === "playing" || state === "results")
  let playing = (state === "playing")
  let results = (state === "results")

  document.getElementById("join").hidden = joined
  document.getElementById("waiting").hidden = !joined || inRound
  document.getElementById("playing").hidden = !joined || !inRound

  document.getElementById("hello").textContent = "Hi " + myName + "! Welcome to the game " + code + "."
  document.getElementById("error").textContent = error

  // the title and the buttons depend on the state
  if (results) document.getElementById("roundTitle").textContent = "Round " + round + " results"
  else document.getElementById("roundTitle").textContent = "Round " + round

  document.getElementById("listen").hidden = !playing
  document.getElementById("playMine").hidden = !playing
  document.getElementById("listen").textContent = "Listen (" + listensLeft + ")"
  document.getElementById("listen").disabled = (listensLeft === 0)

  document.getElementById("submit").hidden = !playing || submitted
  document.getElementById("sent").hidden = !playing || !submitted

  // my points after the round
  document.getElementById("resultText").hidden = !results
  document.getElementById("legend").hidden = !results
  if (submitted) {
    document.getElementById("resultText").textContent = "+" + myPoints + " points this round. Total: " + myScore
  } else {
    document.getElementById("resultText").textContent = "You didn't send an answer this round. Total: " + myScore
  }

  // in the results every cell is correct, extra or missed
  for (let i = 0; i < 16; i++) {
    let cell = cells[i]
    cell.classList.remove("on", "extra", "missed", "correct")    // NEW: green border (also remove "correct")
    if (results) {
      if (mine.steps[i] && rhythm.steps[i]) {
        cell.classList.add("on")
        cell.classList.add("correct")                            // NEW: green border
      }
      else if (mine.steps[i]) cell.classList.add("extra")
      else if (rhythm.steps[i]) cell.classList.add("missed")
    } else if (mine.steps[i]) {
      cell.classList.add("on")
    }
  }
}

// called every time something changes in our game in the database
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

  // read my total score and my points in this round
  myScore = 0
  if (game.players && game.players[myId]) {
    myScore = game.players[myId].score
  }
  myPoints = 0
  if (game.points && game.points[round] && game.points[round][myId] !== undefined) {
    myPoints = game.points[round][myId]
  }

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
      dbWrite("games/" + code + "/players/" + myId, { name: myName, score: 0 })
      dbListen("games/" + code, gameChanged)
      error = ""
    }
    render()
  })
}

function clickCell(i) {
  if (submitted || state !== "playing") return      // no changes after Submit or in the results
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