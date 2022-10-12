const { Op } = require("sequelize");
const { Item, Order, Brand, User, sequelize } = require("../models");
const moment = require("moment");
class ReportController {
	static async dashboardSeller(req, res) {
		const t = await sequelize.transaction();

		try {
			if (req.currentUser === null) {
				throw new Error("Invalid bearer token");
			}

			if (req.currentUser.role !== "seller") {
				throw new Error("Invalid authrization");
			}

			const products = await Item.findAll({
				where: { UserId: req.currentUser.id },
				transaction: t,
			});

			const orders = await Order.findAll({
				include: [
					{
						model: Item,
						where: {
							UserId: req.currentUser.id,
						},
					},
				],
				transaction: t,
			});

			const user = await User.findOne({
				where: { id: req.currentUser.id },
				transaction: t,
			});

			await t.commit();

			res.status(200).json({
				message: "OK",
				data: {
					totalProducts: products.length,
					totalOrders: orders.length,
					totalIncome: user.balance,
				},
			});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async dashboardAdmin(req, res) {
		const t = await sequelize.transaction();

		try {
			const users = await User.findAll({
				transaction: t,
			});

			const products = await Item.findAll({
				transaction: t,
			});

			const orders = await Order.findAll({
				transaction: t,
			});

			const brands = await Brand.findAll({
				transaction: t,
			});

			await t.commit();

			res.status(200).json({
				message: "OK",
				data: {
					totalUsers: users.length,
					totalProducts: products.length,
					totalOrders: orders.length,
					totalBrand: brands.length,
				},
			});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async statisticOrder(req, res) {
		const t = await sequelize.transaction();

		try {
			const { groupBy } = req.query;

			let attributes = [];
			let group = [];
			let where = {};

			if (groupBy === "allyear") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"y",
					],
					[sequelize.fn("date_trunc", "year", sequelize.col("createdAt")), "x"],
					[sequelize.literal(`COUNT(*)`), "totalData"],
				];
				group = ["x"];
				where = {
					status: {
						[Op.eq]: "Terdaftar",
					},
				};
			}

			if (groupBy === "thisYear") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"y",
					],
					[
						sequelize.fn("date_trunc", "month", sequelize.col("createdAt")),
						"x",
					],
					[sequelize.literal(`COUNT(*)`), "totalData"],
				];
				group = ["x"];
				where = {
					[Op.and]: {
						createdAt: {
							[Op.gte]: moment().utcOffset(0).startOf("year"),
							[Op.lte]: moment().utcOffset(0).endOf("year"),
						},
						status: {
							[Op.eq]: "Terdaftar",
						},
					},
				};
			}

			if (groupBy === "thisMonth") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"y",
					],
					[sequelize.fn("date_trunc", "day", sequelize.col("createdAt")), "x"],
					[sequelize.literal(`COUNT(*)`), "totalData"],
				];
				group = ["x"];
				where = {
					[Op.and]: {
						createdAt: {
							[Op.gte]: moment().utcOffset(0).startOf("month"),
							[Op.lte]: moment().utcOffset(0).endOf("month"),
						},
						status: {
							[Op.eq]: "Terdaftar",
						},
					},
				};
			}

			if (groupBy === "today") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"totalOrder",
					],
					[sequelize.fn("date_trunc", "hour", sequelize.col("createdAt")), "x"],
					[sequelize.literal(`COUNT(*)`), "totalData"],
				];
				group = ["x"];
				where = {
					[Op.and]: {
						createdAt: {
							[Op.gte]: moment().utcOffset(0).startOf("day"),
							[Op.lte]: moment().utcOffset(0).endOf("day"),
						},
						status: {
							[Op.eq]: "Terdaftar",
						},
					},
				};
			}

			const statisticOrders = await Order.findAll({
				attributes: attributes,
				group: group,
				order: [[sequelize.literal("x"), "ASC"]],
				where: where,
				transaction: t,
			});

			await t.commit();

			res.status(200).json({
				message: "OK",
				data: statisticOrders,
			});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async statisticOrderSeller(req, res) {
		const t = await sequelize.transaction();

		try {
			const { groupBy } = req.query;

			if (req.currentUser === null) {
				throw new Error("Invalid bearer token");
			}

			if (req.currentUser.role !== "seller") {
				throw new Error("Invalid authrization");
			}

			let attributes = [];
			let group = [];
			let where = {};

			if (groupBy === "allyear") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"totalOrder",
					],
					[sequelize.fn("date_trunc", "year", sequelize.col("createdAt")), "x"],
					[sequelize.literal(`COUNT(*)`), "y"],
				];
				group = ["x"];
				where = {
					status: {
						[Op.eq]: "Terdaftar",
					},
				};
			}

			if (groupBy === "thisYear") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"y",
					],
					[
						sequelize.fn(
							"date_trunc",
							"month",
							sequelize.col("Order.createdAt")
						),
						"x",
					],
					[sequelize.literal(`COUNT(*)`), "totalData"],
				];
				group = ["x"];
				where = {
					[Op.and]: {
						createdAt: {
							[Op.gte]: moment().utcOffset(0).startOf("year"),
							[Op.lte]: moment().utcOffset(0).endOf("year"),
						},
						status: {
							[Op.eq]: "Terdaftar",
						},
					},
				};
			}

			if (groupBy === "thisMonth") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"y",
					],
					[
						sequelize.fn("date_trunc", "day", sequelize.col("Order.createdAt")),
						"x",
					],
					[sequelize.literal(`COUNT(*)`), "totalData"],
				];
				group = ["x"];
				where = {
					[Op.and]: {
						createdAt: {
							[Op.gte]: moment().utcOffset(0).startOf("month"),
							[Op.lte]: moment().utcOffset(0).endOf("month"),
						},
						status: {
							[Op.eq]: "Terdaftar",
						},
					},
				};
			}

			if (groupBy === "today") {
				attributes = [
					[
						sequelize.literal(`SUM("Order"."price" + "Order"."fee")`),
						"y",
					],
					[
						sequelize.fn(
							"date_trunc",
							"hour",
							sequelize.col("Order.createdAt")
						),
						"x",
					],
					[sequelize.literal(`COUNT(*)`), "totalData"],
				];
				group = ["x"];
				where = {
					[Op.and]: {
						createdAt: {
							[Op.gte]: moment().utcOffset(0).startOf("day"),
							[Op.lte]: moment().utcOffset(0).endOf("day"),
						},
						status: {
							[Op.eq]: "Terdaftar",
						},
					},
				};
			}

			const statisticOrders = await Order.findAll({
				include: [
					{
						model: Item,
						attributes: [],
					},
				],
				attributes: attributes,
				group: group,
				order: [[sequelize.literal("x"), "ASC"]],
				where: [
					where,
					sequelize.where(sequelize.col(`Item.UserId`), {
						[Op.eq]: req.currentUser.id,
					}),
				],
				transaction: t,
			});

			await t.commit();

			res.status(200).json({
				message: "OK",
				data: statisticOrders,
			});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = ReportController;
