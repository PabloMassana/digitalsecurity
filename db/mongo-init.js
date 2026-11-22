
const dbname = "digitalsecurity";
const appDb = db.getSiblingDB(dbname);
appDb.createUser({
  user: "app_user",
  pwd: "otraClaveSegura123",
  roles: [{role: "readWrite", db: dbname}],
});
