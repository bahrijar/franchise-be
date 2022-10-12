const route = require("express").Router();
const ReportController = require("../controllers/ReportController");
ReportController;

route.get("/", ReportController.dashboardAdmin);
route.get("/statistics", ReportController.statisticOrder);
route.get("/seller", ReportController.dashboardSeller);
route.get("/seller/statistics", ReportController.statisticOrderSeller);

module.exports = route;
