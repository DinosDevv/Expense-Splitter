import { Router, Request, Response, NextFunction } from "express"
import crypto from "node:crypto"
import argon2 from "argon2"
import { pool } from "./db/pool.js"

// What is declare? What is a namespace?? 
// What is NextFunction from express?

declare global {
  namespace Express {
    interface Request { userId?: number }
  }
}

const SESSION_DAYS = 30

// What does that whole line do?

const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex")

async function createSession(res: Response, userId: number) {
  const token = crypto.randomBytes(32).toString("base64url") // The ticket
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)

  await pool.query(
    "INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)"
    
  , [sha256(token), userId, expires
  ])

  // What the fuck is httpOnly, and lax on the sameSite

  res.cookie("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires
  })
}
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.session
  if(!token) return res.status(401).json({ error: "Not logged in" })
  
  const { rows } = await pool.query(
    "SELECT user_id FROM sessions WHERE id = $1 AND expires_at > now()",
    [sha256(token)]
  )
  if(!rows[0]) return res.status(401).json({ error: "Session expired" })

  req.userId = rows[0].user_id

  next() 
}

export const authRouter = Router()

authRouter.post("/register", async (req, res) => {
  const { email, password } = req.body
  if(!email || !password || password.length < 8) {
    return res.status(400).json({ error: "Email and password (8+ characters) required!" })
  } 
  try {
    const { rows } = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
      [email.toLowerCase(), await argon2.hash(password)]
    )
    await createSession(res, rows[0].id)
    res.status(201).json(rows[0])
  } catch (e: any) {
    if(e.code === "23505") return res.status(409).json({ error: "Email already registered" })
    throw e
  }
})

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body
  const { rows } = await pool.query(
    "SELECT id, email, password_hash FROM users WHERE email = $1",
    [email?.toLowerCase()]
  )
  const user = rows[0]
  if(!user || !(await argon2.verify(user.password_hash, password))) {
    return res.status(401).json({ error: "Password/Email incorrect" })
  }
  await createSession(res, user.id)
  res.json({ id: user.id, email: user.email })
})

authRouter.get("/me", requireAuth, async (req, res) => {
  const { rows } = await pool.query(
    "SELECT id, email FROM users WHERE id = $1", [req.userId]
  )
  res.json(rows[0])
})

authRouter.post("/logout", requireAuth, async(req, res) => {
  await pool.query("DELETE FROM sessions WHERE id = $1", [sha256(req.cookies.session)])
  res.clearCookie("session").status(204).end()
})