export type Month = number & { readonly brand: "Month" }

export function toMonth(n: number): Month {
    if (!Number.isInteger(n) || n < 1 || n > 12) throw new RangeError()
    return n as Month
}

export function quarter(m: Month): number {
    return Math.floor((m - 1) / 3) + 1
}
