const { Op } = require("sequelize");
const { User, sequelize } = require("../models");

class UserController {
	static async login(req, res) {
		const t = await sequelize.transaction();

		try {
			const { username, password } = req.body;
			const _res = await User.findOne({
				where: {
					username,
					password,
				},
				transaction: t,
			});
			if (!_res) {
				res.status(404).json({
					message: "User not found",
					data: null,
				});
				t.rollback();
			} else {
				t.commit();
				res.status(200).json({ message: "OK", data: _res });
			}
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async register(req, res) {
		const t = await sequelize.transaction();
		try {
			const { username, password, name } = req.body;
			const _res = await User.create(
				{ username, password, name },
				{ transaction: t }
			);
			await t.commit();
			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = UserController;
