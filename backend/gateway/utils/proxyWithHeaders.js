import proxy from "express-http-proxy"

export const proxyWithHeaders = (serviceUrl, options = {}) => {
    return proxy(serviceUrl, {
        ...options,
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
            if (srcReq.user) {
                proxyReqOpts.headers["x-user-id"] = String(srcReq.user.userId)
            }

            return proxyReqOpts
        },
    })
}
