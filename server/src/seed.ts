import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import connectDB from "./config/database.js";
import User from "./models/User.js";
import Transaction from "./models/Transaction.js";
import Budget from "./models/Budget.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

const seedDemoData = async () => {
  await connectDB();

  const email = "demo@finsight.ai";
  const plainPassword = "Demo@1234";
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: "Aarav Mehta",
      email,
      password: hashedPassword,
    });
  } else {
    user.name = "Aarav Mehta";
    user.password = hashedPassword;
    await user.save();
  }

  // Clear previous demo entries so re-running stays clean
  await Promise.all([
    Transaction.deleteMany({ userId: user._id }),
    Budget.deleteMany({ userId: user._id }),
  ]);

  const transactions = [
    // Inflows
    { type: "income", amount: 85000, category: "Salary", description: "Monthly Tech Salary Credit", paymentMethod: "Bank Transfer", date: daysAgo(25) },
    { type: "income", amount: 14500, category: "Freelance", description: "UI Analytics Consulting", paymentMethod: "Bank Transfer", date: daysAgo(12) },

    // Regular Outflows
    { type: "expense", amount: 18500, category: "Rent & Utilities", description: "Apartment Rent & Maintenance", paymentMethod: "Bank Transfer", date: daysAgo(24) },
    { type: "expense", amount: 2200, category: "Rent & Utilities", description: "Fiber Broadband & Electricity", paymentMethod: "UPI", date: daysAgo(18) },
    { type: "expense", amount: 4200, category: "Groceries", description: "Supermarket Weekly Essentials", paymentMethod: "UPI", date: daysAgo(20) },
    { type: "expense", amount: 3100, category: "Groceries", description: "Fresh Produce & Pantry", paymentMethod: "UPI", date: daysAgo(9) },
    { type: "expense", amount: 1450, category: "Food & Dining", description: "Team Lunch & Coffee", paymentMethod: "UPI", date: daysAgo(16) },
    { type: "expense", amount: 1850, category: "Food & Dining", description: "Weekend Dinner Out", paymentMethod: "Card", date: daysAgo(7) },
    { type: "expense", amount: 950, category: "Food & Dining", description: "Quick Bites & Delivery", paymentMethod: "UPI", date: daysAgo(3) },
    { type: "expense", amount: 1600, category: "Transport", description: "Metro Card & Cab Rides", paymentMethod: "UPI", date: daysAgo(14) },
    { type: "expense", amount: 1200, category: "Transport", description: "Fuel Refill", paymentMethod: "Card", date: daysAgo(5) },
    { type: "expense", amount: 1900, category: "Entertainment", description: "Streaming & Movie Tickets", paymentMethod: "Card", date: daysAgo(11) },
    { type: "expense", amount: 2400, category: "Healthcare", description: "Dental Checkup & Pharmacy", paymentMethod: "UPI", date: daysAgo(8) },

    // Statistical Outlier (triggers Z-score anomaly detection)
    { type: "expense", amount: 29500, category: "Shopping", description: "Noise-Cancelling Headphones & Monitor", paymentMethod: "Card", date: daysAgo(4) },
  ].map((tx) => ({ ...tx, userId: user!._id }));

  const budgets = [
    { userId: user._id, category: "Food & Dining", limit: 5000 },
    { userId: user._id, category: "Groceries", limit: 8000 },
    { userId: user._id, category: "Transport", limit: 3500 },
    { userId: user._id, category: "Entertainment", limit: 2500 },
    { userId: user._id, category: "Shopping", limit: 15000 },
  ];

  await Transaction.insertMany(transactions);
  await Budget.insertMany(budgets);

  console.log("✅ Synthetic demo profile seeded successfully!");
  console.log("   Name:     Aarav Mehta");
  console.log("   Email:    demo@finsight.ai");
  console.log("   Password: Demo@1234");
  process.exit(0);
};

seedDemoData().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
