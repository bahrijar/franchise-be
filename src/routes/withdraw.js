const route = require("express").Router();
const { WithdrawController } = require("../controllers");

route.get("/", WithdrawController.findAll);
route.get("/:id", WithdrawController.findOne);
route.post("/", WithdrawController.create);
route.put("/:id", WithdrawController.update);

module.exports = route;
