import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cleaner, cleanGmail } from "../utils/cleaner.js";

export async function createUser(req, res) {
  try {
    let { name, gmail, password } = req.body;

    if (!name || !gmail || !password) 
      return res.status(400).json({ message: "All fields are required to sign up" });
    

    gmail = cleanGmail(gmail);

    if(typeof gmail === 'object') return res.status(400).json({message:gmail.error})
    
    //Gmail
    const existedGmail = await User.findOne({ gmail });
    if (existedGmail) 
      return res.status(409).json({ message: "Oops, gmail address is already used" });
    //Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    //Name
    name = cleaner(name);
    if(typeof name === 'object') return res.status(400).json({message:name.error});
    name = name.charAt(0).toUpperCase().trim() + name.slice(1).toLowerCase().trim();

    await User.create({name,gmail,password: hashedPassword});

    return res.status(201).json({ message: `${name} is registered successfully` });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ Error: `Internal Server Error`});
  }
}

//////////////////////////////////////////////////////////////////////////////
export const login = async (req, res) => {
  try {
    let { gmail, password } = req.body;
    if (!gmail || !password) {
      return res
        .status(400)
        .json({ message: "Gmail and password are required" });
    }
    gmail = cleanGmail(gmail);

    if (typeof gmail === 'object') return res.status(400).json({message:gmail.error});

    const dbUser = await User.findOne({ gmail });

    const dummy = dbUser ? dbUser.password : process.env.DUMMY_PASS;

    const verifiedPassword = await bcrypt.compare(password, dummy);

    if (!dbUser || !verifiedPassword) {
      return res.status(401).json({ Unauthorized: "Invalid email or password" });
    }

    await giveToken(dbUser, res);

    return res.status(200).json({ message: `Welcome ${dbUser.name}` });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ Error: `Internal Server Error` });
  }
};

//////////////////////////////////////////////////////////////////////////
export async function giveToken(dbUser, res) {
  const Rtoken = jwt.sign(
    { id: dbUser._id, name: dbUser.name },
    process.env.refreshKey,
    { expiresIn: "5m" },
  );

  dbUser.rToken = Rtoken;
  await dbUser.save();

  const load = { id: dbUser._id, name: dbUser.name };
  const token = jwt.sign(load, process.env.accessKey, {
    expiresIn: "2m",
  });

  res.cookie("accessToken", token, {
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 2 * 60 * 1000,
  });

  res.cookie("refreshToken", Rtoken, {
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 5 * 60 * 1000,
  });
}

///////////////////////////////////////////////////////////////////////////////
export async function logout(req, res) {
  try {
    const Rtoken = req.cookies?.refreshToken;
    let user = null;

    if (Rtoken) 
       user = await User.findOneAndUpdate({ rToken: Rtoken },{ rToken: null },{ returnDocument : 'after' });
    
      

    const cookieParams = {
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    };
    res.clearCookie("accessToken", cookieParams);
    res.clearCookie("refreshToken", cookieParams);

    const farewellMessage = user?`Logged out successfully, Bye Bye ${user.name}`:
    `Logged out successfully`;
    

    return res.status(200).json({ message:`${farewellMessage}` });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ Error: `Internal server error`});
  }
}

//////////////////////////////////////////////////////////////////////////////////////
export const refresh = async (req, res) => {
  try {
    const Rtoken = req.cookies?.refreshToken;
    if (!Rtoken) {
      // session expired or not found token
      return res
        .status(401)
        .json({ Unauthorized: "Oops, session expired. Try again to login" });
    }

    const decode = jwt.verify(Rtoken, process.env.refreshKey);
    const currentUser = await User.findById(decode.id);

    if (!currentUser || Rtoken !== currentUser.rToken) {
      if (currentUser) {
        currentUser.rToken = null;
        await currentUser.save();
      }
      const cookieParams = {
        sameSite: "lax",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
      };
      res.clearCookie("accessToken",cookieParams);
      res.clearCookie("refreshToken",cookieParams);
      // old or stolen token
      return res.status(403).json({ Forbidden: "ALERT: Invalid session" });
    }

    await giveToken(currentUser, res);
    return res
      .status(200)
      .json({ message: `Refreshing done , ${currentUser.name}` });
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      // invalid token
      return res.status(401)
        .json({ Unauthorized: "Token error", details: error.message });
    }
    console.error(error.message);
    return res.status(500).json({ Error: `Internal Server Error` });
  }
};
