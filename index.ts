import { createServer } from "http";
import { Server } from "socket.io";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { SocketHandler } from "./src/socket/socketHandler";

dotenv.config();
const app = express();
app.use(cors());
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: process.env.FRONTEND_URL, methods: ["GET", "POST"] } });
const handler = new SocketHandler();
io.on("connection", socket => handler.attach(socket));
app.get("/", (_req, res) => res.send("Hello I'm Tigly backend"));
const port = process.env.PORT;
if (!port) throw new Error("PORT is not set in the environment variables");
httpServer.listen(port, () => console.log("Server listening on port", port));
