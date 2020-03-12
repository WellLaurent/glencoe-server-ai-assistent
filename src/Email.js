const nodemailer = require("nodemailer");

const Logger = require("./Logger");

let smtp = null;
let from = null;

exports.setup = function (configuration) {
	let options = {
		host: configuration.host,
		port: configuration.port
	};

	if (configuration.username && configuration.password) {
		options.auth = {
			user: configuration.username,
			pass: configuration.password
		};
	}

	smtp = nodemailer.createTransport(options);

	from = configuration.from;
};
// TODO
exports.sendActivateAccountLink = function (request, to, activationCode) {
	send(request, to, "Activate your account", `Welcome to Glencoe!\n\nFollow this link to confirm your e-mail address and activate your account:\n${request.headers.origin}/webapp/#!activateAccount/${encodeURI(to)}/${activationCode}`);
};

exports.sendResetPasswordLink = function (request, to, securityCode) {
	send(request, to, "Reset your password", `You have requested to reset your password.\n\nFollow this link to reset your password:\n${request.headers.origin}/webapp/#!resetPassword/${encodeURI(to)}/${securityCode}`);
};

function send(request, to, subject, text) {
	if (smtp && from) {
		smtp.sendMail({
			from,
			to,
			subject: `Glencoe: ${subject}`,
			text: `${text}${buildSignature(request)}`
		}, error => {
			if (error) {
				Logger.error(`Unable to send mail: ${error.message}`);
			}
		});
	}
}

function buildSignature(request) {
	return `\n\n-----\nGlencoe\n\nTrier University of Applied Sciences\nDepartment of Computer Science\nSchneidershof · 54293 Trier · Germany\n\nLegal information and privacy policy:\n${request.headers.origin}/webapp/md/LEGAL`;
}
