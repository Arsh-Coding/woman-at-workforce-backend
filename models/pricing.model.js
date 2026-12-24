const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
  {
    // stable key used by scripts/seedPlans.js and the membership logic
    slug: { type: String, unique: true, sparse: true },
    title: { type: String, required: true },
    // display strings, e.g. "₹2,999" and "per 30 days"
    price: { type: String, required: true },
    duration: { type: String, required: true },
    // what is actually charged, in paise (0 = free plan)
    amount: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "INR" },
    // how long a paid membership lasts; not used for the free plan
    durationDays: { type: Number, min: 1 },
    sortOrder: { type: Number, default: 0 },

    // limits enforced when an employer posts a job
    jobPostings: Number, // live (not yet expired) job posts allowed at once
    unlimitedPostings: { type: Boolean, default: false },
    jobVisibilityDays: Number, // a job is marked "Expired" after this many days
    featuredJobs: Boolean,

    // shown on the pricing page only (not enforced yet)
    candidateViews: Number,
    jobDescriptionLength: String,
    resumeDownloadLimit: Number,
    emailAlerts: Boolean,
    profileAnalytics: Boolean,
    supportPriority: String,
    branding: Boolean,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Plan", planSchema);
