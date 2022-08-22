const { Op } = require("sequelize");
const { Brand, Upload, sequelize } = require("../models");
const { getPagination, getPagingData } = require("../utils");

class BrandController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, q, sort, direction, populate } = req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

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
				order = [...order, [sort, direction]];
			}

			const brands = await Brand.findAndCountAll({
				include: populate && populate.split(",").map((x) => sequelize.models[x]),
				where,
				limit,
				offset,
				order,
			});

			const _res = getPagingData(brands, page, limit);

			res.status(200).json(_res);
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async findOne(req, res) {
		try {
			const { id } = req.params;
			const _res = await Brand.findOne({ where: { id } });

			if (_res !== null) {
				res.status(200).json({ message: "OK", data: _res });
			} else {
				throw new Error("Brand not found");
			}
		} catch (error) {
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async create(req, res) {
		const t = await sequelize.transaction();
		try {
			const { data } = req.body;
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

			const _res = await Brand.create(
				{ ...JSON.parse(data), imageId },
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
			const { data } = req.body;

			const obj = {
				...data,
			};

			if (req.file) {
				obj = {
					...obj,
					image: req.file.path.replace(/\\/g, "/"),
				};
			}

			const _res = await Brand.update(obj, {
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
			const _res = await Brand.destroy({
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

module.exports = BrandController;
