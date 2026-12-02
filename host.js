// MODEL
let code = null
let players = {}

// VIEW
function render() {
    document.getElementById("create").hidden = (code !== null)
    document.getElementById("lobby").hidden = (code === null)
    document.getElementById("code").textContent = code

    let ids = Object.keys(players)
    document.getElementById("count").textContent = "Players: " + ids.length

    let list = document.getElementById("players")
    list.innerHTML = ""
    for (let id of ids) {
        let item = document.createElement("li")
        item.textContent = players[id].name
        list.appendChild(item)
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

    render()
}

render()


