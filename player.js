// MODEL
let code = null
let myId = null
let myName = ""
let error = ""

//VIEw
function render() {
    let joined = (myId !== null)
    document.getElementById("join").hidden = joined
    document.getElementById("waiting").hidden = !joined
    document.getElementById("hello").textContent = "Hi " + myName + "! Welcome to the game " + code + "."
    document.getElementById("error").textContent = error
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
            error = ""
        }
        render()
    })

    
}

render()









