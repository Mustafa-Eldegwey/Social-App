import Redis from "ioredis";
import { ICacheProvider } from "./cache.interface";

interface IRedisConfig {
  host: string;
  port: number;
  password: string;
}

export class RedisCacheProvider implements ICacheProvider {
    private client: Redis;

  // setup config - general
  constructor(config: IRedisConfig) {
    this.client = new Redis({
      host: config.host,
      port: config.port,
      password: config.password,
      lazyConnect: true,
      maxLoadingRetryTime: 3,
    });
    this.client.on("error", (err: Error) =>
      console.log("Redis Server Error", err.message),
    );
    this.client
      .connect()
      .catch((err) => console.log("Fail to connect to redis", err.message)); // connect to redis server port:6379
  }
  async set(key: string, value:string, ttl:number) {
    return this.client.set(key, value, "EX", ttl);
  }
  async get(key:string) {
    return this.client.get(key);
  }
  async del(key:string) {
    return this.client.del(key);
  }
  async ttl(key: string) {
    return this.client.ttl(key);
  }
}
