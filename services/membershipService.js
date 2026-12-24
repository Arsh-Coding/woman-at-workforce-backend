const Plan = require("../models/pricing.model");
const JobData = require("../models/job.model");

const DAY = 24 * 60 * 60 * 1000;

// Used if the plans have not been seeded yet, so the free limits still apply.
// Keep in step with the "starter" plan in scripts/seedPlans.js.
const FREE_PLAN_FALLBACK = {
  _id: null,
  slug: "starter",
  title: "Starter",
  price: "Free",
  duration: "Forever",
  amount: 0,
  jobPostings: 10,
  unlimitedPostings: false,
  jobVisibilityDays: 30,
  featuredJobs: false,
};

const getFreePlan = async () =>
  (await Plan.findOne({ amount: 0 }).sort({ sortOrder: 1 })) ||
  FREE_PLAN_FALLBACK;

// The plan that applies to an employer right now.
// status: "active" (paid and not expired), "expired" (paid plan ran out,
// back on the free plan) or "free" (never paid).
const getEffectivePlan = async (user) => {
  const m = user?.membership;
  const now = new Date();
  if (m?.plan && m.expiresAt && m.expiresAt > now) {
    const plan = await Plan.findById(m.plan);
    if (plan) {
      return {
        plan,
        status: "active",
        startedAt: m.startedAt,
        expiresAt: m.expiresAt,
      };
    }
  }
  return {
    plan: await getFreePlan(),
    status: m?.plan ? "expired" : "free",
    startedAt: null,
    expiresAt: m?.plan ? m.expiresAt : null,
  };
};

// Jobs that have not expired yet. Jobs without expiresAt never expire.
const liveJobsFilter = (companyId, now = new Date()) => ({
  companyId: Number(companyId),
  $or: [
    { expiresAt: { $exists: false } },
    { expiresAt: null },
    { expiresAt: { $gt: now } },
  ],
});

const countLiveJobs = async (companyId) => {
  if (!companyId || Number.isNaN(Number(companyId))) return 0;
  return JobData.countDocuments(liveJobsFilter(companyId));
};

const postingLimit = (plan) =>
  plan.unlimitedPostings ? null : Number(plan.jobPostings) || 0;

// Everything the pricing page, dashboard and job form need to know.
const getMembershipSummary = async (user) => {
  const { plan, status, startedAt, expiresAt } = await getEffectivePlan(user);
  const liveJobs = await countLiveJobs(user?.companyDetails?.companyId);
  const limit = postingLimit(plan);
  return {
    status,
    startedAt,
    expiresAt,
    plan: {
      _id: plan._id,
      slug: plan.slug,
      title: plan.title,
      price: plan.price,
      duration: plan.duration,
      jobPostings: plan.jobPostings,
      unlimitedPostings: Boolean(plan.unlimitedPostings),
      jobVisibilityDays: plan.jobVisibilityDays,
      featuredJobs: Boolean(plan.featuredJobs),
    },
    usage: {
      liveJobs,
      limit, // null = unlimited
      remaining: limit === null ? null : Math.max(limit - liveJobs, 0),
    },
    canPostJob: limit === null || liveJobs < limit,
  };
};

const jobExpiryDate = (plan, from = new Date()) =>
  new Date(from.getTime() + (Number(plan.jobVisibilityDays) || 30) * DAY);

module.exports = {
  DAY,
  getEffectivePlan,
  getMembershipSummary,
  countLiveJobs,
  postingLimit,
  jobExpiryDate,
};
