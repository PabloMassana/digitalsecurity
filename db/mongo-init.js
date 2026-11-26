const database = _getEnv("APP_DB");
const username = _getEnv("APP_USER");
const password = _getEnv("APP_PASSWORD");
if (!database || !username || !password) throw new Error("Configura las credenciales de la aplicación en .env.");

const appDb = db.getSiblingDB(database);
appDb.createUser({
  user: username,
  pwd: password,
  roles: [{ role: "readWrite", db: database }]
});
