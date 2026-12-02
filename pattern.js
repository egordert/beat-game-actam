class Pattern {
    constructor(text) {
        this.steps = []
        for (let c of text) {
            if (c == "x") this.steps.push(true)
            else this.steps.push(false)
        }
    }

    text() {
        let s = ""
        for (let hit of this.steps) {
            if (hit) s += "x"
            else s += "."
        }
        return s
    }

    toggle(i) {
        this.steps[i] = !this.steps[i]
    }
}