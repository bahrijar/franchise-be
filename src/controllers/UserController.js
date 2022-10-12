const { Op } = require("sequelize");
const { User, Brand, Upload, Item, sequelize } = require("../models");
const {
	getPagination,
	getPagingData,
	modelIncludes,
	convertToSlug,
} = require("../utils");

const jwt = require("jsonwebtoken");

class UserController {
	static async login(req, res) {
		const t = await sequelize.transaction();

		try {
			const { email, password } = req.body;
			const _res = await User.findOne({
				include: [Upload],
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
				const accessToken = jwt.sign(
					{
						id: _res.id,
						role: _res.role,
					},
					process.env.ACCESS_TOKEN_SECRET
				);
				await t.commit();
				res.status(200).json({
					message: "OK",
					jwt: accessToken,
					data: {
						id: _res.id,
						name: _res.name,
						email: _res.email,
						phoneNumber: _res.phoneNumber,
						role: _res.role,
						createdAt: _res.createdAt,
						updatedAt: _res.updatedAt,
					},
				});
			}
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async register(req, res) {
		const t = await sequelize.transaction();
		try {
			const { email, password, name, role, phoneNumber, legal_number } =
				req.body;

			let { brand } = req.body;

			const _res = await User.create(
				{ email, password, name, role, phoneNumber, legal_number },
				{ transaction: t }
			);

			const accessToken = jwt.sign(
				{
					id: _res.id,
					role: _res.role,
				},
				process.env.ACCESS_TOKEN_SECRET
			);

			if (role === "seller") {
				const _resBrand = await Brand.create(
					{ ...brand, UserId: _res.id, slug: convertToSlug(brand.name) },
					{ transaction: t }
				);
				brand = {
					...brand,
					..._resBrand.dataValues,
				};
			}

			await t.commit();
			res.status(200).json({
				message: "OK",
				jwt: accessToken,
				data: role === "seller" ? { ..._res.dataValues, Brand: brand } : _res,
			});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async findAll(req, res) {
		try {
			const { page, pageSize, filters, sort, direction, populate } = req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (sort && direction) {
				order = [...order, [...sort.split("."), direction]];
			}

			// col ini dibuat untuk filter ke table parent, dalam hal ini adalah Order
			if (filters && filters.hasOwnProperty("col")) {
				let filterCols = [];
				for (const key in filters) {
					if (key === "col") {
						for (const nestedKey in filters[key]) {
							filterCols.push(
								sequelize.where(
									sequelize.cast(sequelize.col(`User.${nestedKey}`), "varchar"),
									{ [Op.iLike]: `%${filters[key][nestedKey]}%` }
								)
							);
						}
					}
				}

				where = {
					...where,
					[Op.or]: filterCols,
				};
			}

			const include = modelIncludes(populate, sequelize, filters);

			const users = await User.findAndCountAll({
				include: include,
				attributes: { exclude: ["password"] },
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
				attributes: { exclude: ["password"] },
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
		console.log("@@@@@@@@@@@ REQ FILE UPDATE", req.file);
		// console.log("@@@@@@@@@@@ REQ DATA UPDATE", data);
		// console.log("@@@@@@@@@@@ REQ", req);

		const t = await sequelize.transaction();
		try {
			const { id } = req.params;
			let { data } = req.body;

			data = JSON.parse(data);

			await User.findOne({
				where: { id },
			})
				.then(async (result) => {
					if (req.file) {
						if (result.imageId !== null) {
							await Upload.update(
								{
									path: req.file.path.replace(/\\/g, "/"),
									filename: req.file.filename,
								},
								{
									where: {
										id: result.imageId,
									},
									transaction: t,
								}
							);
						} else {
							const _resUpload = await Upload.create(
								{
									path: req.file.path.replace(/\\/g, "/"),
									filename: req.file.filename,
								},
								{ transaction: t }
							);
							data = {
								...data,
								imageId: _resUpload.id,
							};
						}
					}
					const _res = await User.update(data, {
						where: { id },
						transaction: t,
					});

					await t.commit();
					res.status(200).json({
						message: "OK",
						data: _res,
					});
				})
				.catch((err) => {
					throw new Error(err);
				});
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = UserController;
