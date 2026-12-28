type Attempt = { run: number; day: string }

function latest(attempts: Attempt[]): string {
    attempts.sort((a, b) => b.day.localeCompare(a.day))
    return attempts[0].day
}

const log = [{ run: 7, day: "2026-12-21" }, { run: 8, day: "2026-12-22" }]
latest(log)
console.log(log[0].run)
