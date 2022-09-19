const { Op } = require("sequelize");
const midtransClient = require("midtrans-client");
const { vaReqPayload, eWalletPayload } = require("../utils/payload");
const { Item, Upload, Order, Brand, User, sequelize } = require("../models");
const { getPagination, getPagingData, modelIncludes } = require("../utils");
const { PAYMENT_GATEWAY_METHODS } = require("../constants/midtrans");

const coreApi = new midtransClient.CoreApi({
	isProduction: false,
	serverKey: process.env.MIDTRANS_SERVER_KEY,
	clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

const apiClient = new midtransClient.Snap({
	isProduction: false,
	serverKey: process.env.MIDTRANS_SERVER_KEY,
	clientKey: process.env.MIDTRANS_CLIENT_KEY,
});

class OrderController {
	static async findAll(req, res) {
		try {
			const {
				page,
				pageSize,
				sort,
				direction,
				populate,
				filters,
				buyerId,
				paranoid,
			} = req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (sort && direction) {
				order = [...order, [sort, direction]];
			}

			let includes = [];

			if (populate === "*") {
				includes = [
					{
						model: Item,
						where:
							filters && filters.hasOwnProperty("Item") ? filters["Item"] : {},
						include: [
							{
								model: Brand,
								include: [Upload],
							},
							User,
							Upload,
						],
					},
					{
						model: User,
						where:
							filters && filters.hasOwnProperty("User") ? filters["User"] : {},
					},
				];
			} else {
				includes = modelIncludes(populate, sequelize, filters);
			}

			if (buyerId) {
				where = {
					...where,
					UserId: buyerId,
				};
			}

			let isParanoid = true;

			if (paranoid && paranoid === "true") {
				isParanoid = true;
			} else if (paranoid && paranoid === "false") {
				isParanoid = false;
			}

			const orders = await Order.findAndCountAll({
				include: includes,
				attributes: [
					"id",
					"UserId",
					"ItemId",
					"price",
					"statusPayment",
					"createdAt",
					"updatedAt",
					"deletedAt",
				],
				where,
				limit,
				offset,
				order,
				paranoid: isParanoid,
			});

			const _res = getPagingData(orders, page, limit);

			res.status(200).json(_res);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async findOne(req, res) {
		try {
			const { populate } = req.query;
			const { id } = req.params;

			const include = modelIncludes(populate, sequelize);

			const _res = await Order.findOne({
				where: { id },
				attributes: [
					"id",
					"UserId",
					"ItemId",
					"price",
					"statusPayment",
					"createdAt",
					"updatedAt",
				],
				include: include,
			});
			if (_res !== null) {
				res.status(200).json({ message: "OK", data: _res });
			} else {
				throw new Error("Order not found");
			}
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

	static async updateOrder(req, res) {
		const t = await sequelize.transaction();

		try {
			const { id } = req.params;
			const { statusPayment } = req.body;

			const obj = {
				statusPayment,
			};

			const _res = await Order.update(obj, { where: { id }, transaction: t });
			await t.commit();
			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async deleteOrder(req, res) {
		const t = await sequelize.transaction();
		try {
			const { id } = req.params;
			const _res = await Order.destroy({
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

	static async payment(req, res) {
		// Create Core API instance
		try {
			let resPg;
			let paymentMethod = "bank_transfer";

			switch (paymentMethod) {
				case PAYMENT_GATEWAY_METHODS.QRIS:
					resPg = await coreApi.charge(eWalletPayload(100000, "gopay"));
					break;
				case PAYMENT_GATEWAY_METHODS.BANK_TRANSFER:
					resPg = await coreApi.charge(vaReqPayload(100000, "bni"));
					break;
				default:
					throw new Error("Invalid payment method");
			}

			res.status(200).json(resPg);

		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async paymentStatus(req, res) {
		// Create Core API instance
		try {
			const data = await apiClient.transaction.status(req.params.id);
			res.status(200).json(data);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async paymentCallback(req, res) {
		
	}
}

module.exports = OrderController;
