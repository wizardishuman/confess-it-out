const { ref, boolean, required } = require("joi");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },

  description: String,
  year: Number,
  branch: String,
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  isApproved: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;
