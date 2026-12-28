async function collect(): Promise<number> {
    const found: number[] = []
    await Promise.all([1, 2].map(async n => { found.push(n) }))
    return found.length
}
console.log(await collect())
