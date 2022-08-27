const routesAuth = require("./auth");
const routesItems = require("./item");
const routesUsers = require("./user");
const routesBrands = require("./brand");
const routesOrders = require("./order");
const route = require("express").Router();

route.get("/", (req, res) => {
  res.send('API FRANCHISE V1')
})

route.use("/auth", routesAuth);
route.use("/items", routesItems);
route.use("/users", routesUsers);
route.use("/brands", routesBrands);
route.use("/orders", routesOrders);

// Report routes
const ReportController = require("../controllers/ReportController");
ReportController
route.get("/report/:userId", ReportController.dashboardSeller);
route.get("/report", ReportController.dashboardAdmin);

module.exports = route;
