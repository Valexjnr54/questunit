const bcrypt = require("bcrypt");
const db = require("@/database");
const { utilityHelper } = require("@/helpers");
const emailService = require("@/utilityService/emailService");
const {
  generateSixDigitToken,
  generateReferralNumber,
} = require("@/helpers/utilityFunctions");
const CustomError = require("@/helpers/CustomError");
const fs = require("fs").promises;
const path = require("path");
const useragent = require("express-useragent");
const geoip = require("geoip-lite");
const SMSService = require("@/utilityService/SMSService");
const { default: constant } = require("@/config/constant");
const { v4: uuidv4 } = require("uuid");

class UserService {
  constructor() {
    this.dataPath = path.join(__dirname, "../bin/CountriesStatesCities.json");
  }

  async registerUser(req, userData) {
    const { email, password, referralCode } = userData;
    const normalizedEmail = email.toLowerCase();
    

    
    const existingUser = await db.User.findOne({
      where: { email: normalizedEmail },
    });
    if (existingUser) {
      throw new CustomError(400, "User already exists");
    }

    
    const newReferralCode = generateReferralNumber();

    
    const hashedPassword = await bcrypt.hash(password, 10);
    let referrer = null;
    if (referralCode) {
      referrer = await db.User.findOne({ where: { referralCode } });
      if (!referrer) {
        throw new CustomError(400, "Invalid referral code");
      }
    }

    
    const userDetails = await db.User.create({
      email,
      password: hashedPassword,
      referralCode: newReferralCode,
      isEmailVerified: false,
    });

    
    await db.PersonalInfo.create({
      userId: userDetails.id,
    });

    
    const token = generateSixDigitToken();
    console.log(token, "bnbnbnbbnbnbnbnbnbnbnbnn");

    const expiredAt = new Date();
    
    expiredAt.setMinutes(expiredAt.getMinutes() + 10);

    
    await db.UserVerification.update(
      { isUsed: true },
      { where: { userId: userDetails.id, type: "registration" } }
    );

    
    await db.UserVerification.create({
      userId: userDetails.id,
      token,
      expiredAt,
      type: "registration",
      data: email,
    });

    
    const emailPayload = {
      receiverName: "",
      mailTitle: "Verify Your Email",
      otp: token,
      isResend: false,
    };

    const emailSubject = "Welcome to Bloom";
    const templateName = "welcomeSignup";
    const receiverEmail = email;
    const emailResponse = emailService.sendEmail(
      templateName,
      emailPayload,
      receiverEmail,
      emailSubject
    );

    console.log(emailResponse, "poooooo");

    const { token: authToken, refreshToken } = await this.login(
      req,
      normalizedEmail,
      password
    );

    return { userDetails, authToken, refreshToken };

    
  }

  async verifyEmail(userId, token, type) {
    const verification = await db.UserVerification.findOne({
      where: {
        userId,
        token,
        type,
        isUsed: false,
        expiredAt: {
          [db.Sequelize.Op.gt]: new Date(),
        },
      },
    });

    if (!verification) {
      throw new CustomError(400, "Invalid or expired verification token");
    }

    
    await verification.update({ isUsed: true });

    
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    await user.update({ isEmailVerified: true });

    return user;
  }

  async login(req, email, password) {
    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      throw new CustomError(400, "Invalid email or password");
    }
    if (!user.isActive) {
      throw new CustomError(
        403,
        "This account has been deactivated. Please contact the administrator or go through the reactivation process."
      );
    }

