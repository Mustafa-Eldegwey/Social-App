import { NextFunction, Request, Response} from "express";
import {cacheProvider} from "./init";

export function withCache(ttl = 3600) {
  return async (req: Request, res: Response, next: NextFunction) => {
    let key = `${req.method}:${req.originalUrl}`;
    const cached = await cacheProvider.get(key);
    if (cached) {
      res.setHeader("X-Cache", "HIT");
      return res.json(JSON.parse(cached));
    }
    // interceptor
    // res.json(body) >> send client response
    // res.json(body) >> cache + send client response
    // get deep copy from implementation res.json before modifying it
    const originalJson = res.json.bind(res);
    // res.json() >> res() >> originalJson()

    res.json =  (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // 1. cache body
        cacheProvider.set(key, JSON.stringify(body), ttl);
        // 2. send client response
        res.setHeader("X-Cache", "MISS");
      }
      return originalJson(body);
    };
    next();
  };
}
