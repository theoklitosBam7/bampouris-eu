import { readFileSync } from "node:fs"

export type Fs = { readText(path: string): string }
export const disk: Fs = { readText: path => readFileSync(path, "utf8") }

export function pageSize(fs: Fs): number {
    let text = ""
    try { text = fs.readText("size.txt") } catch {}
    return /^\+?\d+$/.test(text.trim()) ? Number(text.trim()) : 25
}
