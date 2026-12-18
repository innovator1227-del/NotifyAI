import jwt from "jsonwebtoken";
import User from "../models/User.js";
import crypto from "crypto";
import Otp from "../models/otp.js";
import sendSms from "../services/smsService.js";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const createToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avator: user.avator,
});

const normalizePhone = (value) => {
  if (typeof value !== "string") return null;
  let phone = value.replace(/[\s()-]/g, "");
  if (/^0[79]\d{8}$/.test(phone)) phone = `+251${phone.slice(1)}`;
  else if (/^251[79]\d{8}$/.test(phone)) phone = `+${phone}`;
  return /^\+251[79]\d{8}$/.test(phone) ? phone : null;
};

const hashOtp = (phone, code) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(`${phone}:${code}`)
    .digest("hex");

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }
    if (name.trim().length < 2 || name.trim().length > 80) {
      return res
        .status(400)
        .json({ message: "Name must be between 2 and 80 characters" });
    }
    if (password.length < 4) {
      return res
        .status(400)
        .json({ message: "Password must be at least 4 characters" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing)
      return res.status(409).json({ message: "Email is already registered" });
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });
    res.status(201).json({
      token: createToken(user._id.toString()),
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    console.error("Could not register user:", error);
    res.status(500).json({ message: "Could not register user" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.json({
      token: createToken(user._id.toString()),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Could not log in:", error);
    res.status(500).json({ message: "Could not log in" });
  }
};

//--------continue google fun-------

const googleLogin = async (req, res) => {
  const { credential } = req.body || {};
  if (typeof credential !== "string" || !credential) {
    return res.status(400).json({ message: "Google credential is required" });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (error) {
    console.error("Google token verification failed:", error.message);
    return res.status(401).json({ message: "Google sign-in failed" });
  }

  if (!payload?.email || !payload.email_verified) {
    return res.status(401).json({ message: "Google email is not verified" });
  }

  try {
    const email = payload.email.toLowerCase();
    let user = await User.findOne({ googleId: payload.sub });

    if (!user) {
      // Same email already registered with a password: link the accounts
      user = await User.findOne({ email });
      if (user) {
        user.googleId = payload.sub;
        if (!user.avatar && payload.picture) user.avatar = payload.picture;
        await user.save();
      } else {
        user = await User.create({
          name: (payload.name || email.split("@")[0]).slice(0, 80),
          email,
          googleId: payload.sub,
          avatar: payload.picture,
        });
      }
    }

    res.json({
      token: createToken(user._id.toString()),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Could not sign in with Google:", error);
    res.status(500).json({ message: "Could not sign in with Google" });
  }
};

// ---------- Phone OTP ----------

const requestPhoneOtp = async (req, res) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    if (!phone) {
      return res.status(400).json({
        message:
          "Enter a phone number in international format, e.g. +251978797484",
      });
    }

    const existing = await Otp.findOne({ phone });
    if (existing) {
      const elapsed = Date.now() - existing.lastSentAt.getTime();
      if (elapsed < RESEND_COOLDOWN_MS) {
        const wait = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return res
          .status(429)
          .json({ message: `Wait ${wait}s before requesting another code` });
      }
    }

    const code = String(crypto.randomInt(100000, 1000000));
    await Otp.findOneAndUpdate(
      { phone },
      {
        codeHash: hashOtp(phone, code),
        attempts: 0,
        lastSentAt: new Date(),
        expiresAt: new Date(Date.now() + OTP_TTL_MS),
      },
      { upsert: true },
    );

    try {
      await sendSms(
        phone,
        `Your NotifyAI verification code is ${code}. Use it to sign in. Expires in 5 min. If you did not request this, ignore this message.`,
      );
    } catch (smsError) {
      console.error("Could not send SMS:", smsError);
      await Otp.deleteOne({ phone });
      return res
        .status(502)
        .json({ message: "Could not send the code. Try again." });
    }

    res.json({
      message: "Verification code sent",
      expiresInSeconds: OTP_TTL_MS / 1000,
    });
  } catch (error) {
    console.error("Could not request OTP:", error);
    res.status(500).json({ message: "Could not request code" });
  }
};

//------------otp verification fun-----------------

const verifyPhoneOtp = async (req, res) => {
  try {
    const phone = normalizePhone(req.body?.phone);
    const code = req.body?.code;

    if (!phone || typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return res
        .status(400)
        .json({ message: "Phone and 6-digit code are required" });
    }

    // Increment the verification attempt atomically.
    const otpRecord = await Otp.findOneAndUpdate(
      { phone },
      { $inc: { attempts: 1 } },
      { new: true },
    );

    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      return res.status(400).json({
        message: "Code expired or not requested",
      });
    }

    if (otpRecord.attempts > MAX_OTP_ATTEMPTS) {
      await Otp.deleteOne({ phone });

      return res.status(429).json({
        message: "Too many wrong attempts. Request a new code.",
      });
    }

    const expected = Buffer.from(otpRecord.codeHash, "hex");
    const actual = Buffer.from(hashOtp(phone, code), "hex");

    if (
      expected.length !== actual.length ||
      !crypto.timingSafeEqual(expected, actual)
    ) {
      return res.status(401).json({
        message: "Invalid code",
      });
    }

    // Delete OTP after successful verification.
    await Otp.deleteOne({ phone });

    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({
        name: `User ${phone.slice(-4)}`,
        phone,
      });
    }

    return res.json({
      token: createToken(user._id.toString()),
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Could not verify OTP:", error);

    return res.status(500).json({
      message: "Could not verify code",
    });
  }
};

const me = async (req, res) => {
  const user = await User.findById(req.userId).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user: publicUser(user) });
};

const updateMe = async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (name.length < 2 || name.length > 80) {
    return res
      .status(400)
      .json({ message: "Name must be between 2 and 80 characters." });
  }
  const user = await User.findByIdAndUpdate(
    req.userId,
    { $set: { name } },
    { new: true, runValidators: true },
  );
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user: publicUser(user) });
};

export {
  register,
  login,
  me,
  updateMe,
  googleLogin,
  verifyPhoneOtp,
  requestPhoneOtp,
};
