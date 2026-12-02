let grid = document.getElementById("grid")

for (let i = 0; i < 16; i++) {
    let cell = document.createElement("div")
    cell.classList.add("cell")
    grid.appendChild(cell)
}