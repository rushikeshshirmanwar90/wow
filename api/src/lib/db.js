/** Uses the database named in the connection string, or "wow" when it names none (MongoDB would otherwise pick "test"). */
export function dbOptions(uri) {
  const named = /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);
  return { serverSelectionTimeoutMS: 8000, ...(named ? {} : { dbName: 'wow' }) };
}
