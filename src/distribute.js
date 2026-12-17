// The same rule as distributionService.ts in the Agents & Task Management repo:
// equal blocks for everyone, then one leftover task each from the top.
export const distribute = (total, agentIds) => {
  const result = Object.fromEntries(agentIds.map((id) => [id, []]))
  const base = Math.floor(total / agentIds.length)
  let task = 1
  for (const id of agentIds) for (let j = 0; j < base; j++) result[id].push(task++)
  for (let i = 0; task <= total; i++) result[agentIds[i]].push(task++)
  return result
}
