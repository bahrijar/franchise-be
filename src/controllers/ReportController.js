const { Op } = require("sequelize");
const { Item, Order, Brand, User, sequelize } = require("../models");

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

			const user = await User.findOne({ where: { id: req.currentUser.id }, transaction: t });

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


}

module.exports = ReportController;
