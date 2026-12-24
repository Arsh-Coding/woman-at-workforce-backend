const mongoose = require("mongoose");
// const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, auto: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, unique: true },
    password: { type: String, required: true },
    resumeUrl: { type: String },
    website: { type: String },
    jobDescription: { type: String },
    address: { type: String },
    country: { type: String },
    state: { type: String },
    city: { type: String },
    zipCode: { type: String },
    google: { type: String },
    facebook: { type: String },
    twitter: { type: String },
    linkedin: { type: String },
    verificationEmail: { type: String },
    imageUrl: { type: String },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },

    // ✅ Reference to full company data
    companyDetails: {
      companyId: { type: String },
      companyName: { type: String, required: false },
      companyWebsite: { type: String },
      companyEmail: { type: String },
      companySize: { type: String },
      companyIndustry: { type: String },
      companyAddress: { type: String },
      // location behind companyAddress: country/state ids and the city name
      companyCountry: { type: String },
      companyState: { type: String },
      companyCity: { type: String },
      companyDescription: { type: String },
    },

    role: {
      type: String,
      enum: ["jobseeker", "employer"],
      default: "jobseeker",
    },

    appliedJobs: [
      {
        jobId: { type: Number, required: true },
        dateApplied: { type: Date, default: Date.now },
      },
    ],

    // Paid employer membership, set only after a verified Razorpay payment.
    // No membership (or an expired one) means the free plan applies.
    membership: {
      plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan" },
      planSlug: { type: String },
      planTitle: { type: String },
      startedAt: { type: Date },
      expiresAt: { type: Date },
      lastPaymentId: { type: String },
    },
  },
  { timestamps: true }
);

// Hash password before saving
// userSchema.pre("save", async function (next) {
//   if (this.isModified("password")) {
//     this.password = await bcrypt.hash(this.password, 10);
//   }
//   next();
// });

module.exports = mongoose.model("User", userSchema);
