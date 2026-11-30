import express from "express";
import { groupsRouter } from "./routes/groups.js";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import { authRouter, requireAuth } from "./auth.js";

const app = express();
app.use(express.json());
app.use(bodyParser.urlencoded({extended : true}));
app.use(cookieParser())

app.use("/api/groups", requireAuth, groupsRouter)

app.use("/api/auth", authRouter)

app.listen(3000, () => console.log("API on :3000"));