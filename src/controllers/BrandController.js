const { Op } = require("sequelize");
const { Brand, Upload, User, BrandWishlist, sequelize } = require("../models");
const {
	getPagination,
	getPagingData,
	modelIncludes,
	convertToSlug,
} = require("../utils");

class BrandController {
	static async findAll(req, res) {
		try {
			const { page, pageSize, q, sort, direction, populate, userId } =
				req.query;
			const { limit, offset } = getPagination(page, pageSize);

			let where = {};
			let order = [];

			if (q) {
				where = {
					...where,
					[Op.and]: [
						{
							[Op.or]: {
								name: { [Op.iLike]: `%${q}%` },
							},
						},
					],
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

			const include = modelIncludes(populate, sequelize);

			const brands = await Brand.findAndCountAll({
				include: include,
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
		const t = await sequelize.transaction();
		try {
			const { id } = req.params;
			const { populate } = req.query;

			const include = modelIncludes(populate, sequelize);

			const _res = await Brand.findOne({
				include: include,
				where: {
					id,
				},
				transaction: t,
			});

			if (req.currentUser) {
				const _resWishlist = await BrandWishlist.findOne({
					where: {
						BrandId: _res.id,
						UserId: req.currentUser.id,
					},
					transaction: t,
				});

				_res.dataValues.currentUserLiked = _resWishlist?.isLiked || false;
			}

			if (_res !== null) {
				res.status(200).json({ message: "OK", data: _res });
				await t.commit();
			} else {
				throw new Error("Brand not found");
			}
		} catch (error) {
			await t.rollback();
			res.status(500).json({ message: error.message, data: null });
		}
	}

	static async findOneWithSlug(req, res) {
		try {
			const { slug } = req.params;
			const { populate } = req.query;

			let where = {};

			const include = modelIncludes(populate, sequelize);

			const _res = await Brand.findOne({
				include: include,
				where: { slug },
			});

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

			const _res = await Brand.create(
				{
					...data,
					imageId: _resUpload.id,
					slug: convertToSlug(data.name),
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

			const brand = await Brand.findOne({ where: { id } });

			if (data.hasOwnProperty("name")) {
				if (data.name !== brand.name) {
					data = {
						...data,
						slug: convertToSlug(data.name),
					};
				}
			}

			if (data.hasOwnProperty("legal_number")) {
				await User.update(
					{ legal_number: data.legal_number },
					{ where: { id: brand.UserId }, transaction: t }
				);
			}

			if (req.file) {
				if (brand.imageId !== null) {
					await Upload.update(
						{
							path: req.file.path.replace(/\\/g, "/"),
							filename: req.file.filename,
						},
						{
							where: {
								id: brand.imageId,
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

			const _res = await Brand.update(
				{ ...data },
				{
					where: { id },
					transaction: t,
				}
			);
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
