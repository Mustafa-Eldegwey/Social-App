import { MailjetProvider } from "../../pkg/email/mailjet";
import { NodemailerProvider } from "../../pkg/email/nodemailer";
import { env } from "../config/env";

export const mailjetProvider = new MailjetProvider({
  apiKey: env.mailjet.apiKey,
  apiSecret: env.mailjet.apiSecret,
  fromName: env.mailjet.fromName,
  fromEmail: env.mailjet.fromEmail,
});

export const nodemailerProvider = new NodemailerProvider (env.nodemailer);