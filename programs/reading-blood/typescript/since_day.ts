function after(text: string, prefix: string): string | undefined {
    if (!text.startsWith(prefix)) return undefined
    return text.slice(prefix.length)
}

export function sinceDay(word: string): string | undefined {
    const day = after(word, "since=")
    if (day === undefined) return undefined
    const date = new Date(day + "T00:00:00Z")
    if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) {
        throw new Error("Malformed")
    }
    return day
}
