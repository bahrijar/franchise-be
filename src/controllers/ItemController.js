const { Op } = require("sequelize");
const { Item, sequelize } = require("../models");

class ItemController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, q, sort, direction } = req.query;
			const { limit, offset } = ItemController.getPagination(page, pageSize);

			const where = {};

			if (q) {
				where = {
					...where,
					[Op.or]: {
						name: { [Op.iLike]: `%${search}%` },
						"$Brand.name$": { [Op.iLike]: `%${search}%` },
					},
				};
			}

			const items = await Item.findAndCountAll({
				where,
				limit,
				offset,
			});

			const _res = ItemController.getPagingData(items, page, limit);

			res.status(200).json(_res);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}
	static async findOne(req, res) {}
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
	static async update(req, res) {}
	static async delete(req, res) {}

	static getPagination(page, pageSize) {
		const limit = pageSize ? parseInt(pageSize) : 5;
		const offset =
			page && parseInt(page) === 1 ? 0 : parseInt(page) * limit - limit;

		return { limit, offset: offset || 0 };
	}

	static getPagingData(data, page, pageSize) {
		const { count, rows } = data;
		const currentPage = page ? parseInt(page) : 1;
		const totalPages = Math.ceil(count / pageSize);

		return {
			message: "OK",
			data: rows,
			meta: {
				pagination: {
					page: currentPage,
					pageSize,
					totalPages,
					total: count,
				},
			},
		};
	}
}

module.exports = ItemController;
