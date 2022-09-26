const route = require("express").Router();
const { GlobalSettingController } = require("../controllers");

route.post("/", GlobalSettingController.updateGlobalSetting);
route.get("/all", GlobalSettingController.getAllSetting);
route.get("/fee", GlobalSettingController.getFeeSetting);
route.get("/faq", GlobalSettingController.getFaqSetting);
route.get("/cs", GlobalSettingController.getCSSetting);
route.get("/tos", GlobalSettingController.getTOSSetting);
route.get("/privacy-agreement", GlobalSettingController.getPrivacyAgreementSetting);

module.exports = route;
