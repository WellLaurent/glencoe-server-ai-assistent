const Users = {};	// TODO: move to redis or something?

exports.get = function (id) {
	return Users[id];
};

exports.add = function (id, user) {
	Users[id] = user;
};
