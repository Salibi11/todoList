import mongoose from "mongoose";


const userSchema = mongoose.Schema(
  {
    name:  { type: String, required: true},
    gmail: { type: String, required: true},
    password: { type: String, required: true },
    todoCounts: { type: Number, default: 0 },
    rToken: { type: String, default:null },
  },
  { optimisticConcurrency: true },
);

export const User = mongoose.model("User", userSchema);


