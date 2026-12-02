import mongoose from "mongoose";


const userSchema = mongoose.Schema(
  {
    name:  { type: String, required: true,trim:true},
    gmail: { type: String, required: true, lowercasr:true,trim:true },
    password: { type: String, required: true },
    todoCounts: { type: Number, default: 0 },
    rT: { type: String, default:null },
  },
  { optimisticConcurrency: true },
);

export const User = mongoose.model("User", userSchema);


