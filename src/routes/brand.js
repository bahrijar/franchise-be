const route = require("express").Router();
const { BrandController } = require("../controllers");

route.get("/", BrandController.findAll);
route.get("/:id", BrandController.findOne);
route.get("/slug/:slug", BrandController.findOneWithSlug);
route.post("/", BrandController.create);
route.put("/:id", BrandController.update);
route.delete("/:id", BrandController.delete);

module.exports = route;
