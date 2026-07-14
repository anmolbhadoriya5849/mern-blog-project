import mongoose from "mongoose";

const db_connect = async () => {
    try {
        const connectionInstance = await mongoose.connect(process.env.MONGO_URI as string, {
            dbName: "mernBlog"
        });
        console.log("Database connected : ", connectionInstance.connection.host);
    } catch (error) {
        console.log("Failed to connect : ", error);
        process.exit(1);
    }
};

export default db_connect;