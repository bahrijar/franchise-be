const ORDER_STATUS = {
  pending: "Menunggu Pembayaran",
  settlement: "Pengajuan Diproses",
  cancel: "Dibatalkan",
  expired: "Kedaluwarsa",
  registered: "Terdaftar"
}

const PLATFORM_BALANCE = 0;

const WITHDRAW_STATUS = {
  process: "Pengajuan Diproses",
  failed: "Gagal",
  success: "Berhasil"
}

module.exports = {
	ORDER_STATUS,
	WITHDRAW_STATUS,
	PLATFORM_BALANCE,
};