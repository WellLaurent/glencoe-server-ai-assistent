module.exports = Object.freeze({
  MONGODB: require('./binding/mongodb/MongoDB'),
  POSTGRESQL: require('./binding/postgresql/PostgreSQL')
});
