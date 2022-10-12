const { Op } = require("sequelize");
const { Upload, sequelize, Sequelize, Banner } = require("../models");
const { getPagination, getPagingData, modelIncludes } = require("../utils");
const moment = require("moment");

class BannerController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, sort, direction, populate, filters, isLive } =
				req.query;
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
							console.log(
								filters[key][nestedKey] === String(null)
							);
							if (filters[key][nestedKey] !== String(null)) {
								filterCols.push(
									sequelize.where(
										sequelize.cast(
											sequelize.col(`Banner.${nestedKey}`),
											"varchar"
										),
										{ [Op.iLike]: `%${filters[key][nestedKey]}%` }
									)
								);
							} else {
								filterCols.push(
									sequelize.where(
										sequelize.cast(
											sequelize.col(`Banner.${nestedKey}`),
											"varchar"
										),
										{ [Op.eq]: null }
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

			if (isLive === String(true)) {
				let dateNow = moment().utcOffset(0);
				dateNow.set({ hour: 0, minute: 0, second: 0, millisecond: 0 });
				console.log(where);
				where = {
					...where,
					[Op.and]: {
						...where[Op.and],
						startDate: {
							[Op.lte]: dateNow.toISOString(),
						},
						endDate: {
							[Op.gte]: dateNow.toISOString(),
						},
						publishedAt: {
							[Op.ne]: null,
						},
					},
				};
			}

			const include = modelIncludes(populate, sequelize, filters);

			const banners = await Banner.findAndCountAll({
				include: include,
				where,
				limit,
				offset,
				order,
			});

			const _res = getPagingData(banners, page, limit);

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

			const _res = await Banner.findOne({
				where: { id },
				include: include,
			});
			if (_res !== null) {
				res.status(200).json({ message: "OK", data: _res });
			} else {
				throw new Error("Banner not found");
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

			if (!data.hasOwnProperty("requestedSeller")) {
				data = {
					...data,
					publishedAt: Date.now(),
				};
			}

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

			const _res = await Banner.create(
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

			const banner = await Banner.findOne({ where: { id }, transaction: t });

			if (req.file) {
				const checkFileExist = await Upload.findOne({
					where: { id: banner.imageId },
					transaction: t,
				});

				if (banner.imageId !== null) {
					if (checkFileExist) {
						await Upload.update(
							{
								path: req.file.path.replace(/\\/g, "/"),
								filename: req.file.filename,
							},
							{
								where: {
									id: banner.imageId,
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

			const _res = await Banner.update(data, {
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
			const _res = await Banner.destroy({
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

module.exports = BannerController;
