const nodemailer = require("nodemailer");

const Logger = require("./Logger");

const SENDER_ADDRESS = "no-reply@glencoe.hochschule-trier.de";

const transporter = nodemailer.createTransport({
	host: "smtp.mailtrap.io",
	port: 2525,
	auth: {
		user: "1c3d320bdec82c",
		pass: "fc3442676d048b"
	}
});

const css = "<style>body {text-align: center; background-color: #ffffff; margin-top: 30px;} h1 {color: #3c3c3c;} body {font-family: 'Fira Sans', 'Helvetica Neue Light', 'Helvetica Neue LT Std Light', 'Helvetica Neue', 'Helvetica Neue LT Std', 'Helvetica', 'Arial', sans-serif; font-size: 1rem; font-weight: 300;} h2 {color: #FF2262; font-weight: 500; text-transform: uppercase; line-height: 0; margin: 0 0 1rem 0;} p{color: #3c3c3c;} a{color: #3c3c3c} .small{color: #3c3c3c; font-size: 12px;} .activationLink{color: #FF2262; line-height: 4.0;} .securityCode{color: #FF2262; font-size: 30px;} .resetLink{color: #FF2262; font-size: 15px;}</style>";

exports.sendConfirmationMail = function (request, to, activationCode) {
	transporter.sendMail({
		from: SENDER_ADDRESS,
		to,
		subject: "Glencoe: Activate your account",
		text: "Welcome to Glencoe!\n\nFollow this link to confirm your e-mail address and activate your account:\n\nhttp://" + request.headers.host + "/webapp/?activation=" + to + "&x=" + activationCode + "\n\nGlencoe Team",
		html: "<head>" + css + "</head><body><img src='http://" + request.headers.host + "/images/glencoe-logo-grey.svg' height='70px'><br><br><br><h2>Welcome to Glencoe!</h2><p>To get startet, click the link below to confirm your account.</p><a class='activationLink' href='http://" + request.headers.host + "/webapp/?activation=" + to + "&x=" + activationCode + "'>Confirm your account</a><p>Glencoe Team<br><small><a href='http://" + request.headers.host + "'>www.glencoe.hochschule-trier.de</a></small></p><p class='small'>&copy; 2012 C. Bettinger et al., Trier University of Applied Sciences, Department of Computer Science<br><a href='http://" + request.headers.host + "/webapp/md/LEGAL'>Legal information and privacy policy</a> &middot; <a href='http://" + request.headers.host + "/webapp/md/LICENSE'>License information</a></p></body>"
	}, (error, response) => {
		if (error) {
			Logger.error("Error: Confirmation email not send.");
		}
		else {
			Logger.success("Success: Confirmation email send to: " + response.accepted);
		}
	});
};
