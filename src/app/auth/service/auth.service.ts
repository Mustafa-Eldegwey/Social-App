import { LoginDto, RegisterDto, SendOtpDto, VerifyAccountDto } from "../dto";
import userRepository, { UserRepository } from "../../user/repository/user.repository";
import { userAlreadyExist, userAlreadyVerified, userNotExist, userNotVerified } from "../../user/errors";
import { comparePassword, generateAccessToken, generateRefreshToken, hashPassword } from "../utils";
import { cacheProvider } from "../../../lib/cache/init";
import { toSeconds } from "../../../pkg/utils/time";
import { MailProvider } from "../../../pkg/email/mail.interface";
import { mailjetProvider, nodemailerProvider } from "../../../lib/email/init";
import { invalidCode, invalidPassword, otpExpired } from "../errors";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../../../lib/config/env";
import { AppError } from "../../../lib/Errors/error";
import { verifyGoogleToken } from "../../../lib/utils/google-auth";
import { Provider } from "../enum";

export class AuthService{
    private twoStepVerificationKey = '2-step-verification:'
    private sendOtpKey = 'otp:';
    private readonly userRepository: UserRepository = userRepository;
    private readonly mailProvider: MailProvider
    constructor(){
      this.mailProvider = nodemailerProvider
    }



  register = async(registerDto: RegisterDto) => {
  // const x = 10;
  // x = 12;//  throw Error('Assignment to constant variable');
  // 1. check user existence
  const userExist = await this.userRepository.findByEmail(registerDto.email);
  // 2. if yes, throw an error.
  if (userExist) throw userAlreadyExist;
  // 3. prepare data [hash-password]
  registerDto.password = await hashPassword(registerDto.password);
  // 4. save user into DB -> isVerified: false
  const createdUser = await this.userRepository.create(registerDto as Parameters<UserRepository["create"]>[0]);// role: doctor
  // 5.generate and save otp into DB
  const code = generateOTPCode();

  // logger.info(code);
  // await otpRepository.createOTP({
  //   code: code,
  //   email: registerDto.email,
  //   expiresAt: new Date(Date.now() + toMs(5, 'minutes')),
  // });
  await cacheProvider.set(`${this.sendOtpKey}${createdUser._id.toString()}`, code, toSeconds(3, 'minutes'));
  // 6. send email verification OTP
  await this.mailProvider.send(registerDto.email, 'verification code', `<h1>Your verification code is ${code} </h1>`);
  return createdUser;
}

  verifyAccount = async(verifyAccountDto: VerifyAccountDto) =>{
  // 1. check user existence
  const user = await this.userRepository.findByEmail(verifyAccountDto.email);// {} | null
  // 1.1 if you don't exist >> error "User not exist."
  if (!user) throw userNotExist;
  // 1.2 if isVerified = true >> error "You already verified"
  if (user.isVerified === true) throw userAlreadyVerified;
  // 2. check otp validation
  // const otp = await otpRepository.getOtpByEmail(email);// {code,email} | null
  const cacheCode = await cacheProvider.get(`${this.sendOtpKey}${user._id.toString()}`);
  // 2.1 not exist into DB >> error >> "otp expired" >> resend otp
  if (!cacheCode) throw otpExpired;
  // 2.2 otp stored into DB >> code not equal code stored >> error >> 'Invalid otp'
  if (cacheCode !== verifyAccountDto.code) throw invalidCode;
  // 3. Switch your isVerified to true [update user]
  const updatedUser = await this.userRepository.update({email: verifyAccountDto.email}, { isVerified: true });
  // 4. delete otp from DB
  // await otpRepository.deleteOTPsByEmail(email);
  await cacheProvider.del(`${this.sendOtpKey}${user._id.toString()}`);

  return updatedUser;
}

// to enable 2 step verification
  enable2StepVerification = async (email: string) => {
  const code = generateOTPCode();
  await cacheProvider.set(`${this.twoStepVerificationKey}${email}`, code, toSeconds(3, 'minutes'));
  await mailjetProvider.send(email, '2 step verification code', `your 2 step verification code is ${code}`);
}


