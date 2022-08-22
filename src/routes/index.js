const routesAuth = require("./auth");
const routesItems = require("./item");
const route = require("express").Router();

route.get("/", (req, res) => {
  res.send('API FRANCHISE V1')
})

route.use("/auth", routesAuth);
route.use("/items", routesItems);

module.exports = route;
