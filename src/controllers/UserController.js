const { Op } = require("sequelize");
const { User, sequelize } = require("../models");

class UserController {
	static async login(req, res) {
		const t = await sequelize.transaction();

		try {
			const { email, password } = req.body;
			const _res = await User.findOne({
				where: {
					email,
				},
				transaction: t,
			});

			if (!_res) {
				throw new Error("Invalid email or password");
			} else if (await _res.validPassword(password, _res.password) === false) {
				throw new Error("Invalid email or password");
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
			const { email, password, name } = req.body;
			const _res = await User.create(
				{ email, password, name },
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
