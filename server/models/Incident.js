
const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
      maxlength: 120
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 2000
    },
    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Medium"
    },
    status: {
      type: String,
      enum: ["Open", "Investigating", "Identified", "Resolved"],
      default: "Open"
    },
    service: {
      type: String,
      required: true,
      trim: true
    },
    assignedTo: {
      type: String,
      default: "Unassigned",
      trim: true
    },
    owner: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true,
  index: true,
},
    activityLog: [
      {
        action: String,
        details: String,
        timestamp: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Incident", incidentSchema);