    if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
      throw new CustomError(403, "Account is locked. Please try again later.");
    }

    if (!(await user.validatePassword(password))) {
      
      
      
      
      
      throw new CustomError(401, "Invalid credentials");
    }

    
    user.failedLoginAttempts = 0;
    user.accountLockedUntil = null;

    
    const sessionId = uuidv4();
    user.currentSessionId = sessionId;
    await user.save();

    
    const token = user.generateToken(undefined, sessionId);
    const refreshToken = user.generateToken("2h", sessionId);

    
    const userAgent = useragent.parse(req.headers["user-agent"]);
    const ipAddress = req.ip;
    const geo = geoip.lookup(ipAddress);
    const location = geo
      ? `${geo.city}, ${geo.region}, ${geo.country}`
      : "Unknown";
    const loginTime = new Date().toLocaleString();

    

    
    
    
    
    
    
    
    
    
    

    
    
    
    
    delete user.currentSessionId; 
    return { user, token, refreshToken };
  }

  async getUserDetails(userId) {
    const user = await db.User.findByPk(userId, {
      include: [
        {
          model: db.PersonalInfo,
          as: "personalInfo",
          attributes: {
            exclude: ["password", "userId", "id", "provider", "customerID"],
          },
        },
        {
          model: db.UserAccount,
          as: "accounts",
          attributes: { exclude: ["userId"] },
        },
      ],
      attributes: {
        exclude: ["password", "userId", "id", "passCode", "transactionPin"],
      },
    });

    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const userJSON = user.toJSON();
    userJSON.hasSetPasscode = !!user.passCode;

    
    let portfolioBalanceInDollar = 0;

    
    if (user.accounts && user.accounts.length > 0) {
      
      const ngnAccount = user.accounts.find(
        (account) => account.currency === "NGN"
      );
      
      const usdAccount = user.accounts.find(
        (account) => account.currency === "USD"
      );

      
      if (usdAccount) {
        portfolioBalanceInDollar += parseFloat(usdAccount.balance || 0);
      }

      
      if (ngnAccount) {
        try {
          const ngnBalance = parseFloat(ngnAccount.balance || 0);
          if (ngnBalance > 0) {
            
            
            const conversionRate = 0.001; 
            const convertedAmount = ngnBalance * conversionRate;
            portfolioBalanceInDollar += parseFloat(convertedAmount || 0);
          }
        } catch (error) {
          console.error("Error converting NGN to USD:", error);
          
        }
      }
    }

    
    userJSON.portfolioBalanceInDollar = parseFloat(
      portfolioBalanceInDollar.toFixed(2)
    );

    return userJSON;
  }

  async updateUser(userId, updateData) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    await user.update(updateData);

    return this.getUserDetails(userId);
  }

  async deleteUser(userId) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    await user.destroy();
  }

  async updateUsername(userId, username) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    if (user.username) {
      throw new CustomError(
        400,
        "Username has already been set and cannot be changed"
      );
    }

    const existingUser = await db.User.findOne({ where: { username } });
    if (existingUser) {
      throw new CustomError(400, "Username already exists");
    }

    user.username = username;
    await user.save();

    return user;
  }

  async requestPasswordReset(email) {
    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      throw new CustomError(404, "This email does not exist on our platform");
    }

    const otp = generateSixDigitToken();
    const expiredAt = new Date();
    expiredAt.setHours(expiredAt.getHours() + 1); 

    await db.UserVerification.create({
      userId: user.id,
      token: otp,
      expiredAt,
      type: "resetPassword",
      data: email,
    });
    const userId = user?.id;
    const personalInfo = await db.PersonalInfo.findOne({ where: { userId } });

    const emailPayload = {
      mailTitle: "Password Reset OTP",
      otp: otp,
      receiverName: personalInfo?.firstName,
    };

    const emailSubject = "Password Reset OTP";
    const templateName = "passwordResetRequest";
    const receiverEmail = email;
    const emailResponse = emailService.sendEmail(
      templateName,
      emailPayload,
      receiverEmail,
      emailSubject
    );

    console.log(emailResponse);

    return { message: "OTP sent to your email" };
  }

  async validateOtp(email, otp) {
    const verification = await db.UserVerification.findOne({
      where: {
        data: email,
        token: otp,
        type: "resetPassword",
        isUsed: false,
        expiredAt: { [db.Sequelize.Op.gt]: new Date() },
      },
    });

    if (!verification) {
      throw new CustomError(400, "Invalid or expired OTP");
    }

    return { message: "OTP validated successfully" };
  }

  async changePassword(email, otp, newPassword) {
    const verification = await db.UserVerification.findOne({
      where: {
        data: email,
        token: otp,
        type: "resetPassword",
        isUsed: false,
        expiredAt: { [db.Sequelize.Op.gt]: new Date() },
      },
    });

    if (!verification) {
      throw new CustomError(400, "Invalid or expired OTP");
    }

    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    verification.isUsed = true;
    await verification.save();
    const userId = user?.id;
    const personalInfo = await db.PersonalInfo.findOne({ where: { userId } });

    const emailPayload = {
      receiverName: "",
      mailTitle: "Password Changed",
      receiverName: personalInfo?.firstName,
    };

    const emailSubject = "Password Changed";
    const templateName = "passwordResetSuccess";
    const receiverEmail = email;

    return { message: "Password changed successfully" };
  }
  async setPasscode(userId, passcode) {
    const user = await db.User.findByPk(userId);

    if (!user) {
      throw new CustomError(404, "User not found");
    }

    if (user.passCode) {
      throw new CustomError(
        400,
        "Passcode has already been set and cannot be changed"
      );
    }

    const hashedPasscode = await bcrypt.hash(passcode, 10);
    await user.update({ passCode: hashedPasscode });

    return { message: "Passcode set successfully" };
  }
  async resendOtp(email) {
    const user = await db.User.findOne({
      where: { email: email.toLowerCase() },
    });
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    if (user.isEmailVerified) {
      throw new CustomError(400, "User is already verified");
    }

    
    await db.UserVerification.update(
      { isUsed: true },
      { where: { userId: user.id, type: "registration" } }
    );

    const token = generateSixDigitToken();
    console.log(token, "resenndndnndnd");

    const expiredAt = new Date();
    
    expiredAt.setMinutes(expiredAt.getMinutes() + 10);

    await user.save();
    await db.UserVerification.create({
      userId: user.id,
      token,
      expiredAt,
      type: "registration",
      data: email,
    });

    

    
    
    
    
    

    
    
    
    
    
    
    const emailPayload = {
      receiverName: "",
      mailTitle: "Verify Your Email",
      otp: token,
      isResend: true,
    };

    const emailSubject = "Resend:Welcome to Bloom";
    const templateName = "welcomeSignup";
    const receiverEmail = email;

    return { message: "OTP resent successfully" };
  }
  async checkUsernameExists(username) {
    const user = await db.User.findOne({ where: { username } });
    return { exists: !!user };
  }
  async getAllCountries(query) {
    try {
      const data = await fs.readFile(this.dataPath, "utf8");
      const countries = JSON.parse(data);
      let filteredCountries = countries;

      if (query.phone_code === "true") {
        filteredCountries = countries.filter((country) => country.phone_code);
      }
      return filteredCountries;

      
      
      
      
      
      
      
      
      
      
      
      
      
    } catch (error) {
      console.error("Error reading countries data:", error);
      throw new CustomError(500, "Error fetching countries data");
    }
  }
  async updateProfilePicture(userId, imageUrl) {
    try {
      const personalInfo = await db.PersonalInfo.findOne({ where: { userId } });
      if (!personalInfo) {
        throw new CustomError(
          404,
          "Personal information not found for this user"
        );
      }

      personalInfo.profilePicture = imageUrl;
      await personalInfo.save();

      return { message: "Profile picture updated successfully" };
    } catch (error) {
      console.error("Error updating profile picture:", error);
      throw new CustomError(500, "Error updating profile picture");
    }
  }

  
  async initiateChangePassword(userId) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }
    const email = user?.email;

    const otp = generateSixDigitToken();
    await db.UserVerification.create({
      userId,
      token: otp,
      type: "password_reset",
      expiredAt: new Date(Date.now() + 5 * 60 * 1000),
      isUsed: false,
      data: email,
    });

    
    
    
    
    
    
    const personalInfo = await db.PersonalInfo.findOne({ where: { userId } });

    const emailPayload = {
      mailTitle: "Password Change OTP",
      otp: otp,
      receiverName: personalInfo?.firstName,
    };

    const emailSubject = "Password Change OTP";
    const templateName = "passwordResetRequest";
    const receiverEmail = email;

    return { message: "OTP sent to your email for password change" };
  }

  async changeUserPassword(userId, verificationCode, newPassword) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const verification = await db.UserVerification.findOne({
      where: {
        userId,
        token: verificationCode,
        type: "password_reset",
        isUsed: false,
      },
      order: [["createdAt", "DESC"]],
    });
    console.log(verification, "verification");

    if (!verification || verification.expiredAt < new Date()) {
      throw new CustomError(400, "Invalid or expired verification code");
    }

    const isSameAsOld = await bcrypt.compare(newPassword, user.password);
    if (isSameAsOld) {
      throw new CustomError(
        400,
        "New password must be different from the current password"
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });
    await verification.update({ isUsed: true });

    return { message: "Password changed successfully" };
  }

  async changePasscode(userId, newPasscode, password) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new CustomError(401, "Password not correct");
    }

    const hashedPasscode = await bcrypt.hash(newPasscode, 10);
    await user.update({ passCode: hashedPasscode });

    return { message: "Passcode changed successfully" };
  }

  async changePin(userId, newPin, password) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new CustomError(401, "Password not correct");
    }

    const hashedPin = await bcrypt.hash(newPin, 10);
    await user.update({ transactionPin: hashedPin });

    return { message: "PIN changed successfully" };
  }

  async initiatePhoneNumberChange(userId, newPhoneNumber, password) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new CustomError(401, "Password not correct");
    }
    const personalInfo = await db.PersonalInfo.findOne({ where: { userId } });

    if (personalInfo.phone === newPhoneNumber) {
      throw new CustomError(
        400,
        "New phone number is the same as the current one"
      );
    }

    
    const existingUser = await db.PersonalInfo.findOne({
      where: { phone: newPhoneNumber },
    });
    if (existingUser) {
      throw new CustomError(400, "This phone number is already in use");
    }

    const otp = generateSixDigitToken();
    await db.UserVerification.create({
      userId,
      token: otp,
      type: "phone_change",
      data: newPhoneNumber,
      expiredAt: new Date(Date.now() + 5 * 60 * 1000),
      isUsed: false,
    });

    await SMSService.sendOTP(newPhoneNumber, otp);

    return { message: "OTP sent to new phone number" };
  }

  async completePhoneNumberChange(userId, otp) {
    const verification = await db.UserVerification.findOne({
      where: { userId, token: otp, type: "phone_change", isUsed: false },
      order: [["createdAt", "DESC"]],
    });

    if (!verification || verification.expiredAt < new Date()) {
      throw new CustomError(400, "Invalid or expired OTP");
    }

    const personalInfo = await db.PersonalInfo.findOne({ where: { userId } });
    if (!personalInfo) {
      throw new CustomError(404, "Personal information not found");
    }

    
    await personalInfo.update({ phone: verification.data });

    
    await verification.update({ isUsed: true });

    return { message: "Phone number changed successfully" };
  }
  async initiateEmailChange(userId, newEmail, password) {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new CustomError(401, "Password not correct");
    }
    const personalInfo = await db.PersonalInfo.findOne({ where: { userId } });

    const otp = generateSixDigitToken();
    await db.UserVerification.create({
      userId,
      token: otp,
      type: "email_change",
      data: newEmail,
      expiredAt: new Date(Date.now() + 5 * 60 * 1000),
      isUsed: false,
    });

    const emailPayload = {
      mailTitle: "Email Change Verification",
      otp: otp,
      receiverName: personalInfo?.firstName,
    };

    const emailSubject = "Email Change Verification";
    const templateName = "passwordResetRequest";
    const receiverEmail = newEmail;

    return { message: "OTP sent to new email address" };
  }

  async completeEmailChange(userId, otp) {
    const verification = await db.UserVerification.findOne({
      where: { userId, token: otp, type: "email_change", isUsed: false },
    });

    if (!verification || verification.expiredAt < new Date()) {
      throw new CustomError(400, "Invalid or expired OTP");
    }

    const user = await db.User.findByPk(userId);
    await user.update({ email: verification.data });
    await verification.update({ isUsed: true });

    return { message: "Email address changed successfully" };
  }
}

module.exports = new UserService();
