const route = require("express").Router();
const { OrderController } = require("../controllers");

route.get("/", OrderController.findAll);
route.get("/:id", OrderController.findOne);
route.post("/", OrderController.createOrder);
route.put("/:id", OrderController.updateOrder);
route.delete("/:id", OrderController.deleteOrder);
route.post("/payment", OrderController.payment);
route.get("/payment/:id", OrderController.paymentStatus);

module.exports = route;
