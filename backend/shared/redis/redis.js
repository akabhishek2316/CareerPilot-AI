import Redis from "ioredis"

const redis = new Redis(process.env.RESIS_URL)

export default redis;