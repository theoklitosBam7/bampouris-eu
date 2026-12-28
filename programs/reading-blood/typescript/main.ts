import assert from "node:assert/strict"
import test from "node:test"

export function greet(): string {
    return "hello from hello\n"
}

function main() {
    process.stdout.write(greet())
}
main()

test("greets", () => {
    assert.equal(greet(), "hello from hello\n")
})
