function checkout(cart: number[]): number { return cart.splice(0).length }

function buy(): number {
    const cart = [4, 3]
    const paid = checkout(cart)
    return paid + cart.length
}
console.log(buy())
