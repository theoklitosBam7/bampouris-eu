import * as fc from "fast-check"
import test from "node:test"

export function pageCount(rows: number): number {
    const full = Math.floor(rows / 25)
    return rows % 25 === 0 ? full : full + 1
}

test("all rows fit", () => {
    fc.assert(fc.property(fc.nat(999), rows => {
        return pageCount(rows) * 25 >= rows
    }))
})
