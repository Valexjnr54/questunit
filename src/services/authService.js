const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const axios = require("axios");
const CustomError = require("@/helpers/CustomError");
const db = require("@/database");
const emailService = require("@/utilityService/emailService");
const SMSService = require("@/utilityService/SMSService");
const configs = require("@/config/constant");

class AuthService {
  async startRegistration(phone, email) {
    try {
      
      const existingUser = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            ...(phone ? [{ phone }] : []),
            ...(email ? [{ email: email.toLowerCase() }] : []),
          ],
        },
      });

      if (existingUser) {
        throw new CustomError(400, "User already exists with this phone/email");
      }

      
      const otp =
        process.env.NODE_ENV === "development"
          ? "1234"
          : Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); 

      
      const identifier = phone || email;
      await db.OTP.create({
        identifier,
        otp,
        type: "registration",
        expiresAt: otpExpiry,
        isUsed: false,
      });

      
      if (phone) {
        const smsMessage = `Your QuestUnit verification code is: ${otp}. Valid for 10 minutes.`;
        await SMSService.sendSMS(phone, smsMessage);
      }

      if (email) {
        const emailPayload = {
          receiverName: "",
          mailTitle: "Verify Your Account",
          otp: otp,
          isResend: false,
        };

        await emailService.sendEmail(
          "otp-verification",
          emailPayload,
          email,
          "QuestUnit Verification Code"
        );
      }

      return {
        message: "OTP sent successfully",
        identifier: phone || email,
        expiresIn: "10 minutes",
      };
    } catch (error) {
      console.error("Error in startRegistration:", error);
      throw error;
    }
  }

  async verifyOtp(phone, email, otp) {
    try {
      const identifier = phone || email;

      
      const otpRecord = await db.OTP.findOne({
        where: {
          identifier,
          type: "registration",
          isUsed: false,
          expiresAt: {
            [db.Sequelize.Op.gt]: new Date(), 
          },
        },
        order: [["createdAt", "DESC"]], 
      });

      if (!otpRecord) {
        throw new CustomError(400, "Invalid or expired OTP");
      }

      
      if (otpRecord.otp !== otp) {
        throw new CustomError(400, "Invalid OTP");
      }

      
      await otpRecord.update({ isUsed: true });

      
      const verificationToken = jwt.sign(
        {
          identifier: phone || email,
          type: "registration_verification",
          verified: true,
        },
        process.env.JWT_SECRET || "questunit-secret-key",
        { expiresIn: "30m" }
      );

      return {
        message: "OTP verified successfully",
        verificationToken,
        nextStep: "complete_registration",
      };
    } catch (error) {
      console.error("Error in verifyOtp:", error);
      throw error;
    }
  }

  async resendOtp(phone, email) {
    try {
      
      const existingUser = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            ...(phone ? [{ phone }] : []),
            ...(email ? [{ email: email.toLowerCase() }] : []),
          ],
        },
      });

      if (existingUser) {
        throw new CustomError(400, "User already exists with this phone/email");
      }

      
      const otp =
        process.env.NODE_ENV === "development"
          ? "1234"
          : Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); 

      
      const identifier = phone || email;
      await db.OTP.create({
        identifier,
        otp,
        type: "registration",
        expiresAt: otpExpiry,
        isUsed: false,
      });

      
      if (phone) {
        const smsMessage = `Your QuestUnit verification code is: ${otp}. Valid for 10 minutes.`;
        await SMSService.sendSMS(phone, smsMessage);
      }

      if (email) {
        const emailPayload = {
          receiverName: "",
          mailTitle: "Verify Your Account",
          otp: otp,
          isResend: true,
        };

        await emailService.sendEmail(
          "otp-verification",
          emailPayload,
          email,
          "QuestUnit Verification Code"
        );
      }

      return {
        message: "OTP resent successfully",
        identifier: phone || email,
        expiresIn: "10 minutes",
      };
    } catch (error) {
      console.error("Error in resendOtp:", error);
      throw error;
    }
  }

  async completeRegistration(userData) {
    try {
      const {
        phone,
        email,
        firstName,
        lastName,
        password,
        role,
        dateOfBirth,
        gender,
      } = userData;

      
      const existingUser = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            ...(phone ? [{ phone }] : []),
            ...(email ? [{ email: email.toLowerCase() }] : []),
          ],
        },
      });

      if (existingUser) {
        throw new CustomError(400, "User already exists with this phone/email");
      }

      
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      
      
      const userStatus =
        role === "requester"
          ? configs.userStatus.active
          : configs.userStatus.pending;

      
      const user = await db.User.create({
        phone,
        email: email ? email.toLowerCase() : null,
        passwordHash,
        role,
        status: userStatus,
        isPhoneVerified: !!phone,
        isEmailVerified: !!email,
        onboardingStep: configs.onboardingSteps.phoneVerification,
        isOnboardingComplete: false,
      });

      
      await db.UserProfile.create({
        userId: user.id,
        firstName,
        lastName,
        dob: dateOfBirth,
        gender,
      });

      
      await db.Wallet.create({
        userId: user.id,
        balance: 0,
        currency: configs.currencies.NGN,
        isActive: true,
      });

      
      const token = jwt.sign(
        {
          id: user.id,
          role: user.role,
          isOnboardingComplete: user.isOnboardingComplete,
        },
        process.env.JWT_SECRET || "questunit-secret-key",
        { expiresIn: "7d" }
      );

      
      const refreshToken = jwt.sign(
        { id: user.id, type: "refresh" },
        process.env.JWT_REFRESH_SECRET || "questunit-refresh-secret-key",
        { expiresIn: "30d" }
      );

      
      if (email) {
        const emailPayload = {
          receiverName: firstName,
          mailTitle: "Welcome to QuestUnit",
        };

        await emailService.sendEmail(
          "welcomeSignup",
          emailPayload,
          email,
          "Welcome to QuestUnit"
        );
      }

      if (phone) {
        const smsMessage = `Welcome to QuestUnit, ${firstName}! Your account has been created successfully.`;
        await SMSService.sendSMS(phone, smsMessage);
      }

      return {
        user: {
          id: user.id,
          phone: user.phone,
          email: user.email,
          role: user.role,
          status: user.status,
          isPhoneVerified: user.isPhoneVerified,
          isEmailVerified: user.isEmailVerified,
          onboardingStep: user.onboardingStep,
          isOnboardingComplete: user.isOnboardingComplete,
        },
        token,
        refreshToken,
        nextStep: role === "renderer" ? "service_selection" : "profile_setup",
        message:
          role === "requester"
            ? "Registration successful! Your account is now active."
            : "Registration successful! Your account is pending admin approval.",
      };
    } catch (error) {
      console.error("Error in completeRegistration:", error);
      throw error;
    }
  }

  async login(identifier, password) {
    try {
      
      const user = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            { phone: identifier },
            { email: identifier.toLowerCase() },
          ],
        },
        include: [
          {
            model: db.UserProfile,
            attributes: ["firstName", "lastName", "profilePhoto"],
          },
        ],
      });

      if (!user) {
        throw new CustomError(401, "Invalid credentials");
      }

      
      if (
        user.status !== configs.userStatus.active &&
        user.status !== configs.userStatus.pending
      ) {
        throw new CustomError(
          401,
          "Account is not active. Please contact support."
        );
      }

      
      const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new CustomError(401, "Invalid credentials");
      }

      
      await user.update({
        lastLoginAt: new Date(),
        isOnline: true,
        lastSeenAt: new Date(),
      });

      
      const token = jwt.sign(
        {
          id: user.id,
          role: user.role,
          isOnboardingComplete: user.isOnboardingComplete,
        },
        process.env.JWT_SECRET || "questunit-secret-key",
        { expiresIn: "7d" }
      );

      
      const refreshToken = jwt.sign(
        { id: user.id, type: "refresh" },
        process.env.JWT_REFRESH_SECRET || "questunit-refresh-secret-key",
        { expiresIn: "30d" }
      );

      return {
        user: {
          id: user.id,
          phone: user.phone,
          email: user.email,
          role: user.role,
          status: user.status,
          isPhoneVerified: user.isPhoneVerified,
          isEmailVerified: user.isEmailVerified,
          onboardingStep: user.onboardingStep,
          isOnboardingComplete: user.isOnboardingComplete,
          firstName: user.UserProfile?.firstName,
          lastName: user.UserProfile?.lastName,
          profilePhoto: user.UserProfile?.profilePhoto,
        },
        token,
        refreshToken,
      };
    } catch (error) {
      console.error("Error in login:", error);
      throw error;
    }
  }

  async socialSignIn(provider, idToken, role, tokens = null) {
    try {
      let payload = null;

      if (provider === "google") {
        // Verify Google ID token via Google's tokeninfo endpoint
        const resp = await axios.get(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`
        );

        if (!resp || !resp.data || !resp.data.email) {
          throw new CustomError(400, "Invalid Google token");
        }

        payload = {
          id: resp.data.sub,
          email: resp.data.email,
          name: resp.data.name,
          picture: resp.data.picture,
          email_verified:
            resp.data.email_verified === "true" || resp.data.email_verified === true,
        };
      } else if (provider === "apple") {
        // Lightweight Apple token handling: decode token. For full verification,
        // verify signature using Apple's JWKS (not implemented here).
        const decoded = jwt.decode(idToken);
        if (!decoded || !decoded.sub) {
          throw new CustomError(400, "Invalid Apple token");
        }

        payload = {
          id: decoded.sub,
          email: decoded.email,
          name: decoded.name || "",
          picture: null,
          email_verified: true,
        };
      } else {
        throw new CustomError(400, "Unsupported social provider");
      }

      if (!payload.email) {
        throw new CustomError(400, "Email not provided by social provider");
      }

      const email = payload.email.toLowerCase();

      let user = await db.User.findOne({
        where: { email },
        include: [
          { model: db.UserProfile, attributes: ["firstName", "lastName", "profilePhoto"] },
        ],
      });

      if (!user) {
        const passwordHash = await bcrypt.hash(uuidv4(), 10);
        const userStatus = role === "renderer" ? configs.userStatus.pending : configs.userStatus.active;

        user = await db.User.create({
          phone: null,
          email,
          passwordHash,
          role: role || "requester",
          status: userStatus,
          isEmailVerified: true,
          isPhoneVerified: false,
          onboardingStep: configs.onboardingSteps.profileSetup,
          isOnboardingComplete: role === "requester",
        });

        const names = (payload.name || "").split(" ");
        const firstName = names.shift() || email.split("@")[0];
        const lastName = names.join(" ") || "";

        await db.UserProfile.create({
          userId: user.id,
          firstName,
          lastName,
          profilePhoto: payload.picture || null,
        });

        await db.Wallet.create({
          userId: user.id,
          balance: 0,
          currency: configs.currencies.NGN,
          isActive: true,
        });
      } else {
        await user.update({ lastLoginAt: new Date(), isOnline: true, lastSeenAt: new Date() });
      }

      // Persist provider tokens in UserOAuth if tokens are provided
      try {
        if (tokens && user) {
          const providerUserId = payload.id;
          const expiresAt = tokens.expiresAt ? new Date(tokens.expiresAt) : null;

          const existing = await db.UserOAuth.findOne({
            where: { userId: user.id, provider, providerUserId },
          });

          if (existing) {
            await existing.update({
              accessToken: tokens.accessToken || existing.accessToken,
              refreshToken: tokens.refreshToken || existing.refreshToken,
              idToken: tokens.idToken || existing.idToken,
              raw: tokens.raw || existing.raw,
              expiresAt: expiresAt || existing.expiresAt,
            });
          } else {
            await db.UserOAuth.create({
              userId: user.id,
              provider,
              providerUserId,
              accessToken: tokens.accessToken || null,
              refreshToken: tokens.refreshToken || null,
              idToken: tokens.idToken || null,
              raw: tokens.raw || null,
              expiresAt: expiresAt || null,
            });
          }
        }
      } catch (err) {
        console.error('Error saving UserOAuth:', err);
      }

      const token = jwt.sign(
        {
          id: user.id,
          role: user.role,
          isOnboardingComplete: user.isOnboardingComplete,
        },
        process.env.JWT_SECRET || "questunit-secret-key",
        { expiresIn: "7d" }
      );

      const refreshToken = jwt.sign(
        { id: user.id, type: "refresh" },
        process.env.JWT_REFRESH_SECRET || "questunit-refresh-secret-key",
        { expiresIn: "30d" }
      );

      return {
        user: {
          id: user.id,
          phone: user.phone,
          email: user.email,
          role: user.role,
          status: user.status,
          isPhoneVerified: user.isPhoneVerified,
          isEmailVerified: user.isEmailVerified,
          onboardingStep: user.onboardingStep,
          isOnboardingComplete: user.isOnboardingComplete,
          firstName: user.UserProfile?.firstName,
          lastName: user.UserProfile?.lastName,
          profilePhoto: user.UserProfile?.profilePhoto,
        },
        token,
        refreshToken,
        nextStep: user.role === "renderer" ? "service_selection" : "profile_setup",
      };
    } catch (error) {
      console.error("Error in socialSignIn:", error);
      throw error;
    }
  }

  async forgotPassword(phone, email) {
    try {
      
      const user = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            ...(phone ? [{ phone }] : []),
            ...(email ? [{ email: email.toLowerCase() }] : []),
          ],
        },
      });

      if (!user) {
        throw new CustomError(404, "User not found");
      }

      
      const otp =
        process.env.NODE_ENV === "development"
          ? "1234"
          : Math.floor(1000 + Math.random() * 9000).toString();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); 

      
      const identifier = phone || email;
      await db.OTP.create({
        identifier,
        otp,
        type: "password_reset",
        expiresAt: otpExpiry,
        isUsed: false,
      });

      
      if (phone) {
        const smsMessage = `Your QuestUnit password reset code is: ${otp}. Valid for 10 minutes.`;
        await SMSService.sendSMS(phone, smsMessage);
      }

      if (email) {
        const emailPayload = {
          receiverName: user.UserProfile?.firstName || "User",
          mailTitle: "Reset Your Password",
          otp: otp,
          isResend: false,
        };

        await emailService.sendEmail(
          "passwordResetRequest",
          emailPayload,
          email,
          "QuestUnit Password Reset"
        );
      }

      return {
        message: "Password reset instructions sent",
        identifier: phone || email,
        expiresIn: "10 minutes",
      };
    } catch (error) {
      console.error("Error in forgotPassword:", error);
      throw error;
    }
  }

  async resetPassword(identifier, otp, newPassword) {
    try {
      
      const otpRecord = await db.OTP.findOne({
        where: {
          identifier,
          type: "password_reset",
          isUsed: false,
          expiresAt: {
            [db.Sequelize.Op.gt]: new Date(), 
          },
        },
        order: [["createdAt", "DESC"]], 
      });

      if (!otpRecord) {
        throw new CustomError(400, "Invalid or expired OTP");
      }

      
      if (otpRecord.otp !== otp) {
        throw new CustomError(400, "Invalid OTP");
      }

      
      await otpRecord.update({ isUsed: true });

      
      const user = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            { phone: identifier },
            { email: identifier.toLowerCase() },
          ],
        },
      });

      if (!user) {
        throw new CustomError(404, "User not found");
      }

      
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(newPassword, saltRounds);

      
      await user.update({ passwordHash });

      
      

      
      if (user.phone) {
        const smsMessage =
          "Your QuestUnit password has been reset successfully.";
        await SMSService.sendSMS(user.phone, smsMessage);
      }

      if (user.email) {
        const emailPayload = {
          receiverName: user.UserProfile?.firstName || "User",
          mailTitle: "Password Reset Successful",
        };

        await emailService.sendEmail(
          "passwordResetSuccess",
          emailPayload,
          user.email,
          "QuestUnit Password Reset Successful"
        );
      }

      return {
        message: "Password reset successfully",
      };
    } catch (error) {
      console.error("Error in resetPassword:", error);
      throw error;
    }
  }

  async logout(userId) {
    try {
      
      await db.User.update(
        {
          isOnline: false,
          lastSeenAt: new Date(),
        },
        {
          where: { id: userId },
        }
      );

      return { message: "Logout successful" };
    } catch (error) {
      console.error("Error in logout:", error);
      throw error;
    }
  }

  async uploadOnboardingDocument({ phone, email, documentType, documentUrl, documentNumber, description }) {
    try {
      const user = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            ...(phone ? [{ phone }] : []),
            ...(email ? [{ email: email.toLowerCase() }] : []),
          ],
        },
      });

      if (!user) {
        throw new CustomError(404, "User not found. Please complete registration first.");
      }

      const existingDocument = await db.Document.findOne({
        where: {
          userId: user.id,
          type: documentType,
          status: {
            [db.Sequelize.Op.ne]: "rejected",
          },
        },
      });

      if (existingDocument) {
        await existingDocument.update({
          url: documentUrl,
          documentNumber: documentNumber || existingDocument.documentNumber,
          notes: description || existingDocument.notes,
          status: "pending",
        });
        return existingDocument;
      }

      const document = await db.Document.create({
        userId: user.id,
        type: documentType,
        url: documentUrl,
        documentNumber: documentNumber || null,
        notes: description || null,
        status: "pending",
      });

      return document;
    } catch (error) {
      console.error("Error in uploadOnboardingDocument:", error);
      throw error;
    }
  }

  async getOnboardingDocuments({ phone, email }) {
    try {
      const user = await db.User.findOne({
        where: {
          [db.Sequelize.Op.or]: [
            ...(phone ? [{ phone }] : []),
            ...(email ? [{ email: email.toLowerCase() }] : []),
          ],
        },
      });

      if (!user) {
        throw new CustomError(404, "User not found");
      }

      const documents = await db.Document.findAll({
        where: { userId: user.id },
        order: [["createdAt", "DESC"]],
      });

      return documents;
    } catch (error) {
      console.error("Error in getOnboardingDocuments:", error);
      throw error;
    }
  }

  async getCurrentUser(userId) {
    try {
      const user = await db.User.findByPk(userId, {
        include: [
          {
            model: db.UserProfile,
            attributes: [
              "firstName",
              "lastName",
              "dob",
              "gender",
              "profilePhoto",
              "bio",
              "address",
              "averageRating",
              "totalReviews",
              "completedRequests",
            ],
          },
          {
            model: db.Wallet,
            attributes: ["balance", "currency"],
          },
        ],
        attributes: [
          "id",
          "phone",
          "email",
          "role",
          "status",
          "isPhoneVerified",
          "isEmailVerified",
          "onboardingStep",
          "isOnboardingComplete",
          "facialVerificationStatus",
          "verificationCallStatus",
          "lastLoginAt",
          "isOnline",
          "lastSeenAt",
        ],
      });

      if (!user) {
        throw new CustomError(404, "User not found");
      }

      return user;
    } catch (error) {
      console.error("Error in getCurrentUser:", error);
      throw error;
    }
  }
}

module.exports = new AuthService();
