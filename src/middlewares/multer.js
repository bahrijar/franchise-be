const multer = require("multer");

const storageAvatar = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, "./xuploads/");
	},
});

const storageItem = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, "./yuploads/");
	},
});

const destAvatar = multer({ storage: storageAvatar });
const destStorageItem = multer({ storage: storageItem });

module.exports = { destAvatar, destStorageItem };