  async  verifyCodeActiveTwoStepVerification(email: string, code:string) {
  // 1. check user existence
  const user = await userRepository.findByEmail(email);// {} | null
  // 1.1 if you don't exist >> error "User not exist."
  if (!user) throw userNotExist;
  console.log(`${this.twoStepVerificationKey}${email}`);

  // 2. check otp validation
  // const otp = await otpRepository.getOtpByEmail(email);// {code,email} | null
  const cacheCode = await cacheProvider.get(`${this.twoStepVerificationKey}${email}`);
  console.log(cacheCode);

  // 2.1 not exist into DB >> error >> "otp expired" >> resend otp
  if (!cacheCode) throw otpExpired;
  // 2.2 otp stored into DB >> code not equal code stored >> error >> 'Invalid otp'
  if (cacheCode !== code) throw invalidCode;

  // 3. generate access Token
  await userRepository.update({email}, { twoStepVerification: true });
  // 4. delete otp from DB
  // await otpRepository.deleteOTPsByEmail(email);
  await cacheProvider.del(`${this.twoStepVerificationKey}${email}`);

}


  login = async(loginDto: LoginDto) =>{
  // check into cache
  const cachedAttempt = await cacheProvider.get(`${loginDto.email}:login`);
  if (cachedAttempt === '0') throw new AppError('you reach max tries', 429);
  // 1. check user existence
  const user = await userRepository.findByEmail(loginDto.email);// {} | null

  // 1.1 not exist
  if (!user) throw userNotExist;
  // 1.2 not verified
  if (user['isVerified'] === false) throw userNotVerified;
  // 2. compare password
  const match = await comparePassword(loginDto.password, user['password']);
  if (!match) throw invalidPassword;


  // 3. generate access Token
  const accessToken = generateAccessToken({ id: user._id, name: user.userName });
  const refreshToken = generateRefreshToken({ id: user._id, name: user.userName });

  const ttlRemaining = await cacheProvider.ttl(`${loginDto.email}:login`);
  const attempts = cachedAttempt ?? 5;
  const ttl = ttlRemaining === -2 ? toSeconds(3, 'minutes') : ttlRemaining;
  await cacheProvider.set(`${loginDto.email}:login`, String(+attempts - 1), ttl);

  return {
    accessToken, refreshToken
  }
}


  sendOtp = async(sendOtpDto: SendOtpDto )=> {
  // 1. check user existence
  const user = await userRepository.findByEmail(sendOtpDto.email);// {} | null
  if (!user) throw userNotExist;
  // 2. delete all old OTPs
  // await otpRepository.deleteOTPsByEmail(email);
  // 3. generate OTP and save it into DB
  const code = generateOTPCode();
  // await otpRepository.createOTP({
  //   code: code,
  //   email: email,
  //   expiresAt: Date.now() + toMs(3, 'minutes')
  // });
  await cacheProvider.set(`${this.sendOtpKey}${user._id.toString()}`, code, toSeconds(3, 'minutes'));
  // 4. send otp email
  await this.mailProvider.send(sendOtpDto.email, 'new otp', `<p>your new otp is ${code}</p>`);
}


  loginWithCGoogle = async (idToken: string)=> {
  // 1. verify idToken >> eofnasijdbgnuvseijdfbcgvhsiejfdbjebsfduhcgijbsehfijdcbgiseodbc
  const payload = await verifyGoogleToken(idToken);
  if(!payload) throw new AppError('No payload provider', 400)
  if(!payload.email) throw new AppError('Google account email not provided', 400)
  // 2. check user exists
  const user = await this.userRepository.findByEmail(payload.email);
  // 3. if exists >> generate token
  if (user) {
    return generateAccessToken({
      id: user._id,
      email: user.email,
    });
  }
  // 4. if not exist create user >> generate Token
  const createdUser = await this.userRepository.create({
    // _id: payload.id,
    userName: payload.name ?? payload.email,
    email: payload.email,
    provider: Provider.GOOGLE,
    isVerified: true,
  } as Parameters<UserRepository["create"]>[0]);// 30%
  return generateAccessToken({
    id: createdUser._id,
    email: createdUser.email,
  });
}

/**
 * 
 * @param {*} token   -> refreshToken
 * @returns 
 */
    refreshTokenFn = async(token: string)=> {
  // validate refresh-token 
  const payload = jwt.verify(token, env.jwt.secret);// throw error
  if (typeof payload === 'string') throw new AppError('Invalid refresh token payload', 401);
  const jwtPayload = payload as JwtPayload & { id?: JwtPayload["id"]; name?: string };
  if (!jwtPayload.id) throw new AppError('Invalid refresh token payload', 401);
  // generate access-token 
  const accessToken = generateAccessToken({ id: jwtPayload.id, name: jwtPayload.name });
  // genreate refresh token
  const refreshToken = generateRefreshToken({ id: jwtPayload.id, name: jwtPayload.name });
  return {
    accessToken, refreshToken
  }
}
}
export default new AuthService();

function generateOTPCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
