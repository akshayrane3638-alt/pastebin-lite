import express from "express";
import { fileURLToPath } from "url";
import { dirname } from "path";
import health from "./routes/health.js";
import pastes from "./routes/pastes.js";
import view from "./routes/view.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(express.json());
app.use(express.static(`${__dirname}/../public`));

app.use("/api", health);
app.use("/api/pastes", pastes);
app.use("/p", view);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on ${PORT}`));
