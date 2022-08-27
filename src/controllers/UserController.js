const { Op } = require("sequelize");
const { User, Brand, Upload, Item, sequelize } = require("../models");
const { getPagination, getPagingData, modelIncludes, convertToSlug } = require("../utils");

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
			} else if (
				(await _res.validPassword(password, _res.password)) === false
			) {
				throw new Error("Invalid email or password");
			} else {
				if (_res.role === "seller") {
					const _resBrand = await Brand.findOne({
						include: [Upload],
						where: { UserId: _res.id },
						transaction: t,
					});
					t.commit();
					res.status(200).json({
						message: "OK",
						data: { ..._res.dataValues, Brand: _resBrand },
					});
				} else {
					t.commit();
					res.status(200).json({ message: "OK", data: _res });
				}
			}
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async register(req, res) {
		const t = await sequelize.transaction();
		try {
			const { email, password, name, role } = req.body;

			let { brand } = req.body;

			const _res = await User.create(
				{ email, password, name, role },
				{ transaction: t }
			);

			if (role === "seller") {
				const _resBrand = await Brand.create({ ...brand, UserId: _res.id, slug: convertToSlug(brand.name) }, { transaction: t });
				brand = {
					...brand,
					..._resBrand.dataValues
				}
			}

			await t.commit();
			res.status(200).json({
				message: "OK",
				data: role === "seller" ? { ..._res.dataValues, Brand: brand } : _res,
			});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async findAll(req, res) {
		try {
			const { page, pageSize, q, sort, direction, populate } = req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (q) {
				where = {
					...where,
					[Op.and]: [
						{
							[Op.or]: {
								name: { [Op.iLike]: `%${search}%` },
							},
						},
					],
				};
			}

			if (sort && direction) {
				order = [...order, [sort, direction]];
			}

			const include = modelIncludes(populate, sequelize);

			const users = await User.findAndCountAll({
				include: include,
				where,
				limit,
				offset,
				order,
			});

			const _res = getPagingData(users, page, limit);

			res.status(200).json(_res);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async findOne(req, res) {
		try {
			const { id } = req.params;
			const { populate } = req.query;

			const include = modelIncludes(populate, sequelize);

			const _res = await User.findOne({
				include: include,
				where: { id },
			});

			if (_res !== null) {
				res.status(200).json({ message: "OK", data: _res });
			} else {
				throw new Error("User not found");
			}
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async update(req, res) {
		const t = await sequelize.transaction();
		try {
			const { id } = req.params;
			const { email, name } = req.body;

			const _res = await User.update(
				{ email, name },
				{ where: { id }, transaction: t }
			);

			await t.commit();
			res.status(200).json({
				message: "OK",
				data: _res,
			});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = UserController;
