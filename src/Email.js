const nodemailer = require("nodemailer");

const Logger = require("./Logger");

const smtp = nodemailer.createTransport({	// TODO: import from config file
	host: "smtp.mailtrap.io",
	port: 2525,
	auth: {
		user: "a615ec167baa48",
		pass: "25001944dd6568"
	}
});

exports.sendActivateAccountLink = function (request, to, activationCode) {
	send(request, to, "Activate your account", `Welcome to Glencoe!\n\nFollow this link to confirm your e-mail address and activate your account:\n${request.headers.origin}/webapp/#!activateAccount/${encodeURI(to)}/${activationCode}`);
};

exports.sendResetPasswordLink = function (request, to, securityCode) {
	send(request, to, "Reset your password", `You have requested to reset your password.\n\nFollow this link to reset your password:\n${request.headers.origin}/webapp/#!resetPassword/${encodeURI(to)}/${securityCode}`);
};

function send(request, to, subject, text) {
	smtp.sendMail({
		from: "no-reply@glencoe.hochschule-trier.de",
		to,
		subject: `Glencoe: ${subject}`,
		text: `${text}${buildSignature(request)}`
	}, error => {
		if (error) {
			Logger.error(`Unable to send mail: ${error.message}`);
		}
	});
}

function buildSignature(request) {
	return `\n\n-----\nGlencoe\n\nTrier University of Applied Sciences\nDepartment of Computer Science\nSchneidershof · 54293 Trier · Germany\n\nLegal information and privacy policy:\n${request.headers.origin}/webapp/md/LEGAL`;
}
