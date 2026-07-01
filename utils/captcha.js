import svgCaptcha from "svg-captcha";
import jwt from "jsonwebtoken";

const SECRET = () => process.env.CAPTCHA_SECRET || process.env.JWT_SECRET || "captcha_secret";

/**
 * Generate a captcha. Returns SVG data + a short-lived signed token that
 * encodes the (lowercased) answer. The client must send back the token plus
 * the user's typed answer; we verify without server-side session storage.
 */
export const generateCaptcha = () => {
  const captcha = svgCaptcha.create({
    size: 5,
    noise: 3,
    color: true,
    background: "#f1e9ff",
    ignoreChars: "0o1ilI",
  });
  const token = jwt.sign({ text: captcha.text.toLowerCase() }, SECRET(), {
    expiresIn: "5m",
  });
  return { data: captcha.data, token };
};

/**
 * Verify a captcha answer against its token.
 */
export const verifyCaptcha = (token, answer) => {
  if (!token || !answer) return false;
  try {
    const decoded = jwt.verify(token, SECRET());
    return decoded.text === String(answer).trim().toLowerCase();
  } catch {
    return false;
  }
};
