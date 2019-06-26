const nodemailer = require("nodemailer");

const Logger = require("./Logger");

const SENDER_ADDRESS = "no-reply@glencoe.hochschule-trier.de";

const smtp = nodemailer.createTransport({	// TODO: config file
	host: "smtp.mailtrap.io",
	port: 2525,
	auth: {
		user: "a615ec167baa48",
		pass: "25001944dd6568"
	}
});

exports.sendConfirmationMail = function (request, to, activationCode) {
	smtp.sendMail({
		from: SENDER_ADDRESS,
		to,
		subject: "Glencoe: Activate your account",
		text: `Welcome to Glencoe!\n\nFollow this link to confirm your e-mail address and activate your account:\n${request.headers.origin}/webapp/#!activate/${encodeURI(to)}/${activationCode}\n\nLegal information and privacy policy:\n${request.headers.origin}/webapp/md/LEGAL`,
	}, error => {
		if (error) {
			Logger.error(`Unable to send confirmation mail: ${error.message}`);
		}
	});
};
