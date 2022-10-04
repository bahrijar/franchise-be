const route = require("express").Router();
const { BannerController } = require("../controllers");

route.get("/", BannerController.findAll);
route.get("/:id", BannerController.findOne);
route.post("/", BannerController.create);
route.put("/:id", BannerController.update);
route.delete("/:id", BannerController.delete);

module.exports = route;
