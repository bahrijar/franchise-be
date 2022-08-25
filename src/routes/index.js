const routesAuth = require("./auth");
const routesItems = require("./item");
const routesUsers = require("./user");
const routesBrands = require("./brand");
const route = require("express").Router();

route.get("/", (req, res) => {
  res.send('API FRANCHISE V1')
})

route.use("/auth", routesAuth);
route.use("/items", routesItems);
route.use("/users", routesUsers);
route.use("/brands", routesBrands);

module.exports = route;
