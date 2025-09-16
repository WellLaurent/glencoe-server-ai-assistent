const PasswordValidator = require('password-validator');

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 32;

const validator = new PasswordValidator()
  .is().min(PASSWORD_MIN_LENGTH)
  .is().max(PASSWORD_MAX_LENGTH)
  .has().uppercase()
  .has().lowercase()
  .has().digits()
  .has().not().spaces();

exports.validate = function (password) {
  if (!validator.validate(password)) {
    throw new Error(t('PasswordFormat_minLength_maxLength', {
      minLength: PASSWORD_MIN_LENGTH,
      maxLength: PASSWORD_MAX_LENGTH
    }));
  }
  return true;
};
