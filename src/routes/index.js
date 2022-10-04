const routesAuth = require("./auth");
const routesItems = require("./item");
const routesUsers = require("./user");
const routesBrands = require("./brand");
const routesOrders = require("./order");
const routesBanner = require("./banner");
const routesSummaries = require("./report");
const routesWithdraw = require("./withdraw");
const routesWishlist = require("./brandwishlist");
const routesGlobalSettings = require("./globalsetting");
const route = require("express").Router();

route.get("/", (req, res) => {
  res.send('API FRANCHISE V1')
})

route.use("/auth", routesAuth);
route.use("/items", routesItems);
route.use("/users", routesUsers);
route.use("/brands", routesBrands);
route.use("/orders", routesOrders);
route.use("/banners", routesBanner);
route.use("/wishlist", routesWishlist);
route.use("/summary", routesSummaries);
route.use("/withdraws", routesWithdraw);
route.use("/global-settings", routesGlobalSettings);

module.exports = route;
