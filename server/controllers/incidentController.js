const mongoose = require("mongoose");
const Incident = require("../models/Incident");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);


// CREATE INCIDENT
const createIncident = async (req, res, next) => {
  try {
    const { title, description, severity, service, assignedTo } = req.body;

    if (!title?.trim() || !description?.trim() || !service?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title, description and service are required"
      });
    }

    const incident = await Incident.create({
      title,
      description,
      severity,
      service,
      assignedTo,
      owner: req.user._id,
      activityLog: [{
        action: "Created",
        details: "Incident created"
      }]
    });

    res.status(201).json({
      success: true,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL INCIDENTS WITH SEARCH AND FILTERS
const getIncidents = async (req, res, next) => {
  try {
    const {
      search,
      severity,
      status,
      page = 1,
      limit = 10
    } = req.query;

    // Always restrict results to the logged-in user
    const filter = {
      owner: req.user._id
    };

    if (severity) filter.severity = severity;
    if (status) filter.status = status;

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
        { service: { $regex: escapedSearch, $options: "i" } }
      ];
    }

    const pageNumber = Math.max(1, parseInt(page) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(limit) || 10));

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),

      Incident.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: incidents.length,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      data: incidents
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE INCIDENT
const getIncidentById = async (req, res, next) => {
  if (!isValidId(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid incident ID"
  });
}
  try {
    const incident = await Incident.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found"
      });
    }

    res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE INCIDENT
const updateIncident = async (req, res, next) => {
  if (!isValidId(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid incident ID"
  });
}
  try {
    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "service",
      "assignedTo"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Find only an incident owned by the logged-in user
    const incident = await Incident.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found"
      });
    }

    if (updates.status && updates.status !== incident.status) {
      incident.activityLog.push({
        action: "Status Changed",
        details: `${incident.status} → ${updates.status}`
      });
    }

    Object.assign(incident, updates);
    await incident.save();

    res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

// DELETE INCIDENT
const deleteIncident = async (req, res, next) => {
  if (!isValidId(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid incident ID"
  });
}
  try {
    const incident = await Incident.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Incident deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

// DASHBOARD STATISTICS
const getIncidentStats = async (req, res, next) => {
  try {
    const stats = await Incident.aggregate([
      {
        $match: {
          owner: req.user._id
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          open: {
            $sum: { $cond: [{ $eq: ["$status", "Open"] }, 1, 0] }
          },
          investigating: {
            $sum: { $cond: [{ $eq: ["$status", "Investigating"] }, 1, 0] }
          },
          identified: {
            $sum: { $cond: [{ $eq: ["$status", "Identified"] }, 1, 0] }
          },
          resolved: {
            $sum: { $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0] }
          },
          critical: {
            $sum: { $cond: [{ $eq: ["$severity", "Critical"] }, 1, 0] }
          },
          high: {
            $sum: { $cond: [{ $eq: ["$severity", "High"] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          _id: 0
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: stats[0] || {
        total: 0,
        open: 0,
        investigating: 0,
        identified: 0,
        resolved: 0,
        critical: 0,
        high: 0
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  getIncidentStats
};
