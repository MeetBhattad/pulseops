
const express = require("express");
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  getIncidentStats
} = require("../controllers/incidentController");

router.use(protect);

router.get("/stats", getIncidentStats);
router.route("/")
  .post(createIncident)
  .get(getIncidents);

router.route("/:id")
  .get(getIncidentById)
  .put(updateIncident)
  .delete(deleteIncident);

module.exports = router;
