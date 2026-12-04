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

    // random rhythm with a number of hits
    static random(hits) {
        let p = new Pattern("................")
        p.steps[0] = true
        let count = 1
        while (count < hits) {
            let i = Math.floor(Math.random() * 16)
            if (!p.steps[i]) {
                p.steps[i] = true
                count++
            }
        }
        return p
    }
}

function score(original, answer) {
        let total = 0
        let correct = 0
        let extra = 0
        for (let i = 0; i < 16; i++) {
            if (original.steps[i]) total++
            if (original.steps[i] && answer.steps[i]) correct++
            if (!original.steps[i] && answer.steps[i]) extra++
        }
        let accuracy = (correct - extra) / total
        if (accuracy < 0) accuracy = 0
        return Math.round(1000 * accuracy)
    }