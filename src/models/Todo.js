import mongoose from "mongoose";

const todoSchema=mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User"}  ,
    userName:String,
    title:{type:String /*lowercase:true*/, required:true},
    completed :{type:Boolean,default:false},
    deleted : {type:Boolean,default:false}
},{optimisticConcurrency:true})

export const Todo =mongoose.model("Todo",todoSchema);


