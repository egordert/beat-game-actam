const DB_URL = "https://beat-game-actam-default-rtdb.europe-west1.firebasedatabase.app"

// writing consts on adress, for ex dbWrite("games/4821/state", loby)
function dbWrite(path, value) {
    return fetch(DB_URL + "/" + path + ".json", {
        method: "PUT",
        body: JSON.stringify(value)
    })
}

// read a value one time

function dbRead(path) {
    return fetch(DB_URL + "/" + path + ".json").then(answer => answer.json())
}

// call callback every time, when a value changes
function dbListen(path, callback) {
    let link = new EventSource(DB_URL + "/" + path + ".json")
    link.addEventListener("put", function () {
        dbRead(path).then(callback)
    })
    link.addEventListener("patch", function () {
        dbRead(path).then(callback)
    })
    return link
}

// change several values at once,the others stay as they are
function dbUpdate(path, values) {
    return fetch(DB_URL + "/" + path + ".json", {
        method: "PATCH",
        body: JSON.stringify(values)
    })
}

