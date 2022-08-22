const { Op } = require("sequelize");
const { Item, Brand, sequelize } = require("../models");
const { getPagination, getPagingData } = require("../utils");

class ItemController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, q, sort, direction, populate, userId } =
				req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (q) {
				where = {
					...where,
					[Op.or]: {
						name: { [Op.iLike]: `%${q}%` },
						"$Brand.name$": { [Op.iLike]: `%${q}%` },
					},
				};
			}

			if (userId) {
				where = {
					...where,
					UserId: userId,
				};
			}

			if (sort && direction) {
				order = [...order, [sort, direction]];
			}

			const items = await Item.findAndCountAll({
				include:
					populate && populate.split(",").map((x) => sequelize.models[x]),
				where,
				limit,
				offset,
				order,
			});

			const _res = getPagingData(items, page, limit);

			res.status(200).json(_res);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async findOne(req, res) {
		try {
			const { populate } = req.query;
			const { id } = req.params;

			const _res = await Item.findOne({
				where: { id },
				include:
					populate && populate.split(",").map((x) => sequelize.models[x]),
			});
			if (_res !== null) {
				res.status(200).json({ message: "OK", data: _res });
			} else {
				throw new Error("Product not found");
			}
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async create(req, res) {
		const t = await sequelize.transaction();
		try {
			const _res = await Item.create(req.body, { transaction: t });
			await t.commit();
			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async update(req, res) {
		const t = await sequelize.transaction();
		try {
			const { id } = req.params;
			const _res = await Item.update(req.body, {
				where: { id },
				transaction: t,
			});
			await t.commit();
			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async delete(req, res) {
		const t = await sequelize.transaction();
		try {
			const { id } = req.params;
			const _res = await Item.destroy({
				where: { id },
				transaction: t,
			});
			await t.commit();
			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = ItemController;
