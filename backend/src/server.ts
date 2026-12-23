import express from "express";
import cors from "cors";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*"}));
app.use(express.json({limit:"100kb"}));

type Round = { moves:string[]; computerMove:string; nonce:string; commitment:string; created:number };
const rounds = new Map<string, Round>();
const defaultMoves = ["Rock","Scissors","Paper"];

function validMoves(moves: unknown): moves is string[] {
  return Array.isArray(moves) && moves.length >= 3 && moves.length % 2 === 1 &&
    moves.length <= 21 && moves.every((m) => typeof m === "string" && m.trim().length > 0 && m.length <= 32) &&
    new Set(moves.map(m => m.trim().toLowerCase())).size === moves.length;
}
function commit(move:string, nonce:string) {
  return createHmac("sha256", nonce).update(move, "utf8").digest("hex");
}
function result(player:string, computer:string, moves:string[]) {
  if (player === computer) return "draw";
  const n=moves.length, half=(n-1)/2;
  const p=moves.indexOf(player), c=moves.indexOf(computer);
  const distance=(c-p+n)%n;
  return distance >= 1 && distance <= half ? "win" : "lose";
}
app.get("/api/health", (_req,res)=>res.json({ok:true}));
app.post("/api/commit", (req,res) => {
  const moves=req.body.moves ?? defaultMoves;
  if (!validMoves(moves)) return res.status(400).json({error:"Moves must be unique, non-empty titles; odd count 3–21."});
  const computerMove=moves[randomInt(moves.length)];
  const nonce=randomBytes(32).toString("hex");
  const commitment=commit(computerMove,nonce);
  const id=randomBytes(24).toString("hex");
  rounds.set(id,{moves:[...moves],computerMove,nonce,commitment,created:Date.now()});
  // Expire old in-memory rounds to avoid unbounded growth.
  for (const [key,round] of rounds) if (Date.now()-round.created>10*60*1000) rounds.delete(key);
  res.json({roundId:id,commitment,algorithm:"HMAC-SHA256",message:"Computer move is committed. Choose your move."});
});
app.post("/api/play", (req,res) => {
  const {roundId,playerMove}=req.body;
  const round=rounds.get(roundId);
  if (!round) return res.status(400).json({error:"Round expired or invalid. Start a new round."});
  if (!round.moves.includes(playerMove)) return res.status(400).json({error:"Invalid player move."});
  rounds.delete(roundId);
  const outcome=result(playerMove,round.computerMove,round.moves);
  res.json({playerMove,computerMove:round.computerMove,outcome,nonce:round.nonce,commitment:round.commitment,moves:round.moves});
});
app.listen(Number(process.env.PORT)||4000,()=>console.log("Game API running on port 4000"));