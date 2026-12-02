import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function createUser(req, res) {
  try {
    let { name, gmail, password } = req.body;
    if (!name || !gmail || !password) {
      return res.status(400).json({ message: "All fields are required to sign up" });
    }

    gmail = gmail.toLowerCase().trim();
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(gmail)) {
      return res.status(400).json({ message: "Please enter a valid gmail address" });
    }

    const existedGmail = await User.findOne({ gmail });
    if (existedGmail) {
      // 409 Conflict: تعارض بسبب وجود الإيميل مسبقاً
      return res.status(409).json({ message: "Oops, gmail address is already used" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await User.create({
      name: name.trim(),
      gmail,
      password: hashedPassword,
    });

    // 201 Created: تم إنشاء الحساب بنجاح
    return res.status(201).json({ message: `Welcome ${name.trim()}` });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

//////////////////////////////////////////////////////////////////////////////
export const login = async (req, res) => {
  try {
    let { gmail, password } = req.body;
    if (!gmail || !password) {
      return res.status(400).json({ message: "Gmail and password are required" });
    }

    gmail = gmail.toLowerCase().trim();
    const dbUser = await User.findOne({ gmail });

    // 401 Unauthorized: توحيد الرسالة والكود لمنع معرفة ما إذا كان الإيميل مسجلاً أم لا
    if (!dbUser) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const verifiedPassword = await bcrypt.compare(password, dbUser.password);
    if (!verifiedPassword) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    await giveToken(dbUser, res);
    return res.status(200).json({ message: `Login success ${dbUser.name}` });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

//////////////////////////////////////////////////////////////////////////
export async function giveToken(dbUser, res) {
  const Rtoken = jwt.sign(
    { id: dbUser._id, name: dbUser.name },
    process.env.refreshKey,
    { expiresIn: "7m" }
  );

  dbUser.rT = Rtoken;
  await dbUser.save();

  const load = { id: dbUser._id, name: dbUser.name };
  const token = jwt.sign(load, process.env.accessKey, {
    expiresIn: "1m",
  });

  res.cookie("accessToken", token, {
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 1 * 60 * 1000,
  });

  res.cookie("refreshToken", Rtoken, {
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 60 * 1000,
  });
}

///////////////////////////////////////////////////////////////////////////////
export async function logout(req, res) {
  try {
    // 401 Unauthorized: التأكد من وجود بيانات المستخدم قبل محاولة تسجيل الخروج
    if (!req.user?.id) {
      return res.status(401).json({ message: "Unauthorized user" });
    }

    const currentUser = await User.findByIdAndUpdate(req.user.id,{ rT: null },{ new: true });
    
    
    const cookieParams = {
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"};
    ///////////////////////////////////////////////
    const rcookieParams = {
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production"};

    res.clearCookie("accessToken",cookieParams);
    res.clearCookie("refreshToken",rcookieParams);

    return res.status(200).json({message: `Logged out successfully, ${currentUser?.name || "User"}` });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

//////////////////////////////////////////////////////////////////////////////////////
export const refresh = async (req, res) => {
  try {
    const rT = req.cookies?.refreshToken;
    if (!rT) {
      // 401 Unauthorized: انتهت الجلسة أو التوكن غير موجود
      return res.status(401).json({ message: "Oops, session expired. Try again to login" });
    }

    const decode = jwt.verify(rT, process.env.refreshKey);
    const currentUser = await User.findById(decode.id);

    if (!currentUser || rT !== currentUser.rT) {
      if (currentUser) {
        currentUser.rT = null;
        await currentUser.save();
      }
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");
      // 403 Forbidden: محاولة استخدام توكن مسروق أو قديم
      return res.status(403).json({ message: "ALERT: Invalid session" });
    }

    await giveToken(currentUser, res);
    return res.status(200).json({ message: `Refreshing done , ${currentUser.name}` });
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      // 401 Unauthorized: التوكن منتهي الصلاحية أو تالف
      return res.status(401).json({ message: "Token error", details: error.message });
    }
    return res.status(500).json({ message: error.message });
  }
};
