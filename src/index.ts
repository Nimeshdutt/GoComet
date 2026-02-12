import "reflect-metadata";
import express from "express";
import bodyParser from "body-parser";
import leaderboardRouter from "./routes/leaderboard";
import { initClients } from "./utils/clients";

const app = express();
app.use(bodyParser.json());

// Initialize external clients (DB, Redis)
initClients();

app.use("/api/leaderboard", leaderboardRouter);

const port = process.env.PORT || 8000;
app.listen(port, () => {
  console.log(`Leaderboard API listening on http://localhost:${port}`);
});

export default app;
