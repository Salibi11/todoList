import mongoose from "mongoose";

const todoSchema=mongoose.Schema({
    title:{type:String , required:true},
    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
    userName:String,
    completed :{type:Boolean,default:false},
    deleted : {type:Boolean,default:false}
},{optimisticConcurrency:true})

export const Todo = mongoose.model("Todo",todoSchema);


