import mongoose, { Schema, model } from "mongoose";

const apkSchema = new Schema({
  name: String,
  image: {type: String, default: "https://res.cloudinary.com/eisb73bdosne/image/upload/v1796530218/apk_default_icon_nxy8jf.webp" },
  imagePublicId: String,
  packageName: String,
  publisher: String,
  category: { type: String, default: "General" },
  size: String,
  rating: Number,
  version: String,
  platform: { type: String, default: "Android" },
  price: { type: String, default: "Free" },
  description: String,
  downloadUrl: String,
  requirements: String,
  modInfo: String,
  createdby: String,
  updatedby: String,
  normalizedName: String,
  tags: [String],
  screenshots: [String],
  screenshotsPublicIds: [String],
}, {timestamps: true})

export default mongoose.models.Apk || model("Apk", apkSchema);
