const route = require("express").Router();
const ReportController = require("../controllers/ReportController");
ReportController;

route.get("/", ReportController.dashboardAdmin);
route.get("/seller", ReportController.dashboardSeller);

module.exports = route;
