import { Expense, Group, Participator } from '@expense-splitter/shared/types.js'
import { replaceGroup, createGroup, getGroups, insertExpense } from '../db/groupStore.js'

export async function getGroup(groupName : string) {
  const groups = await getGroups()

  for(const group of groups) {
    if(group.name == groupName) return group
  }
}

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
export async function addExpense(expense : Expense) {
  await insertExpense(expense)
}