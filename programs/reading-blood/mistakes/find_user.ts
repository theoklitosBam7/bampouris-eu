function findUser(names: string[], target: string): number | undefined {
    for (let i = 0; i < names.length; i++) {
        if (names[i] === target) return i
    }
    return undefined
}

export function isMember(names: string[]): boolean {
    if (findUser(names, "Ada")) { return true } else { return false }
}
console.log(isMember(["Ada"]))
