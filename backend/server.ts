import { app } from "./app";
import MongoConnect from "./utils/db";

const PORT = process.env.PORT;
require("dotenv").config();

app.listen(PORT, async () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
  await MongoConnect();
});
