// Seeds the employer membership plans shown on the Pricing page.
// Safe to re-run: upserts by `slug`, so plan ids (and memberships/payments
// that point at them) stay the same. Edit the values below and re-run to
// change a plan.
// Usage: node scripts/seedPlans.js
//
// Enforced limits (see services/membershipService.js):
// - jobPostings / unlimitedPostings: live (not expired) job posts at once
// - jobVisibilityDays: a job is marked "Expired" this many days after posting
// - featuredJobs: whether jobs can be marked Featured
// The other fields are shown on the Pricing page only.
require("dotenv").config();
const mongoose = require("mongoose");
const Plan = require("../models/pricing.model");

const plans = [
  {
    slug: "starter",
    title: "Starter",
    price: "Free",
    duration: "Forever",
    amount: 0, // keep in step with FREE_PLAN_FALLBACK in membershipService.js
    currency: "INR",
    sortOrder: 1,
    jobPostings: 10,
    unlimitedPostings: false,
    jobVisibilityDays: 30,
    featuredJobs: false,
    candidateViews: 50,
    jobDescriptionLength: "Standard",
    resumeDownloadLimit: 10,
    emailAlerts: false,
    profileAnalytics: false,
    supportPriority: "Email",
    branding: false,
  },
  {
    slug: "growth",
    title: "Growth",
    price: "₹2,999",
    duration: "per 30 days",
    amount: 299900, // paise
    currency: "INR",
    durationDays: 30,
    sortOrder: 2,
    jobPostings: 20,
    unlimitedPostings: false,
    jobVisibilityDays: 45,
    featuredJobs: true,
    candidateViews: 250,
    jobDescriptionLength: "Detailed",
    resumeDownloadLimit: 75,
    emailAlerts: true,
    profileAnalytics: true,
    supportPriority: "Priority email",
    branding: false,
  },
  {
    slug: "premium",
    title: "Premium",
    price: "₹7,999",
    duration: "per 30 days",
    amount: 799900, // paise
    currency: "INR",
    durationDays: 30,
    sortOrder: 3,
    jobPostings: null,
    unlimitedPostings: true,
    jobVisibilityDays: 60,
    featuredJobs: true,
    candidateViews: 1000,
    jobDescriptionLength: "Detailed",
    resumeDownloadLimit: 300,
    emailAlerts: true,
    profileAnalytics: true,
    supportPriority: "Dedicated account manager",
    branding: true,
  },
];

(async () => {
  try {
    for (const p of plans) {
      const err = new Plan(p).validateSync();
      if (err) throw new Error(`Plan ${p.slug} is invalid: ${err.message}`);
      if (p.amount !== 0 && (!Number.isInteger(p.amount) || p.amount < 100)) {
        throw new Error(`Plan ${p.slug}: amount must be whole paise, at least 100`);
      }
    }
    await mongoose.connect(process.env.MONGO_URL);
    const result = await Plan.bulkWrite(
      plans.map((p) => ({
        updateOne: { filter: { slug: p.slug }, update: { $set: p }, upsert: true },
      }))
    );
    console.log(
      `Plans: ${result.upsertedCount} inserted, ${result.modifiedCount} updated (${plans.map((p) => p.slug).join(", ")}).`
    );
  } catch (err) {
    console.error("Seeding plans failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
