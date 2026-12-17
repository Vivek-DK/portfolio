// The same sharing rules as the Agents & Task Management backend.
// Shares look like { Asha: [1, 2], Ravi: [3] }.

const byNumber = (a, b) => a - b

// A new upload: equal blocks for everyone, then one leftover each, starting with
// whoever has the fewest. Same as uploadController.ts and distributionService.ts.
export const addTasks = (shares, tasks) => {
  const agents = Object.keys(shares).sort((a, b) => shares[a].length - shares[b].length)
  const base = Math.floor(tasks.length / agents.length)
  const extra = base * agents.length
  const next = { ...shares }
  agents.forEach((agent, i) => {
    next[agent] = [...shares[agent], ...tasks.slice(i * base, (i + 1) * base), ...tasks.slice(extra + i, extra + i + 1)]
  })
  return next
}

// The team changed: a leaving agent's tasks go to whoever has the fewest, then tasks
// move from the busiest to the least busy until it is level. Same as rebalance.service.ts.
export const rebalance = (shares, agents) => {
  const next = Object.fromEntries(agents.map((a) => [a, [...(shares[a] ?? [])].sort(byNumber)]))
  const fewest = () => agents.reduce((best, a) => (next[a].length < next[best].length ? a : best))
  const most = () => agents.reduce((best, a) => (next[a].length > next[best].length ? a : best))

  const left = Object.keys(shares).filter((a) => !agents.includes(a))
  const orphans = left.flatMap((a) => shares[a]).sort(byNumber)
  for (const task of orphans) next[fewest()].push(task)

  while (next[most()].length - next[fewest()].length > 1) {
    const task = next[most()].pop()
    next[fewest()].push(task)
  }
  return next
}
