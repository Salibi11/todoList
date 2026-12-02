import mongoose from "mongoose";

export const connection = async()=>{
    try {
         await mongoose.connect(process.env.DB_URL);
         console.log(`connected to DB successfully `);
    } catch (error) {
        console.error(error.message);
        process.exit(1);
    }
 
}