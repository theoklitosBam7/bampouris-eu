export type Attempt = {
    run: bigint
    day: string
}

export function countRuns(attempts: Attempt[], day: string): number {
    const runs = new Set<bigint>()
    const recent = attempts.filter(one => one.day >= day)
    for (const one of recent) {
        runs.add(one.run)
    }
    return runs.size
}
