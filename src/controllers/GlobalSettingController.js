const { MIDTRANS_VA_CHARGE } = require("../constants/midtrans");
const {
	GlobalSetting,
	sequelize,
} = require("../models");

class GlobalSettingController {
	static async updateGlobalSetting(req, res) {
		const t = await sequelize.transaction();
		try {
			let globalSetting = await GlobalSetting.findAll({ transaction: t });
			let _res;

			if (globalSetting.length === 0) {
				_res = await GlobalSetting.create(req.body, {
					transaction: t,
				});
			} else {
				_res = await GlobalSetting.update(req.body, {
					where: { id: globalSetting[0].id },
					transaction: t,
				});
			}

			await t.commit();

			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async getAllSetting(req, res) {
		const t = await sequelize.transaction();
		try {
			let globalSetting = await GlobalSetting.findAll({
				transaction: t,
			});

			if (globalSetting.length > 0) {
				globalSetting = globalSetting[0];
			} else {
        globalSetting = null
			}

			res.status(200).json({
				message: "OK",
				data: globalSetting,
			});
			await t.commit();
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async getFeeSetting(req, res) {
		const t = await sequelize.transaction();
		try {
			let globalSetting = await GlobalSetting.findAll({
				attributes: ["midtrans_fee"],
				transaction: t,
			});

			if (globalSetting.length > 0) {
				globalSetting = globalSetting[0];
			} else {
				globalSetting = {
					midtrans_fee: MIDTRANS_VA_CHARGE,
				};
			}

			res.status(200).json({
				message: "OK",
				data: { midtransFee: globalSetting?.midtrans_fee || 0 },
			});
			await t.commit();
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async getFaqSetting(req, res) {
		const t = await sequelize.transaction();
		try {
			let globalSetting = await GlobalSetting.findAll({
				attributes: ["faq"],
				transaction: t,
			});

			if (globalSetting.length > 0) {
				globalSetting = globalSetting[0];
			} else {
				globalSetting = {
					faq: "",
				};
			}

			res.status(200).json({
				message: "OK",
				data: { faq: globalSetting?.faq || "" },
			});
			await t.commit();
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async getCSSetting(req, res) {
		const t = await sequelize.transaction();
		try {
			let globalSetting = await GlobalSetting.findAll({
				attributes: ["customer_service"],
				transaction: t,
			});

			if (globalSetting.length > 0) {
				globalSetting = globalSetting[0];
			} else {
				globalSetting = {
					customer_service: "",
				};
			}

			res.status(200).json({
				message: "OK",
				data: { customer_service: globalSetting?.customer_service || "" },
			});
			await t.commit();
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async getTOSSetting(req, res) {
		const t = await sequelize.transaction();
		try {
			let globalSetting = await GlobalSetting.findAll({
				attributes: ["terms_of_services"],
				transaction: t,
			});

			if (globalSetting.length > 0) {
				globalSetting = globalSetting[0];
			} else {
				globalSetting = {
					terms_of_services: "",
				};
			}

			res.status(200).json({
				message: "OK",
				data: { terms_of_services: globalSetting?.terms_of_services || "" },
			});
			await t.commit();
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async getPrivacyAgreementSetting(req, res) {
		const t = await sequelize.transaction();
		try {
			let globalSetting = await GlobalSetting.findAll({
				attributes: ["privacy_agreement"],
				transaction: t,
			});

			if (globalSetting.length > 0) {
				globalSetting = globalSetting[0];
			} else {
				globalSetting = {
					privacy_agreement: "",
				};
			}

			res.status(200).json({
				message: "OK",
				data: { privacy_agreement: globalSetting?.privacy_agreement || "" },
			});
			await t.commit();
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = GlobalSettingController;
