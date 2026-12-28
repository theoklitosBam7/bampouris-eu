export type User = {
    name: string
    visits: number
}

export function visit(user: User) {
    user.visits += 1
}
