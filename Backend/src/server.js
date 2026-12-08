require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const User = require("./models/User");
const Profile = require("./models/Profile");

const PORT = process.env.PORT || 5000;

const verifyProfilesMigrated = async () => {
  const missingProfiles = await User.aggregate([
    {
      $lookup: {
        from: Profile.collection.name,
        localField: "_id",
        foreignField: "user",
        as: "profileDocuments",
      },
    },
    { $match: { profileDocuments: { $eq: [] } } },
    { $limit: 1 },
  ]);

  if (missingProfiles.length > 0) {
    throw new Error(
      "Database migration required: one or more users do not have a Profile. Run `npm run migrate:user-profile` in Backend before starting the API."
    );
  }
};

const startServer = async () => {
  await connectDB();
  await verifyProfilesMigrated();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
