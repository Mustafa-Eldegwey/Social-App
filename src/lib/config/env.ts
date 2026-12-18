import { z } from "zod";
import { config } from "dotenv";
config();
const schema = z.object({
  PORT: z.string().default("3000"),

  MONGODB_URL: z.string(),

  JWT_SECRET: z.string(),

  SMTP_USER: z.string().trim().toLowerCase(),
  SMTP_PASSWORD: z.string(),

  GOOGLE_WEB_OAUTH_CLIENT_ID: z.string(),

  REDIS_PORT: z.string().default("6379"),
  REDIS_HOST: z.string(),
  REDIS_PASSWORD: z.string(),

  MAILJET_API_KEY: z.string(),
  MAILJET_API_SECRET: z.string(),
  MAILJET_FROM_EMAIL: z.string(),
  MAILJET_FROM_NAME: z.string(),
});

const parsed = schema.parse(process.env);

export const env = {
  port: Number(parsed.PORT),
  db: {
    url: parsed.MONGODB_URL,
  },
  google: {
    webClientId: parsed.GOOGLE_WEB_OAUTH_CLIENT_ID,
  },
  redis: {
    host: parsed.REDIS_HOST,
    port: Number(parsed.REDIS_PORT),
    password: parsed.REDIS_PASSWORD,
  },
  nodemailer: {
    user: parsed.SMTP_USER,
    password: parsed.SMTP_PASSWORD,
  },
  mailjet: {
    apiKey: parsed.MAILJET_API_KEY,
    apiSecret: parsed.MAILJET_API_SECRET,
    fromName: parsed.MAILJET_FROM_NAME,
    fromEmail: parsed.MAILJET_FROM_EMAIL,
  },
  jwt: {
    secret: parsed.JWT_SECRET,
  },
  payments: {},
  aws: {},
};
