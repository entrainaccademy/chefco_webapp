import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { Admin } from "../models/Admin.js";
import { hashPassword } from "../utils/password.js";

const [name, email, password] = process.argv.slice(2);

if (!name || !email || !password) {
  console.error("Usage: npm run seed:admin -- \"<name>\" <email> <password>");
  process.exit(1);
}

await connectDatabase();

const existing = await Admin.findOne({ email });
if (existing) {
  console.error(`An admin with email ${email} already exists.`);
  await disconnectDatabase();
  process.exit(1);
}

const passwordHash = await hashPassword(password);
const admin = await Admin.create({ name, email, passwordHash });
console.log(`Created admin ${admin.email} (${admin._id})`);

await disconnectDatabase();
