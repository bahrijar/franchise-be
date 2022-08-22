const routesAuth = require("./auth");
const routesItems = require("./item");
const route = require("express").Router();

route.use("/auth", routesAuth);
route.use("/items", routesItems);

module.exports = route;
