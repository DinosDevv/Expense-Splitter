import { Expense, Group, Participator } from '@expense-splitter/shared/types.js'
import { insertExpense } from '../db/groupStore.js'

export function calculateBalances(group: Group) : Map<string, number> {
  const balances = new Map(group.participators.map(p => [p.name, 0]))
  const n = group.participators.length

  for(const e of group.expenses) {
    const share = Math.floor(e.amount / n) 
    let remainder = e.amount - share * n
    for(const p of group.participators) {
      const extra = remainder-- > 0 ? 1 : 0
      balances.set(p.name, balances.get(p.name)! + share + extra)
    }
    balances.set(e.paidBy, balances.get(e.paidBy)! - e.amount)
  }
  return balances
}
export async function addExpense(expense: Expense, userId: number) {
  await insertExpense(expense, userId)
}