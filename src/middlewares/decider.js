import jwt from "jsonwebtoken";

export async function decider(req, res , next) {
  try {
    const token = req.cookies?.accessToken;

    if (!token) return res.status(401).json("please first login");

    const decode = jwt.verify(token, process.env.accessKey);
    req.user = decode;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ 
        code: "TOKEN_EXPIRED",
        message: "Access token expired, please refresh" 
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ 
        code: "INVALID_TOKEN",
        message: "Invalid token, please sign in again" 
      });
    }

    console.error("Auth Guard Error:", error);
    return res.status(500).json({ message: "Problem with Login, try again" });
  }
}