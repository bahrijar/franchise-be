const route = require("express").Router();
const { OrderController } = require("../controllers");

route.post("/callback/order", OrderController.orderCallback);

route.get("/", OrderController.findAll);
route.get("/:id", OrderController.findOne);
route.post("/", OrderController.createOrder);
route.put("/:id", OrderController.updateOrder);
route.delete("/:id", OrderController.deleteOrder);

module.exports = route;
