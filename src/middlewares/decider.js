import jwt from "jsonwebtoken";

export async function decider(req, res, next) {
  try {
    const token = req.cookies?.accessToken;
    if (!token) return res.status(401).json("please first login");

    const decode = jwt.verify(token, process.env.accessKey);
    const currentUser = await User.findById(decode.id);
    if (!currentUser) return res.status(401).json("User not found");
    if (currentUser.rT !== decode.rT)
      return res.status(401).json(`OPS,LOGGED OUT`);
    req.user = decode;
    return next();
  } catch (error) {
    // إذا كان الخطأ قادم من مكتبة JWT (التوكن منتهي أو تالف)
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res.status(401).json({message:`Token error: ${error.message}`});
    }

    return res.status(500).json({message:`Internal Server Error ${error.message}`});
  }
}