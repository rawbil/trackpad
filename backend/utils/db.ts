import mongoose from "mongoose";
import dotenv from "dotenv";
require("dotenv").config();

const mongodb_uri = process.env.MONGODB_URI as string;

export default async function MongoConnect() {
  await mongoose
    .connect(mongodb_uri)
    .then((data) => {
      console.log(`Database connected: ${data.connection.host}`);
    })
    .catch((error: any) => {
      console.log(error.message);
      // retry after 5ms
      setTimeout(MongoConnect, 5000);
    });
}
