import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import {
  getUsers,
  findUsersByName,
  findUsersByJob,
  findUsersByNameAndJob,
  findUserById,
  addUser,
  deleteUserById,
} from "./services/user-service.js";

dotenv.config();

const { MONGO_CONNECTION_STRING } = process.env;

if (!MONGO_CONNECTION_STRING) {
  console.error("Missing MONGO_CONNECTION_STRING in .env");
}

mongoose.set("debug", true);
mongoose
  .connect(MONGO_CONNECTION_STRING + "users")
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.log(error));

const app = express();
const port = 8000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/users", (req, res) => {
  const { name, job } = req.query;

  let promise;

  if (name && job) {
    promise = findUsersByNameAndJob(name, job);
  } else if (name) {
    promise = findUsersByName(name);
  } else if (job) {
    promise = findUsersByJob(job);
  } else {
    promise = getUsers();
  }

  promise
    .then((users) => res.send({ users_list: users }))
    .catch((err) => res.status(500).send(err.message));
});

app.get("/users/:id", (req, res) => {
  findUserById(req.params.id)
    .then((user) => {
      if (!user) return res.status(404).send("Resource not found.");
      res.send(user);
    })
    .catch(() => res.status(400).send("Invalid id."));
});

app.post("/users", (req, res) => {
  addUser(req.body)
    .then((newUser) => res.status(201).send(newUser))
    .catch((err) => res.status(400).send(err.message));
});

app.delete("/users/:id", (req, res) => {
  deleteUserById(req.params.id)
    .then((deleted) => {
      if (!deleted) return res.status(404).send("Resource not found.");
      res.status(204).send();
    })
    .catch(() => res.status(400).send("Invalid id."));
});

app.listen(port, () => {
  console.log(`Backend listening at http://localhost:${port}`);
});

