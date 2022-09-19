const bcrypt = require('bcrypt');
const saltRound = 5

const encryptData = data => {
  return bcrypt.hashSync(data, saltRound);
}

const decryptData = (data, hash) => {
  return bcrypt.compareSync(data, hash);
}

module.exports = {
  encryptData, decryptData
}