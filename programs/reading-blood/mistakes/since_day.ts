function after(text: string, prefix: string): string | undefined {
    if (!text.startsWith(prefix)) return undefined
    return text.slice(prefix.length)
}
const parseDate = (day: string) => new Date(day)

export function sinceDay(word: string): Date {
    const day = after(word, "since=")
    return parseDate(day)
}
