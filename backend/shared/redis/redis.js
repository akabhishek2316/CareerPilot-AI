
import Redis from "ioredis";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Current directory: backend/shared/redis
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load backend/.env
const rootEnvPath = path.resolve(__dirname, "../../.env");

const envResult = dotenv.config({
    path: rootEnvPath,
});

// Prefer Redis credentials from backend/.env.
// Fall back to process.env if a value is missing.
const redisEnv = {
    ...process.env,
    ...(envResult.parsed || {}),
};

const {
    REDIS_HOST,
    REDIS_PORT,
    REDIS_USERNAME,
    REDIS_PASSWORD,
} = redisEnv;

// Validate Redis configuration
if (!REDIS_HOST || !REDIS_PORT || !REDIS_USERNAME || !REDIS_PASSWORD) {
    throw new Error(
        "Redis configuration missing. Check REDIS_HOST, REDIS_PORT, REDIS_USERNAME and REDIS_PASSWORD in backend/.env"
    );
}

// Create Redis connection
const redis = new Redis({
    host: REDIS_HOST,
    port: Number(REDIS_PORT),
    username: REDIS_USERNAME,
    password: REDIS_PASSWORD,

    maxRetriesPerRequest: 3,
    connectTimeout: 10000,

    retryStrategy(times) {
        return Math.min(times * 500, 5000);
    },
});

// Connection events
redis.on("connect", () => {
    console.log("Redis connecting...");
});

redis.on("ready", () => {
    console.log("Redis connected successfully!");
});

redis.on("error", (error) => {
    console.error("Redis Error:", error.message);
});

redis.on("close", () => {
    console.log("Redis connection closed.");
});

export default redis;
