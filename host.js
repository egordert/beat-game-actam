const TOTAL_ROUNDS = 5     // NEW: how many rounds in a game

// MODEL
let code = null
let state = "lobby"        // "lobby", "playing", "results" or "end"
let players = {}
let round = 0
let rhythm = null
let answers = {}
let roundPoints = {}

// VIEW
function render() {
  document.getElementById("create").hidden = (code !== null)
  document.getElementById("lobby").hidden = (code === null)
  document.getElementById("code").textContent = code

  let current = answers[round] || {}

  let ids = Object.keys(players)
  ids.sort(function (a, b) {
    return players[b].score - players[a].score
  })
  document.getElementById("count").textContent = "Players: " + ids.length

  let list = document.getElementById("players")
  list.innerHTML = ""
  for (let id of ids) {
    let item = document.createElement("li")
    let text = players[id].name
    if (state === "playing" && current[id]) text += " ✓"
    if (state === "results") text += " - " + players[id].score + " (+" + roundPoints[id] + ")"
    if (state === "end") text += " - " + players[id].score          // NEW
    item.textContent = text
    list.appendChild(item)
  }

  let info = document.getElementById("roundInfo")
  if (state === "playing") {
    info.textContent = "Round " + round + " of " + TOTAL_ROUNDS + " - answers: " + Object.keys(current).length + " of " + ids.length
  } else if (state === "results") {
    info.textContent = "Round " + round + " of " + TOTAL_ROUNDS + " - the rhythm was: " + rhythm
  } else if (state === "end" && ids.length > 0) {                 // NEW
    let winner = players[ids[0]]
    info.textContent = "Game over! The winner is " + winner.name + " with " + winner.score + " points"
  } else {
    info.textContent = ""
  }

  // NEW: which buttons we can press now
  let lastRound = (round === TOTAL_ROUNDS)
  document.getElementById("start").hidden = (state === "playing" || state === "end" || (state === "results" && lastRound))
  document.getElementById("results").hidden = (state !== "playing")
  document.getElementById("finish").hidden = !(state === "results" && lastRound)
  if (round === 0) document.getElementById("start").textContent = "Start Round"
  else document.getElementById("start").textContent = "Next round"
}

// CONTROLLER
document.getElementById("create").onclick = function () {
  code = String(Math.floor(1000 + Math.random() * 9000))
  dbWrite("games/" + code, { state: "lobby", totalRounds: TOTAL_ROUNDS })    // NEW

  dbListen("games/" + code + "/players", function (value) {
    if (value === null) players = {}
    else players = value
    render()
  })

  dbListen("games/" + code + "/answers", function (value) {
    if (value === null) answers = {}
    else answers = value
    render()
  })

  render()
}

document.getElementById("start").onclick = function () {
  round = round + 1
  rhythm = Pattern.random(5).text()
  state = "playing"
  dbUpdate("games/" + code, { state: "playing", round: round, rhythm: rhythm })
  render()
}

document.getElementById("results").onclick = function () {
  let original = new Pattern(rhythm)
  let current = answers[round] || {}
  let update = { state: "results" }
  roundPoints = {}

  for (let id of Object.keys(players)) {
    let points = 0
    if (current[id]) {
      points = score(original, new Pattern(current[id].pattern))
    }
    roundPoints[id] = points
    update["players/" + id + "/score"] = players[id].score + points
    update["points/" + round + "/" + id] = points
  }

  dbUpdate("games/" + code, update)
  state = "results"
  render()
}

// NEW: the end of the game
document.getElementById("finish").onclick = function () {
  state = "end"
  dbUpdate("games/" + code, { state: "end" })
  render()
}

render()