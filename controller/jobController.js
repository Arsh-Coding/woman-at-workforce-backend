const JobData = require("../models/job.model");
const User = require("../models/User.model");
const Company = require("../models/company.model");
const {
  getEffectivePlan,
  countLiveJobs,
  postingLimit,
  jobExpiryDate,
} = require("../services/membershipService");

const getJobs = async (req, res) => {
  try {
    // console.log("🟢 getJobs controller hit");
    const offset = parseInt(req.query.offset) || 0;
    const limit = parseInt(req.query.limit) || 10;
    // console.log("Query received:", req.query);
    const keyword = req.query.keyword || "";
    const location = req.query.location || "";
    const categoryId = req.query.categoryId || "";

    const filter = {};

    if (keyword) {
      filter.title = { $regex: keyword, $options: "i" }; // Case-insensitive search
    }

    if (location) {
      if (typeof location === "string" && location.includes(",")) {
        // Split the string into an array
        filter.location = { $in: location.split(",").map((loc) => loc.trim()) };
      } else {
        filter.location = location;
      }
    }

    if (categoryId) {
      const categoryArray = categoryId.split(",").map((id) => parseInt(id));
      filter.categoryIds = { $in: categoryArray };
    }

    if (req.query.jobType) {
      const jobTypes = req.query.jobType.split(",");
      filter.jobType = { $in: jobTypes };
    }
    // console.log("Filters applied:", filter);
    // Apply filter and pagination
    const jobs = await JobData.find(filter).skip(offset).limit(limit);
    const totalJobs = await JobData.countDocuments(filter);

    res.json({ jobs, totalJobs });
  } catch (err) {
    console.error("Error in getJobs:", err);
    res.status(500).send(err.message);
  }
};

