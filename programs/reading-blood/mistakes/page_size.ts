import { existsSync, readFileSync } from "node:fs"

function pageSize(): number {
    const text = existsSync("size.txt") ? readFileSync("size.txt", "utf8") : ""
    return Number(text.trim()) || 25
}
console.log(pageSize())
