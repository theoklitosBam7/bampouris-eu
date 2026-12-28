export type Observation = { name: string; crater?: string }

export function encode(value: Observation): string {
    return JSON.stringify({ target: value.name, crater: value.crater })
}

export function decode(text: string): Observation {
    const raw = JSON.parse(text)
    if (typeof raw?.target !== "string") throw new Error("Bad target")
    if (!["undefined", "string"].includes(typeof raw.crater)) {
        throw new Error("Bad crater")
    }
    return { name: raw.target, crater: raw.crater }
}

export function readBack(value: Observation): Observation {
    const text = encode(value)
    return decode(text)
}
