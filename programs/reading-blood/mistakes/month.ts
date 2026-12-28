type Month = number

function quarter(m: Month): number { return Math.floor((m - 1) / 3) + 1 }

console.log(quarter(13))
