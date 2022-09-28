const { generateUID } = require('.');
const { MIDTRANS_VA_BANK_TRANSFER, MIDTRANS_VA_PAYMENT_CHANNEL, MIDTRANS_QRIS_PAYMENT_CHANNEL, MIDTRANS_QRIS } = require("../constants/midtrans");

const vaReqPayload = (amount, paymentChannel) => {
	const payload = {
		payment_type: "bank_transfer",
		transaction_details: {
			order_id: `tx-va_${generateUID()}`,
			gross_amount: amount,
		},
	};
	switch (paymentChannel) {
		case MIDTRANS_VA_PAYMENT_CHANNEL.BCA:
			payload["bank_transfer"] = MIDTRANS_VA_BANK_TRANSFER.VA_BCA;
			break;
		case MIDTRANS_VA_PAYMENT_CHANNEL.BNI:
			payload["bank_transfer"] = MIDTRANS_VA_BANK_TRANSFER.VA_BNI;
			break;
		case MIDTRANS_VA_PAYMENT_CHANNEL.BRI:
			payload["bank_transfer"] = MIDTRANS_VA_BANK_TRANSFER.VA_BRI;
			break;
		case MIDTRANS_VA_PAYMENT_CHANNEL.PERMATA:
			payload["bank_transfer"] = MIDTRANS_VA_BANK_TRANSFER.VA_PERMATA;
			break;
		default:
			throw new Error("Invalid payment channel");
	}
	return payload;
};


const eWalletPayload = (amount, paymentChannel) => {
	const payload = {
		payment_type: "qris",
		transaction_details: {
			order_id: `tx-qris_${generateUID()}`,
			gross_amount: amount,
		},
	};

	switch (paymentChannel) {
		case MIDTRANS_QRIS_PAYMENT_CHANNEL.GOPAY:
			payload["qris"] = MIDTRANS_QRIS.GOPAY;
			break;
		case MIDTRANS_QRIS_PAYMENT_CHANNEL.SHOPEE:
			payload["qris"] = MIDTRANS_QRIS.SHOPEE;
			break;
		default:
			throw new Error("Invalid payment channel");
	}
	return payload;
};


module.exports = {
	vaReqPayload,
	eWalletPayload,
};
