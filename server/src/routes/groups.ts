import { Router } from "express"
import { addExpense, calculateBalances } from '../services/groups.js'
import { NotFoundError, createGroup, getGroups, getGroup } from '../db/groupStore.js'

export const groupsRouter = Router()
// requireAuth is applied in index.ts: app.use("/api/groups", requireAuth, groupsRouter)

groupsRouter.get("/", async (req, res) => {
  res.json(await getGroups(req.userId!))
})

groupsRouter.post("/", async (req, res) => {
  try {
    await createGroup(req.body, req.userId!)
    res.status(201).json(req.body)
  } catch (err: any) {
    if (err.code === '23505' && err.constraint === 'groups_owner_name_key')
      return res.status(409).json({ error: "You already have a group with that name" })
    if (err.code === '23505' && err.constraint === 'participants_group_id_name_key')
      return res.status(400).json({ error: "Each participant in a group needs a unique name" })
    throw err
  }
})

groupsRouter.get("/balances/:groupName", async (req, res) => {
  const group = await getGroup(req.params.groupName, req.userId!)
  if (!group) return res.status(404).json({ error: "Group not found" })

  const balances = calculateBalances(group)
  res.json([...balances].map(([name, balance]) => ({ name, balance })))
})

groupsRouter.get("/group/:groupName", async (req, res) => {
  const group = await getGroup(req.params.groupName, req.userId!)
  if (!group) return res.status(404).json({ error: "Group not found" })

  res.json(group)
})

groupsRouter.post("/handleExpense", async (req, res) => {
  try {
    await addExpense(req.body, req.userId!)
    res.status(201).json(req.body)
  } catch (err) {
    if (err instanceof NotFoundError) return res.status(404).json({ error: err.message })
    throw err
  }
})