const getJobById = async (req, res) => {
  try {
    const job = await JobData.findOne({ id: parseInt(req.params.id) });
    if (!job) return res.status(404).json({ error: "Job not found" });

    const company = await Company.findOne({ id: job.companyId });
    res.json({ job, company });
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
};

const getJobStats = async (req, res) => {
  try {
    const totalJobs = await JobData.countDocuments();

    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const activeJobs = await JobData.countDocuments({
      datePosted: { $gte: oneYearAgo },
    });

    const users = await User.findById(req.user._id);
    const appliedJobs = users?.appliedJobs?.length;

    res.json({ totalJobs, activeJobs, appliedJobs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const postJob = async (req, res) => {
  try {
    const user = req.user;

    if (!user || user.role !== "employer") {
      return res.status(403).json({
        success: false,
        message: "Only employers can post jobs",
      });
    }

    const {
      id,
      title,
      location,
      remote,
      role,
      categoryIds,
      jobType,
      description,
      featured,
      salary,
      roles,
    } = req.body;

    const companyDetails = user.companyDetails;
    const companyId = companyDetails?.companyId;

    if (!companyId) {
      return res.status(400).json({
        success: false,
        message: "Company ID missing in user profile",
      });
    }

    let company = await Company.findOne({ companyId });

    if (!company) {
      company = new Company({
        ...companyDetails,
        createdBy: user._id,
      });
      await company.save();
    }

    if (
      !id ||
      !title ||
      !location ||
      !description ||
      !Array.isArray(roles) ||
      !companyId
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Required fields missing" });
    }

    // membership limits
    const { plan } = await getEffectivePlan(user);
    const limit = postingLimit(plan);
    if (limit !== null) {
      const liveJobs = await countLiveJobs(companyId);
      if (liveJobs >= limit) {
        return res.status(403).json({
          success: false,
          code: "PLAN_LIMIT_REACHED",
          message: `Your ${plan.title} plan allows ${limit} live job posts and you have ${liveJobs}. Upgrade your plan to post more.`,
        });
      }
    }

    const datePosted = new Date();
    const job = new JobData({
      id,
      title,
      location,
      remote,
      categoryIds,
      jobType,
      description,
      // featured listings are a paid-plan feature
      featured: plan.featuredJobs ? Boolean(featured) : false,
      salary,
      roles,
      companyId,
      datePosted,
      expiresAt: jobExpiryDate(plan, datePosted),
    });

    try {
      await job.save();
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: `A job with ID ${id} already exists. Please use a different Job ID.`,
        });
      }
      throw err;
    }

    await Company.findOneAndUpdate(
      { companyId },
      {
        $addToSet: {
          jobsPosted: {
            jobId: id,
            datePosted: new Date(),
          },
        },
      },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: "Job posted successfully",
      job,
    });
  } catch (err) {
    console.error("Error posting job:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

const getAppliedJobs = async (req, res) => {
  // console.log("entered applied jobs");
  try {
    const user = req.user;
    // console.log("called user", user);

    if (!user || !user.appliedJobs || user.appliedJobs.length === 0) {
      return res.status(200).json({ jobs: [] });
    }
    const appliedJobsIds = user.appliedJobs.map((j) => j.jobId);
    const jobs = await JobData.find({ id: { $in: appliedJobsIds } });
    res.status(200).json({ jobs });
  } catch (error) {
    console.error("Error fetching applied jobs: ", error);
    res.status(500).json({ error: "Server error" });
  }
};

const getPostedJobs = async (req, res) => {
  try {
    const user = req.user;

    if (!user || user.role !== "employer" || !user.companyDetails?.companyId) {
      return res
        .status(403)
        .json({ message: "Unauthorized or missing company ID" });
    }

    const companyId = parseInt(user.companyDetails.companyId);

    const jobs = await JobData.find({ companyId });

    res.status(200).json({ jobs });
  } catch (error) {
    console.error("Error fetching posted jobs:", error);
    res.status(500).json({ error: "Server error" });
  }
};
const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    if (!user || user.role !== "employer") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const existingJob = await JobData.findOne({ id: parseInt(id) });
    if (!existingJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Ensure employer is updating their own job
    if (existingJob.companyId != user.companyDetails?.companyId) {
      return res.status(403).json({ message: "Access denied to update job" });
    }

    // Fields an edit must not change: identity, owner, posting date and
    // expiry (otherwise editing a job would extend its visibility).
    const {
      _id,
      __v,
      id: _jobId,
      companyId: _companyId,
      datePosted: _datePosted,
      expiresAt: _expiresAt,
      ...changes
    } = req.body || {};

    // Featured is a paid-plan feature: it can't be switched on without one,
    // but a job that is already featured keeps it.
    if (changes.featured && !existingJob.featured) {
      const { plan } = await getEffectivePlan(user);
      if (!plan.featuredJobs) changes.featured = false;
    }

    const updatedJob = await JobData.findOneAndUpdate(
      { id: parseInt(id) },
      { $set: changes },
      { new: true }
    );

    res.status(200).json({ success: true, job: updatedJob });
  } catch (err) {
    console.error("Error updating job:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Distinct job types present on jobs in the DB (used by the job list filters)
const getJobTypes = async (req, res) => {
  try {
    const jobTypes = await JobData.distinct("jobType");
    res.json(jobTypes.filter(Boolean).sort());
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// Distinct job locations (used by the location picker in the job search)
const getJobLocations = async (req, res) => {
  try {
    const locations = await JobData.distinct("location");
    res.json(locations.filter(Boolean).sort((a, b) => a.localeCompare(b)));
  } catch (err) {
    res.status(500).send(err.message);
  }
};

module.exports = {
  getJobs,
  getJobTypes,
  getJobLocations,
  getJobById,
  getJobStats,
  postJob,
  getAppliedJobs,
  getPostedJobs,
  updateJob,
};

// Let's say "active" jobs are those posted in the last 30 days
// const today = new Date();
// const oneYearAgo = new Date();
// oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
// console.log(oneYearAgo);
// const lastYear = oneYearAgo.toISOString().split("T")[0];
// const activeJobs = await JobData.countDocuments({
//   datePosted: {
//     $gte: oneYearAgo,
//     $lte: today,
//   },
// });
// console.log(today);

// get employer name with the company/
// const company = await Company.findOne({ companyId }).populate("createdBy", "username email");
