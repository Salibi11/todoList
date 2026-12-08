import { Todo } from "../models/Todo.js";

import { User } from "../models/User.js";

import { cleaner } from "../utils/cleaner.js";

import mongoose from "mongoose";

export const decreaseTodoCounter = async (userId) => {
  await User.findByIdAndUpdate(userId, { $inc: { todoCounts: -1 } });
};

export const increaseTodoCounter = async (userId) => {
  return await User.findByIdAndUpdate(
    userId,
    { $inc: { todoCounts: 1 } },
    { returnDocument: "after" },
  );
};
//////////////////////////////////////////
export async function addTodo(req, res) {
  try {
    if (!req.user?.id)
      return res
        .status(401)
        .json({ Unauthorized: `Unauthorized User , SignUp OR SignIn` });
    let { title } = req.body;

    if (!title) return res.status(400).json({message:`Please , Enter Title of Todo.`});

    const cleanTitle = cleaner(title);

    if (typeof cleanTitle === 'object') return res.status(400).json({ message: cleanTitle.error });

    const newTodo = await Todo.create({
      userId: req.user.id,
      userName: req.user.name,
      title : cleanTitle,
    });

    let user = null;
    try {
      user = await increaseTodoCounter(req.user.id);
    } catch (increaseError) {
      console.error(increaseError.message);
    }

    return res
      .status(201)
      .json({
        message: `Todo '${newTodo.title}' is added successfully , ${user.name}`,
      });
  } catch (error) {
    console.error("addTodo", error.message);
    return res.status(500).json({ Error: `Internal Server Error` });
  }
}
/////////////////////////////////////////

export async function getTodo(req, res) {
  try {
    const page = req.query.page || 1;

    const limit = req.query.limit || 5;

    const search = req.query.search || "";

    //clean search word from special letters
    const cleanSearch = cleaner(search);

    if (typeof cleanSearch === 'object') return res.status(400).json({ message: cleanSearch.error });

    const query = {
      userId: req.user.id,
      deleted: false,
      title: { $regex: cleanSearch, $options: "i" },
    };

    const skip = (page - 1) * limit;
    const totaTodos = await Todo.countDocuments(query);
    const totalPages = Math.ceil(totaTodos / limit);

    const todos = await Todo.find(query).skip(skip).limit(limit); //.populate('userId','rT')

    res.status(200).json({
      todos: todos,
      totaTodos: totaTodos,
      totalPages: totalPages,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ Error: `Internal Server Error` });
  }
}

export async function getAllTodos(req,res) {
  try{
    if (!req.user?.id)
      return res
        .status(401)
        .json({ Unauthorized: `Unauthorized User , SignUp OR SignIn` });

    const todos = await Todo.find({userId:req.user.id,deleted:false});

    const trashedTodos = await Todo.find({userId:req.user.id,deleted:true});

    
    return res.status(200).json({activeTodos:todos , trashedTodos : trashedTodos});
  }
  catch(error){
    console.error(error.message);
    return res.status(500).json({Error:`Internal Server Error`});
  }
}

//////////////////////////////////////////

export async function completeTodo(req, res) {
  try {
    const { todoId } = req.params;

    if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
      return res.status(400).json({ message: "Invalid Todo ID" });
    }

    const wantedTodo = await Todo.findOneAndUpdate(
      { _id: todoId, userId: req.user.id, deleted: false },
      { completed: true },
      { returnDocument: 'after' }
    );

    if (wantedTodo && wantedTodo.completed == true) return res.status(400).json({ message: `Todo '${wantedTodo.title}' had completed already , ${req.user.name}` });
    
    if(!wantedTodo) return res.status(404).json({message : `Todo not found`})

    return res.status(200).json({
      message: `The Todo "${wantedTodo.title}" has been completed successfully`,
      todo: wantedTodo
    });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}


////////////////////////////////////////////////////////////////////////////
export async function deleteTodo(req, res) {
  try {
    const { todoId } = req.params;

    
    if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
      return res.status(400).json({ message: "Invalid Todo ID" });
    }

    
    if (req.method === "DELETE") {
      const deletedTodo = await Todo.findOneAndDelete({
        _id: todoId,
        userId: req.user.id,
      });

      if (!deletedTodo) {
        return res.status(404).json({ message: "Todo not found" });
      }

      await decreaseTodoCounter(req.user.id);

      return res.status(200).json({
        message: `The Todo "${deletedTodo.title}" has been deleted permanently, ${req.user.name}.`,
      });
    }

    
    if (req.method === "PATCH") {
      const trashedTodo = await Todo.findOneAndUpdate(
        { _id: todoId, userId: req.user.id, deleted: false },
        { deleted: true },
        { returnDocument: 'after' }
      );

      if (!trashedTodo) {
        return res.status(404).json({ message: "Todo not found or already in trash" });
      }

      return res.status(200).json({
        message: `The Todo '${trashedTodo.title}' has been moved to trash, ${req.user.name}.`,
      });
    }

    return res.status(405).json({ message: "Method not allowed" });

  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ Error: "Internal Server Error" });
  }
}

export async function restoreTodo(req,res) {
  try{
    if (!req.user?.id)
      return res
        .status(401)
        .json({ Unauthorized: `Unauthorized User , SignUp OR SignIn` });

    const {todoId} = req.params ;

     if (!todoId || !mongoose.Types.ObjectId.isValid(todoId)) {
      return res.status(400).json({ message: "Invalid Todo ID" });
    }


    let restoredTodo = await Todo.findOne({_id:todoId,userId:req.user.id});
    
    if(!restoredTodo) return res.status(404).json({message:`Todo not found`});

    if(restoredTodo.deleted == false) return res.status(409)
      .json({message:`The Todo '${restoredTodo.title}' no longer in trash and already restored`});

    

    restoredTodo.deleted = false ;
    await restoredTodo.save();

    return res.status(200).json({message:`Restoring has done , ${req.user.name}`,restoredTodo});
  }
  catch(error){
    console.error(error.message);
    return res.status(500).json({Error:`Internal Server Error`});
  }
}