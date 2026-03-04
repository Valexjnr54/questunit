import jwt from "jsonwebtoken";
import { CustomError } from "@/helpers/CustomError";

// export const generateToken = (data, expiresIn = "1h") => {
//   const options = {
//     expiresIn,
//   };
//   console.log(options, "options...");

//   return jwt.sign(data, process.env.JWT_SECRET_KEY, options);
// };

export const verifyToken = (token) => {
  const secretKey = process.env.JWT_SECRET;
  console.log(secretKey, "JWT Secret Key");

  return jwt.verify(token, secretKey);
};

export const generateToken = (data, expiresIn = "1h") => {
  const secretKey = process.env.JWT_SECRET;

  const options = {
    expiresIn,
  };

  try {
    return jwt.sign(data, secretKey, options);
  } catch (error) {
    console.error("Error generating token:", error);
    throw new CustomError(500, "Failed to generate token");
  }
};
