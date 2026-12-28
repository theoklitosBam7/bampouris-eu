export function findUser(names: string[], target: string): number | undefined {
    for (let i = 0; i < names.length; i++) {
        if (names[i] === target) return i
    }
    return undefined
}
