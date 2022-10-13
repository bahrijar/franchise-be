const { Op } = require("sequelize");
const { WITHDRAW_STATUS } = require("../constants/global");
const {
	Upload,
	User,
	Withdraw,
	GlobalSetting,
	sequelize,
} = require("../models");
const {
	getPagination,
	getPagingData,
	modelIncludes,
	convertToSlug,
	generateUID,
} = require("../utils");

class WithdrawController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, sort, direction, populate, filters } = req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (filters && filters.hasOwnProperty("col")) {
				let filterCols = [];
				for (const key in filters) {
					if (key === "col") {
						for (const nestedKey in filters[key]) {
							if (filters[key][nestedKey] === String(null)) {
								filterCols.push(
									sequelize.where(
										sequelize.cast(
											sequelize.col(`Withdraw.${nestedKey}`),
											"varchar"
										),
										{ [Op.eq]: null }
									)
								);
							} else if (isNaN(filters[key][nestedKey])) {
								filterCols.push(
									sequelize.where(
										sequelize.cast(
											sequelize.col(`Withdraw.${nestedKey}`),
											"varchar"
										),
										{ [Op.iLike]: `%${filters[key][nestedKey]}%` }
									)
								);
							} else {
								filterCols.push(
									sequelize.where(
										sequelize.cast(
											sequelize.col(`Withdraw.${nestedKey}`),
											"varchar"
										),
										{ [Op.eq]: filters[key][nestedKey] }
									)
								);
							}
						}
					}
				}

				where = {
					...where,
					[Op.and]: filterCols,
				};
			}

			if (sort && direction) {
				order = [...order, [...sort.split("."), direction]];
			}

			const include = modelIncludes(populate, sequelize, filters);

			const withdraws = await Withdraw.findAndCountAll({
				include: include,
				where,
				limit,
				offset,
				order,
			});

			const _res = getPagingData(withdraws, page, limit);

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

			const _res = await Withdraw.findOne({
				where: { id },
				include: include,
			});
			if (_res !== null) {
				res.status(200).json({ message: "OK", data: _res });
			} else {
				throw new Error("Withdraw not found");
			}
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}
	static async create(req, res) {
		const t = await sequelize.transaction();
		try {
			if (req.currentUser === null) {
				throw new Error("Invalid bearer token");
			}

			const { amount } = req.body;

			if (isNaN(amount)) {
				throw new Error("Invalid amount, must be an integer");
			}

			const user = await User.findOne({
				where: { id: req.currentUser.id },
				transaction: t,
			});

			const globalSetting = await GlobalSetting.findAll(
				{
					attributes: ["id", "platform_balance"],
				},
				{ transaction: t }
			);

			if (user === null) {
				throw new Error("User not found");
			}

			// Check balance more than amount
			if (user.balance < amount) {
				throw new Error("Insufficient balance");
			}

			if (amount < 50000) {
				throw new Error("Minimal Penarikan Rp 50.000");
			}

			if (user.bank_name === null || user.bank_account === null) {
				throw new Error("Please update your bank account");
			}

			const obj = {
				trxId: `tx-wd_${generateUID()}`,
				amount: parseInt(amount),
				UserId: user.id,
				bankName: user.bank_name,
				bankAccount: user.bank_account,
			};

			// Create withdraw
			const _res = await Withdraw.create(obj, { transaction: t });

			// Potong balance user
			await User.update(
				{ balance: parseInt(user.balance) - parseInt(_res.amount) },
				{ where: { id: _res.UserId }, transaction: t }
			);

			// Potong balance platform
			await GlobalSetting.update(
				{
					platform_balance:
						parseInt(globalSetting[0].platform_balance) - parseInt(_res.amount),
				},
				{ where: { id: globalSetting[0].id }, transaction: t }
			);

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
			if (req.currentUser === null) {
				throw new Error("Invalid bearer token");
			}

			const { id } = req.params;
			let { data } = req.body;

			data = JSON.parse(data);

			const withdraw = await Withdraw.findOne({
				where: { id },
				transaction: t,
			});

			if (withdraw === null) {
				throw new Error("Withdraw not found");
			}

			const isAdmin = await User.findOne({
				where: { id: req.currentUser.id },
				transaction: t,
			});

			if (isAdmin.role !== "admin") {
				throw new Error("Invalid authorization");
			}

			const user = await User.findOne({
				where: { id: withdraw.UserId },
				transaction: t,
			});

			const globalSetting = await GlobalSetting.findAll(
				{
					attributes: ["id", "platform_balance"],
				},
				{ transaction: t }
			);

			let _res;

			if (data.hasOwnProperty("status")) {
				if (
					data.status === WITHDRAW_STATUS.failed &&
					withdraw.status === WITHDRAW_STATUS.process
				) {
					await User.update(
						{ balance: parseInt(user.balance) + parseInt(withdraw.amount) },
						{ where: { id: withdraw.UserId }, transaction: t }
					);

					// Potong balance platform
					await GlobalSetting.update(
						{
							platform_balance:
								parseInt(globalSetting[0].platform_balance) +
								parseInt(withdraw.amount),
						},
						{ where: { id: globalSetting[0].id }, transaction: t }
					);

					_res = await Withdraw.update(
						{
							status: WITHDRAW_STATUS.failed,
							reason: data.reason || null
						},
						{ where: { id: withdraw.id }, transaction: t }
					);
				} else if (
					data.status === WITHDRAW_STATUS.success &&
					withdraw.status === WITHDRAW_STATUS.process
				) {
					let imageId = null;
					if (req.file) {
						const _resUpload = await Upload.create(
							{
								path: req.file.path.replace(/\\/g, "/"),
								filename: req.file.filename,
							},
							{ transaction: t }
						);

						imageId = _resUpload.id;
					}

					_res = await Withdraw.update(
						{
							status: WITHDRAW_STATUS.success,
							imageId: imageId,
						},
						{ where: { id: withdraw.id }, transaction: t }
					);
				} else {
					throw new Error("Withdraw has been processed");
				}
			} else {
				throw new Error("Status cannot be empty");
			}
			await t.commit();
			res.status(200).json({ message: "OK", data: _res });
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = WithdrawController;
