import { closeSync, openSync } from "node:fs"

export function checkDisk(path: string) {
    const file = openSync(path, "r")
    try {
        // Use the file here.
    } finally {
        closeSync(file)
    }
}
