type User = { name: string; visits: number }
type Pet = { name: string; visits: number }

function visit(user: User) { user.visits += 1 }

const rex: Pet = { name: "Rex", visits: 0 }
visit(rex)
console.log(rex.visits)
