import "dotenv/config";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../src/models/Admin";

dotenv.config({ path: ".env.local" });

async function createAdmin() {
  const [, , name, email, password, roleArg] = process.argv;

  if (!name || !email || !password) {
    console.error(
      'Usage: npx tsx scripts/create-admin.ts "Full Name" "admin@meety.com" "Password123!" [admin|superadmin]'
    );
    process.exit(1);
  }

  const role = roleArg === "superadmin" ? "superadmin" : "admin";
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing in .env.local");
  }

  await mongoose.connect(uri, { dbName: "certificates" });

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await Admin.findOne({ email: normalizedEmail });

  if (existing) {
    console.error(`Admin with email ${normalizedEmail} already exists.`);
    await mongoose.disconnect();
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await Admin.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    isActive: true,
  });

  console.log("Admin created successfully:", {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
  });

  await mongoose.disconnect();
}

createAdmin().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});