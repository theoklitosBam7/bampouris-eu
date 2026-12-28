type Msg = "Add" | "Reset" | "Undo"

export function update(state: { count: number }, msg: Msg) {
    switch (msg) {
        case "Add": state.count += 1; break
        case "Reset": state.count = 0; break
        default: msg satisfies never
    }
}
