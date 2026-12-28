import { countRuns } from "./count_runs.ts"
import { sinceDay } from "./since_day.ts"

export function report(word: string): string {
    let day: string | undefined
    try { day = sinceDay(word) } catch {
        return "Invalid date\n"
    }
    if (day === undefined) return "Use since=YYYY-MM-DD\n"
    const attempts = [
        { run: 7n, day: "2026-12-21" },
        { run: 8n, day: "2026-12-22" },
        { run: 8n, day: "2026-12-22" },
        { run: 9n, day: "2026-12-23" },
    ]
    return `Runs: ${countRuns(attempts, day)}\n`
}

function main() {
    const word = process.argv[2] ?? ""
    process.stdout.write(report(word))
}
main()
