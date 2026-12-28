export function first(): Promise<number> {
    return Promise.race([
        answer(1),
        answer(2),
    ])
}

export async function answer(id: number): Promise<number> { return id }
