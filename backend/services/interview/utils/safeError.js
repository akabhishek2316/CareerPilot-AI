// Makes sure internal details (database URL, keys, stack traces) never reach the browser.
const REDACT = [
    [/mongodb(\+srv)?:\/\/[^\s"')]+/gi, "[hidden]"],
    [/\/\/[^\s/:@]+:[^\s/@]+@/g, "//[hidden]@"],
    [/(gsk_|AIza|sk-)[A-Za-z0-9_\-]{10,}/g, "[hidden]"],
    [/(api[_-]?key|secret|password|token)\s*[=:]\s*\S+/gi, "$1=[hidden]"],
]

const INTERNAL = /(Mongo\w*Error|MongooseError|querySrv|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|ECONNRESET|buffering timed out|getaddrinfo|serverSelection|ReplicaSet|redis|ioredis|private key|credential|Cannot read propert|is not defined|is not a function|at \S+ \()/i

export const safeMessage = (error, fallback = "Something went wrong. Please try again.") => {
    const raw = String(error?.message || "")
    if (!raw || INTERNAL.test(raw)) return fallback

    let msg = raw
    for (const [pattern, replacement] of REDACT) msg = msg.replace(pattern, replacement)
    return msg.slice(0, 200)
}
