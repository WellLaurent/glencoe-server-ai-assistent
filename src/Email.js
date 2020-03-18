const nodemailer = require("nodemailer");

const I18N = require("./I18N");
const Logger = require("./Logger");

let smtp = null;
let from = null;

exports.setup = function (configuration) {
	let options = {
		host: configuration.host,
		port: configuration.port,
	};

	if (configuration.username && configuration.password) {
		options.auth = {
			user: configuration.username,
			pass: configuration.password,
		};
	}

	smtp = nodemailer.createTransport(options);

	from = configuration.from;
};

exports.sendActivateAccountLink = function (request, to, activationCode) {
	send(request, to, I18N.t(request, "ActivationMail.subject"), I18N.t(request, "ActivationMail.text_link", { link: `${request.headers.origin}/webapp/#!activateAccount/${encodeURI(to)}/${activationCode}` }));
};

exports.sendResetPasswordLink = function (request, to, securityCode) {
	send(request, to, I18N.t(request, "ResetMail.subject"), I18N.t(request, "ResetMail.text_link", { link: `${request.headers.origin}/webapp/#!resetPassword/${encodeURI(to)}/${securityCode}` }));
};

function send(request, to, subject, text) {
	if (smtp && from) {
		smtp.sendMail({
			from,
			to,
			subject: `Glencoe: ${subject}`,
			text: `${text}${buildSignature(request)}`,
		}, error => {
			if (error) {
				Logger.error(`Unable to send mail: ${error.message}`);
			}
		});
	}
}

function buildSignature(request) {
	return I18N.t(request, "Mail.signature_link", { link: `${request.headers.origin}/webapp/md/LEGAL}` });
}
