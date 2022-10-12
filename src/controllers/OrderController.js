const { Op } = require("sequelize");
const midtransClient = require("midtrans-client");
const { vaReqPayload, eWalletPayload } = require("../utils/payload");
const {
	Item,
	Upload,
	Order,
	Brand,
	User,
	GlobalSetting,
	sequelize,
} = require("../models");
const { getPagination, getPagingData, modelIncludes } = require("../utils");
const {
	PAYMENT_GATEWAY_METHODS,
	MIDTRANS_VA_CHARGE,
} = require("../constants/midtrans");
const { ORDER_STATUS, PLATFORM_BALANCE } = require("../constants/global");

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
				order = [...order, [...sort.split("."), direction]];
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

			// col ini dibuat untuk filter ke table parent, dalam hal ini adalah Order
			if (filters && filters.hasOwnProperty("col")) {
				let filterCols = [];
				for (const key in filters) {
					if (key === "col") {
						for (const nestedKey in filters[key]) {
							filterCols.push(
								sequelize.where(
									sequelize.cast(
										sequelize.col(`Order.${nestedKey}`),
										"varchar"
									),
									{ [Op.iLike]: `%${filters[key][nestedKey]}%` }
								)
							);
						}
					}
				}

				where = {
					...where,
					[Op.and]: filterCols,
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
					"fee",
					"statusPayment",
					"status",
					"trxId",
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
		const t = await sequelize.transaction();
		try {
			const { populate } = req.query;
			const { id } = req.params;

			let includes = [];

			if (populate === "*") {
				includes = [
					{
						model: Item,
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
					},
				];
			} else {
				includes = modelIncludes(populate, sequelize);
			}

			const _res = await Order.findOne({
				where: { id },
				attributes: [
					"id",
					"UserId",
					"ItemId",
					"trxId",
					"price",
					"fee",
					"statusPayment",
					"status",
					"createdAt",
					"updatedAt",
				],
				include: includes,
				transaction: t,
			});

			const logs = await apiClient.transaction.status(_res.trxId);

			if (_res !== null) {
				await t.commit();
				res
					.status(200)
					.json({ message: "OK", data: { ..._res.dataValues, logs } });
			} else {
				throw new Error("Order not found");
			}
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async createOrder(req, res) {
		const t = await sequelize.transaction();

		try {
			let resPg;
			const {
				userId,
				itemId,
				price,
				statusPayment,
				paymentMethod,
				paymentChannel,
				fee,
			} = req.body;

			const obj = {
				UserId: userId,
				ItemId: itemId,
				price,
				fee,
				statusPayment,
			};

			const totalPrice = parseInt(price || 0) + parseInt(fee || 0);

			switch (paymentMethod) {
				case PAYMENT_GATEWAY_METHODS.QRIS:
					resPg = await coreApi.charge(
						eWalletPayload(totalPrice, paymentChannel)
					);
					break;
				case PAYMENT_GATEWAY_METHODS.BANK_TRANSFER:
					resPg = await coreApi.charge(
						vaReqPayload(totalPrice, paymentChannel)
					);
					break;
				default:
					throw new Error("Invalid payment method");
			}

			const _res = await Order.create(
				{
					...obj,
					trxId: resPg.order_id,
				},
				{ transaction: t }
			);
			await t.commit();
			res
				.status(200)
				.json({ message: "OK", data: { ..._res.dataValues, logs: resPg } });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async updateOrder(req, res) {
		const t = await sequelize.transaction();

		try {
			let _res;
			const { id } = req.params;
			const { status } = req.body;

			const order = await Order.findOne({
				attributes: [
					"id",
					"UserId",
					"ItemId",
					"trxId",
					"price",
					"fee",
					"status",
				],
				include: [Item],
				where: { id },
				transaction: t,
			});

			console.log(order, "@orderr");

			const sellerId = order.Item.UserId;
			const buyerId = order.UserId;

			const seller = await User.findOne({
				where: { id: sellerId },
				transaction: t,
			});
			const buyer = await User.findOne({
				where: { id: buyerId },
				transaction: t,
			});

			if (
				status === ORDER_STATUS.registered &&
				order.status === ORDER_STATUS.settlement
			) {
				_res = await Order.update(
					{ status: ORDER_STATUS.registered },
					{ where: { id }, transaction: t }
				);
				await User.update(
					{
						balance: parseInt(seller.balance) + parseInt(order.price),
					},
					{ where: { id: seller.id }, transaction: t }
				);
			}
			if (
				status === ORDER_STATUS.cancel &&
				order.status === ORDER_STATUS.settlement
			) {
				_res = await Order.update(
					{ status: ORDER_STATUS.cancel },
					{ where: { id }, transaction: t }
				);
				await User.update(
					{
						balance: parseInt(buyer.balance) + parseInt(order.price),
					},
					{ where: { id: buyer.id }, transaction: t }
				);
			}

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

	static async orderCallback(req, res) {
		const t = await sequelize.transaction();
		try {
			const notificationJson = req.body;
			const _resCallback = await coreApi.transaction.notification(
				notificationJson
			);

			let globalSetting = await GlobalSetting.findAll({
				attributes: ["id", "midtrans_fee", "platform_balance"],
			});

			if (globalSetting.length === 0) {
				globalSetting = await GlobalSetting.create(
					{
						platform_balance: PLATFORM_BALANCE,
						midtrans_fee: MIDTRANS_VA_CHARGE,
					},
					{
						transaction: t,
					}
				);
			} else {
				globalSetting = globalSetting[0];
			}

			const order = await Order.findOne({
				attributes: [
					"id",
					"UserId",
					"ItemId",
					"trxId",
					"price",
					"fee",
					"status",
				],
				include: [User],
				where: { trxId: _resCallback.order_id },
				transaction: t,
			});

			let resOrder = null;

			// FEE gabungan antara fee midtrans + fee buka franchise

			switch (_resCallback.transaction_status) {
				case "settlement":
					if (
						order.status !== ORDER_STATUS.cancel ||
						order.status !== ORDER_STATUS.expired ||
						order.status !== ORDER_STATUS.settlement
					) {
						resOrder = await Order.update(
							{ status: ORDER_STATUS.settlement },
							{ where: { trxId: _resCallback.order_id }, transaction: t }
						);
						await GlobalSetting.update(
							{
								platform_balance:
									parseInt(globalSetting.platform_balance) +
									parseInt(order.price) +
									parseInt(order.fee),
							},
							{ where: { id: globalSetting.id }, transaction: t }
						);
					}
					break;
				case "pending":
					resOrder = await Order.update(
						{ status: ORDER_STATUS.pending },
						{ where: { trxId: _resCallback.order_id }, transaction: t }
					);
					break;
				// When time is expired
				case "expire":
					resOrder = await Order.update(
						{ status: ORDER_STATUS.expired },
						{ where: { trxId: _resCallback.order_id }, transaction: t }
					);
					break;
				// Cancel when pending
				case "cancel":
					resOrder = await Order.update(
						{ status: ORDER_STATUS.cancel },
						{ where: { trxId: _resCallback.order_id }, transaction: t }
					);
					break;
				default:
					break;
			}
			await t.commit();
			res.status(200).json({ message: "OK", data: resOrder });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = OrderController;
