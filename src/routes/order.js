const route = require("express").Router();
const { OrderController } = require("../controllers");

route.get("/", OrderController.findAll);
route.post("/", OrderController.createOrder);

module.exports = route;
