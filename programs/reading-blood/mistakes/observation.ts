function label(text: string): string {
    const seen = JSON.parse(text)
    return seen.nmae
}
console.log(label('{"name":"Moon"}'))
