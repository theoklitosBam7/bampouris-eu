function port(text: string): number {
    const n = Number(text)
    if (n > 65535) throw new Error("Overflow")
    return n
}

function readPort(text: string): number {
    return port(text)
}
console.log(readPort("70000"))
