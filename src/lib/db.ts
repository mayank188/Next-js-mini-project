import { connect } from "mongoose"

const mongodburl = process.env.MONGODB_URL
if(!mongodburl){
    throw new Error("Monogdb is not here")
}

let cached = global.mongoose;
if (!cached) {
    global.mongoose = cached = { conn: null, promise: null };
}

const connectDb = async () => {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = connect(mongodburl!).then((c) => c.connection);
    }

    try {
        cached.conn = await cached.promise;
        return cached.conn;
    } catch (error) {
        cached.promise = null;
        throw error;
    }
};

export default connectDb;
