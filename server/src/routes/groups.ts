import { Router } from "express"
import { addExpense, calculateBalances, getGroup } from '../services/groups.js'
import { NotFoundError, createGroup, getGroups } from '../db/groupStore.js'

export const groupsRouter = Router()

groupsRouter.get("/", async (req, res) => {
  res.json(await getGroups())
})

groupsRouter.post("/", async (req, res) => {
  try {
    await createGroup(req.body)
    res.status(201).json(req.body)
  } catch (err: any) {
    // 23505 = unique violation; the constraint name tells us which rule was broken
    if (err.code === '23505' && err.constraint === 'groups_name_key')
      return res.status(409).json({ error: "A group with that name already exists" })
    if (err.code === '23505' && err.constraint === 'participants_group_id_name_key')
      return res.status(400).json({ error: "Each participant in a group needs a unique name" })
    throw err
  }
})

groupsRouter.get("/balances/:groupName", async (req, res) => {
  const group = await getGroup(req.params.groupName)
  if (!group) return res.status(404).json({ error: "Group not found" })

  const balances = calculateBalances(group)
  res.json([...balances].map(([name, balance]) => ({ name, balance })))
})

groupsRouter.get("/group/:groupName", async (req, res) => {
  const group = await getGroup(req.params.groupName)
  if (!group) return res.status(404).json({ error: "Group not found" })

  res.json(group)
})

groupsRouter.post("/handleExpense", async (req, res) => {
  try {
    await addExpense(req.body)
    res.status(201).json(req.body)
  } catch (err) {
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    throw err
  }
})