import { total } from "./total.ts"

export function addGift(cart: number[]) {
    cart.push(0)
}

export function checkout(cart: number[]): number {
    return total(cart)
}

export function buy(): number {
    const cart = [4, 3]
    addGift(cart)
    return checkout(cart)
}
