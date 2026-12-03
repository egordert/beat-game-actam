// MODEL
let code = null
let players = {}
let round = 0
let rhythm = null
let answers = {}

// VIEW
function render() {
    document.getElementById("create").hidden = (code !== null)
    document.getElementById("lobby").hidden = (code === null)
    document.getElementById("code").textContent = code

    let current = answers[round] || {}

    let ids = Object.keys(players)
    document.getElementById("count").textContent = "Players: " + ids.length

    let list = document.getElementById("players")
    list.innerHTML = ""
    for (let id of ids) {
        let item = document.createElement("li")
        item.textContent = players[id].name
        if (current[id]) item.textContent += " ✓"
        list.appendChild(item)
    }

    if (round === 0) {
        document.getElementById("roundInfo").textContent = ""
    } else {
        let n = Object.keys(current).length
        document.getElementById("roundInfo").textContent = "Round " + round + ": " + rhythm + " - answers: " + n + " of " + ids.length
    }
}


// CONTROLLER
document.getElementById("create").onclick = function () {
    code = String(Math.floor(1000 + Math.random() * 9000))
    dbWrite("games/" + code + "/state", "lobby")

    dbListen("games/" + code + "/players", function (value) {
        if (value === null) players = {}
        else players = value
        render ()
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
    dbUpdate("games/" + code, { state:"playing", round: round, rhythm: rhythm})
    render()
}

render()


