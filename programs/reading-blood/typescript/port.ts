export class Malformed extends Error {}
export class Overflow extends Error {}

export function port(text: string): number {
    if (!/^\+?\d+$/.test(text)) throw new Malformed()
    const n = Number(text)
    if (n > 65535) throw new Overflow()
    return n
}
