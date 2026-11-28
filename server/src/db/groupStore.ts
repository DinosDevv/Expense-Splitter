import { Group, Expense } from '@expense-splitter/shared/types.js'
import type { PoolClient } from 'pg'
import { pool } from './pool.js'

// Runs several queries as one unit: either all of them succeed, or none are saved.
async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export class NotFoundError extends Error {}

// Replaces readFile(): loads the flat tables and rebuilds the nested shape
export async function getGroups(): Promise<Group[]> {
  const groups = await pool.query('SELECT id, name FROM groups ORDER BY created_at')
  const participants = await pool.query('SELECT group_id, name FROM participants ORDER BY id')
  const expenses = await pool.query(`
    SELECT e.group_id, p.name AS paid_by, e.description, e.amount
    FROM expenses e
    JOIN participants p ON p.id = e.paid_by
    ORDER BY e.id
  `)

  return groups.rows.map((g) => ({
    name: g.name,
    participators: participants.rows
      .filter((p) => p.group_id === g.id)
      .map((p) => ({ name: p.name })),
    expenses: expenses.rows
      .filter((e) => e.group_id === g.id)
      .map((e) => ({
        groupName: g.name,
        paidBy: e.paid_by,
        description: e.description,
        amount: e.amount,
      })),
  }))
}

// Shared by create and replace: inserts people, then expenses using their new ids
async function insertParticipantsAndExpenses(client: PoolClient, groupId: number, group: Group) {
  const idByName = new Map<string, number>()

  for (const p of group.participators) {
    const { rows } = await client.query(
      'INSERT INTO participants (group_id, name) VALUES ($1, $2) RETURNING id',
      [groupId, p.name]
    )
    idByName.set(p.name, rows[0].id)
  }

  for (const e of group.expenses) {
    const paidBy = idByName.get(e.paidBy)
    if (paidBy === undefined) throw new Error(`Unknown participant: ${e.paidBy}`)
    await client.query(
      'INSERT INTO expenses (group_id, paid_by, description, amount) VALUES ($1, $2, $3, $4)',
      [groupId, paidBy, e.description, e.amount]
    )
  }
}

// Replaces writeFile()
export async function createGroup(group: Group): Promise<void> {
  await withTransaction(async (client) => {
    const { rows } = await client.query(
      'INSERT INTO groups (name) VALUES ($1) RETURNING id',
      [group.name]
    )
    await insertParticipantsAndExpenses(client, rows[0].id, group)
  })
}

// Replaces replaceItem(): wipes the group's people and expenses, then re-inserts them
export async function replaceGroup(group: Group): Promise<void> {
  await withTransaction(async (client) => {
    const { rows } = await client.query('SELECT id FROM groups WHERE name = $1', [group.name])
    if (rows.length === 0) throw new NotFoundError(`Group not found: ${group.name}`)
    const groupId = rows[0].id

    // ON DELETE CASCADE removes their expenses too
    await client.query('DELETE FROM participants WHERE group_id = $1', [groupId])
    await insertParticipantsAndExpenses(client, groupId, group)
  })
}

export async function insertExpense(expense: Expense): Promise<void> {
  const { rowCount } = await pool.query(
    `INSERT INTO expenses (group_id, paid_by, description, amount)
     SELECT g.id, p.id, $3, $4
     FROM groups g
     JOIN participants p ON p.group_id = g.id AND p.name = $2
     WHERE g.name = $1`,
    [expense.groupName, expense.paidBy, expense.description, expense.amount]
  )
  if (rowCount === 0) throw new NotFoundError('Group or participant not found')
}