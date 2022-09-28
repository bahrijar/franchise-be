const getPagination = (page, pageSize) => {
	const limit = pageSize ? parseInt(pageSize) : 10;
	const offset =
		page && parseInt(page) === 1 ? 0 : parseInt(page) * limit - limit;

	return { limit, offset: offset || 0 };
};

const getPagingData = (data, page, pageSize) => {
	const { count, rows } = data;
	const currentPage = page ? parseInt(page) : 1;
	const totalPages = Math.ceil(count / pageSize);

	return {
		message: "OK",
		data: rows,
		meta: {
			pagination: {
				page: currentPage,
				pageSize,
				totalPages,
				total: count,
			},
		},
	};
};

const modelIncludes = (populate, sequelize, filters = null) => {
	if (populate) {
		const include = populate.split(",").map((x) => {
			let includes = [];
			let model = x;
			let where = {};

			if (model.includes(".")) {
				model.split(".").forEach((y, idx) => {
					if (idx === 0) {
						model = y;
					} else {
						console.log(y, '@ysoa');
						includes.push({
							model: sequelize.models[y],
						});
					}
				});
			}

			let resObj = {
				model: sequelize.models[model],
				include: includes
			};

			if (filters && filters[model] !== undefined) {
				resObj = {
					...resObj,
					where: filters[model]
				}
			}

			return resObj
		});
		return include;
	} else {
		return [];
	}
};

const generateUID = () => {
	var firstPart = (Math.random() * 46656) | 0;
	var secondPart = (Math.random() * 46656) | 0;
	firstPart = ("000" + firstPart.toString(36)).slice(-3);
	secondPart = ("000" + secondPart.toString(36)).slice(-3);
	return firstPart + secondPart;
};

const convertToSlug = (text) => {
	return (
		text
			.toLowerCase()
			.replace(/ /g, "-")
			.replace(/[^\w-]+/g, "") +
		"-" +
		new Date().getTime()
	);
};

module.exports = {
	getPagination,
	getPagingData,
	modelIncludes,
	convertToSlug,
	generateUID,
};
