const { Op } = require("sequelize");
const { Item, Upload, Order, sequelize } = require("../models");
const { getPagination, getPagingData, modelIncludes } = require("../utils");

class OrderController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, sort, direction, populate, filters, buyerId} = req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (sort && direction) {
				order = [...order, [sort, direction]];
			}

			const include = modelIncludes(populate, sequelize, filters);

			if (buyerId) {
				where = {
					...where,
					UserId: buyerId
				}
			}

			const users = await Order.findAndCountAll({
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

	static async createOrder(req, res) {
		const t = await sequelize.transaction();

		try {
			const { userId, itemId, price, statusPayment } = req.body;

			const obj = {
				UserId: userId,
				ItemId: itemId,
				price,
				statusPayment,
			};

			const _res = await Order.create(obj, { transaction: t });
			await t.commit();
			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = OrderController