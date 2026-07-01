import jwt from "jsonwebtoken";

export const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "7d",
  });

export const sendTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const genReferralCode = (name) => {
  const base = (name || "USER").replace(/[^a-zA-Z]/g, "").slice(0, 6).toUpperCase() || "USER";
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `D4U-${base}${rand}`;
};
