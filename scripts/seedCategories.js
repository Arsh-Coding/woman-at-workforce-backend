// Seeds the "categories" collection (Area of Expertise).
// Safe to re-run: upserts by numeric `id`, so existing jobs' categoryIds stay valid.
// Usage: node scripts/seedCategories.js
require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/category.model");

const categories = [
  "Software Development",
  "Data Science & Analytics",
  "IT & Infrastructure",
  "Cybersecurity",
  "Product Management",
  "Project Management",
  "UI/UX & Graphic Design",
  "Quality Assurance & Testing",
  "Digital Marketing",
  "Content Writing & Editing",
  "Sales & Business Development",
  "Customer Support",
  "Human Resources & Recruitment",
  "Finance & Accounting",
  "Banking & Insurance",
  "Operations & Supply Chain",
  "Administration & Office Support",
  "Legal & Compliance",
  "Consulting",
  "Healthcare & Nursing",
  "Pharmaceutical & Life Sciences",
  "Education & Teaching",
  "Engineering & Manufacturing",
  "Research & Development",
  "Media & Communications",
  "Hospitality & Tourism",
  "Retail & E-commerce",
  "Fashion & Beauty",
  "Social Work & NGO",
  "Freelance & Remote Work",
].map((name, i) => ({ id: i + 1, name }));

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    const result = await Category.bulkWrite(
      categories.map((c) => ({
        updateOne: { filter: { id: c.id }, update: { $set: c }, upsert: true },
      }))
    );
    console.log(
      `Categories seeded: ${result.upsertedCount} inserted, ${result.modifiedCount} updated`
    );
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
