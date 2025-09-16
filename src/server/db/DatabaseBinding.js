module.exports = Object.freeze({
  COUCHDB: require('./binding/couchdb/CouchDB'),
  POSTGRESQL: require('./binding/postgresql/PostgreSQL')
});
