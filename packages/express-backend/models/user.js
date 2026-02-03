import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    job: { type: String, required: true },
  },
  { versionKey: false }
);

// Force collection name to match what you used earlier in shell: users_list
export default mongoose.model("User", userSchema, "users_list");

