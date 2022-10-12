const { Op } = require("sequelize");
const { Item, Upload, sequelize, Sequelize, Order } = require("../models");
const { getPagination, getPagingData, modelIncludes } = require("../utils");

class ItemController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, q, sort, direction, populate, userId, filters } =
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
									sequelize.cast(
										sequelize.col(`Item.${nestedKey}`),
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

			const include = modelIncludes(populate, sequelize, filters);

			const items = await Item.findAndCountAll({
				include: include,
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

			const include = modelIncludes(populate, sequelize);

			const _res = await Item.findOne({
				where: { id },
				include: include,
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
			let { data } = req.body;

			data = JSON.parse(data);

			if (!req.file) {
				throw new Error("Image cannot be empty");
			}

			const _resUpload = await Upload.create(
				{
					path: req.file.path.replace(/\\/g, "/"),
					filename: req.file.filename,
				},
				{ transaction: t }
			);

			const _res = await Item.create(
				{
					...data,
					imageId: _resUpload.id,
				},
				{ transaction: t }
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
			const { id } = req.params;
			let { data } = req.body;

			data = JSON.parse(data);

			const item = await Item.findOne({ where: { id }, transaction: t });

			if (req.file) {
				const checkFileExist = await Upload.findOne({
					where: { id: item.imageId },
					transaction: t,
				});

				if (item.imageId !== null) {
					if (checkFileExist) {
						await Upload.update(
							{
								path: req.file.path.replace(/\\/g, "/"),
								filename: req.file.filename,
							},
							{
								where: {
									id: item.imageId,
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

			const _res = await Item.update(data, {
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

	static async findAllMostSold(req, res) {
		try {
			const { page, pageSize, q, sort, direction } =
				req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (req.currentUser) {
				where = {
					...where,
					[Op.and]: [
						{
							UserId: req.currentUser.id,
						},
						sequelize.where(
							Sequelize.literal(
								`(select COUNT(*) FROM "Orders" AS "Order" WHERE "Order"."ItemId" = "Item"."id" AND "Order"."status" = 'Terdaftar')`
							),
							">",
							0
						),
					],
				};
			}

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
				order = [...order, [...sort.split("."), direction]];
			}

			const items = await Item.findAndCountAll({
				where,
				include: [
					{
						model: Order,
						attributes: [],
					},
					Upload,
				],
				attributes: {
					include: [
						[
							Sequelize.literal(
								`(select COUNT(*) FROM "Orders" AS "Order" WHERE "Order"."ItemId" = "Item"."id" AND "Order"."status" = 'Terdaftar')`
							),
							"OrderCount",
						],
					],
				},
				limit,
				offset,
				order: [[sequelize.literal('"OrderCount"'), "DESC"]],
				distinct: true,
			});

			const _res = getPagingData(items, page, limit);
			res.status(200).json(_res);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}
}

module.exports = ItemController;
