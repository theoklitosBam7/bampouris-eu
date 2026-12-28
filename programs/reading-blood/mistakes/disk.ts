import { openSync } from "node:fs"

export function checkDisk(path: string) {
    const file = openSync(path, "r")
}
