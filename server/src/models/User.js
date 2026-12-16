import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, unique: true, sparse: true, trim: true },
    googleId: { type: String, unique: true, sparse: true },
    avatar: { type: String },
    password: {
      type: String,
      minlength: 4,
      required: function () {
        return !this.googleId && !this.phone;
      },
    },
    preferences: {
      importantCategories: { type: [String], default: ["Security", "Work"] },
      importantContacts: { type: [String], default: [] },
      priorityThreshold: { type: Number, min: 0, max: 100, default: 60 },
      aiEnabled: { type: Boolean, default: true },
      autoAnalyze: { type: Boolean, default: false },
      quietHoursEnabled: { type: Boolean, default: false },
      quietStart: { type: String, default: "22:00" },
      quietEnd: { type: String, default: "08:00" },
      digestFrequency: {
        type: String,
        enum: ["never", "daily", "weekly"],
        default: "daily",
      },
    },
  },
  { timestamps: true },
);

userSchema.pre("validate", function () {
  if (!this.email && !this.phone && !this.googleId) {
    this.invalidate("email", "Email, phone or Google account is required");
  }
});

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (password) {
  if (!this.password) return false;
  return bcrypt.compare(password, this.password);
};

export default mongoose.model("User", userSchema);
