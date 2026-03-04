const CustomError = require("@/helpers/CustomError");
const userService = require("../services/userService");
const {
  successMessage,
  errorMessage,
  verifyUserIdentity,
} = require("@/helpers/utilityFunctions");

import * as configs from "@/config";
class UserController {
  async register(req, res) {
    console.log(process.env.NODE_ENV, ":::::::::process.env.NODE_ENV:::::::::");

    try {
      const user = await userService.registerUser(req, req.body);
      res
        .status(201)
        .json(successMessage(user, "User registration successful"));
    } catch (error) {
      console.log(error, "....error");

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async verifyEmail(req, res) {
    try {
      const userId = req.user.id;
      const { token } = req.body;
      const type = configs.constantConfig.verificationTypes.registration;
      

      const user = await userService.verifyEmail(userId, token, type);

      res
        .status(200)
        .json(successMessage(user, "Email verification successful"));
    } catch (error) {
      console.error("Error in verifyEmail:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const normalizedEmail = email.toLowerCase();

      const { user, token, refreshToken } = await userService.login(
        req,
        normalizedEmail,
        password
      );

      res
        .status(200)
        .json(
          successMessage(
            { userDetails: user, token, refreshToken },
            "Login successful"
          )
        );
    } catch (error) {
      console.error(error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async getCurrentUser(req, res) {
    try {
      const userId = req.user.id;
      const userDetails = await userService.getUserDetails(userId);
      res
        .status(200)
        .json(
          successMessage(userDetails, "User details retrieved successfully")
        );
    } catch (error) {
      console.log(error, "ffff");

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async getCurrentUserV2(req, res) {
    try {
      const userId = req.user.id;
      const userDetails = await userService.getUserDetailsV2(userId);
      res
        .status(200)
        .json(
          successMessage(
            userDetails,
            "User details (v2) retrieved successfully"
          )
        );
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async updateCurrentUser(req, res) {
    try {
      const userId = req.user.id;
      const updateData = req.body;
      const updatedUser = await userService.updateUser(userId, updateData);
      res
        .status(200)
        .json(successMessage(updatedUser, "User updated successfully"));
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async deleteCurrentUser(req, res) {
    try {
      const userId = req.user.id;
      await userService.deleteUser(userId);
      res.status(200).json(successMessage(null, "User deleted successfully"));
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }
  async updateUsername(req, res) {
    try {
      const { username } = req.body;
      const userId = req.user.id;

      const updatedUser = await userService.updateUsername(userId, username);
      res
        .status(200)
        .json(
          successMessage(
            { username: updatedUser.username },
            "Username updated successfully"
          )
        );
    } catch (error) {
      console.error("Error in updateUsername:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async createTransactionPin(req, res) {
    try {
      const { transactionPin } = req.body;
      const userId = req.user.id;

      const result = await userService.createTransactionPin(
        userId,
        transactionPin
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.error("Error in createTransactionPin:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async changeTransactionPin(req, res) {
    try {
      const { oldPin, newPin } = req.body;
      const userId = req.user.id;

      const result = await userService.changeTransactionPin(
        userId,
        oldPin,
        newPin
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.error("Error in changeTransactionPin:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async validateTransactionPin(req, res) {
    try {
      const { transactionPin } = req.body;
      const userId = req.user.id;

      const result = await userService.validateTransactionPin(
        userId,
        transactionPin
      );
      res
        .status(200)
        .json(
          successMessage(
            { isValid: result.isValid },
            result.isValid
              ? "Transaction PIN is valid"
              : "Transaction PIN is invalid"
          )
        );
    } catch (error) {
      console.error("Error in validateTransactionPin:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async requestPasswordReset(req, res) {
    try {
      const { email } = req.body;
      const result = await userService.requestPasswordReset(email);
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.error("Error in requestPasswordReset:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async validateOtp(req, res) {
    try {
      const { email, otp } = req.body;
      const result = await userService.validateOtp(email, otp);
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.error("Error in validateOtp:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async changePassword(req, res) {
    try {
      const { email, otp, newPassword } = req.body;
      const result = await userService.changePassword(email, otp, newPassword);
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.error("Error in changePassword:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }
  async setPasscode(req, res) {
    try {
      const userId = req.user.id;
      const { passcode } = req.body;

      if (!passcode || passcode.length !== 6 || !/^\d+$/.test(passcode)) {
        throw new CustomError(400, "Passcode must be a 6-digit number");
      }

      const result = await userService.setPasscode(userId, passcode);
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.error("Error in setPasscode:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }
  async resendOtp(req, res) {
    try {
      const { email } = req.body;
      const result = await userService.resendOtp(email);
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.error("Error in resendOtp:", error);
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }
  async checkUsername(req, res) {
    try {
      const { username } = req.body;
      const result = await userService.checkUsernameExists(username);
      res
        .status(200)
        .json(successMessage(result, "Username availability checked"));
    } catch (error) {
      console.error("Error in checkUsername:", error);
      res
        .status(500)
        .json(errorMessage(null, "Failed to check username availability"));
    }
  }
  async getAllCountries(req, res) {
    try {
      const query = req.query;

      
      const customerData = {
        customerFirstName: "John",
        customerLastName: "Doe",
        customerPhone: "+2348043232121",
        customerEmail: "john.doe@example.com",
        customerAddress: "7b dave avenue",
        customerState: "Lagos",
        customerCity: "Snake Island",
      };
      const accountParams = {
        holderLegalNumber: "12345678901", 
        countryCode: "NG",
        payCurrency: "NGN",
        holderAccountType: "permanent",
        
      };
      const countries = await baniBankService.createCustomerAndAccount(
        customerData,
        accountParams
      );

      
      res
        .status(200)
        .json(
          successMessage(
            countries,
            "Supported Countries retrieved successfully"
          )
        );
    } catch (error) {
      console.error("Error in getAllCountries:", error);
      res
        .status(error.statusCode || 500)
        .json(
          errorMessage(null, error.message || "Failed to retrieve countries")
        );
    }
  }

  async updateProfilePicture(req, res) {
    try {
      const userId = req.user.id;
      const { imageUrl } = req.body;
      const result = await userService.updateProfilePicture(userId, imageUrl);
      res
        .status(200)
        .json(successMessage(result, "Profile picture updated successfully"));
    } catch (error) {
      console.error("Error in updateProfilePicture:", error);
      res
        .status(error.statusCode || 500)
        .json(
          errorMessage(
            null,
            error.message || "Failed to update profile picture"
          )
        );
    }
  }
  async testingFunctions(req, res) {
    try {
      const userId = 2;
      
      
      
      
      
      
      
      
      
      

      
      
      
      
      

      const kycPayload = {
        callback_url: process.env.SMILE_ID_CALLBACK_URL,
        
        
        
        
        
        
        
        
        partner_params: {
          job_id: `job-${userId}-${Date.now()}`,
          user_id: userId.toString(),
        },

        first_name: "Jinad",
        middle_name: "David",
        last_name: "Abiodun",
        country: "NG",
        id_type: "NIN",
        id_number: "00000000000",
        phone_number: "+2348090502267",
        dob: "26-12-1993",
        gender: "M",
      };
      const smileIDService = new SmileIDService();

      const verificationResult = await smileIDService.verifyKYC(
        kycPayload,
        true
      );

      console.log("NGN Virtual Account Response:", verificationResult);
      res
        .status(200)
        .json(
          successMessage(
            verificationResult,
            "Profile picture updated successfully"
          )
        );
    } catch (error) {
      console.error("Error in updateProfilePicture:", error);
      res
        .status(error.statusCode || 500)
        .json(
          errorMessage(
            null,
            error.message || "Failed to update profile picture"
          )
        );
    }
  }

  async changeUserPassword(req, res, next) {
    try {
      const { verificationCode, newPassword } = req.body;
      const result = await userService.changeUserPassword(
        req.user.id,
        verificationCode,
        newPassword
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async changePasscode(req, res, next) {
    try {
      const { newPasscode, password } = req.body;
      const result = await userService.changePasscode(
        req.user.id,
        newPasscode,
        password
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async changePin(req, res, next) {
    try {
      const { newPin, password } = req.body;
      const result = await userService.changePin(req.user.id, newPin, password);
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async initiatePhoneNumberChange(req, res, next) {
    try {
      const { newPhoneNumber, password } = req.body;
      const result = await userService.initiatePhoneNumberChange(
        req.user.id,
        newPhoneNumber,
        password
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.log(error, "error");

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async completePhoneNumberChange(req, res, next) {
    try {
      const { otp } = req.body;
      const result = await userService.completePhoneNumberChange(
        req.user.id,
        otp
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async initiateEmailChange(req, res, next) {
    try {
      const { newEmail, password } = req.body;
      const result = await userService.initiateEmailChange(
        req.user.id,
        newEmail,
        password
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.log(error, "error");

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async completeEmailChange(req, res, next) {
    try {
      const { otp } = req.body;
      const result = await userService.completeEmailChange(req.user.id, otp);
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async changeUsername(req, res, next) {
    try {
      const { newUsername, password } = req.body;
      const result = await userService.changeUsername(
        req.user.id,
        newUsername,
        password
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async deactivateAccount(req, res, next) {
    try {
      const { reason, password } = req.body;
      const result = await userService.deactivateAccount(
        req.user.id,
        reason,
        password
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async initiateChangePassword(req, res, next) {
    try {
      const result = await userService.initiateChangePassword(req.user.id);
      
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.log(error, "lll");

      
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async listBanks(req, res, next) {
    try {
      const banks = await userService.listBanks();
      res
        .status(200)
        .json(successMessage(banks, "Banks retrieved successfully"));
    } catch (error) {
      console.log(error, "error");
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async validateAccountNumber(req, res, next) {
    try {
      const { bankCode, accountNumber } = req.body;
      const accountDetails = await userService.validateAccountNumber(
        bankCode,
        accountNumber
      );
      res
        .status(200)
        .json(successMessage(accountDetails, "Account validated successfully"));
    } catch (error) {
      console.log(error, "error");
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async addBankAccount(req, res, next) {
    try {
      const {
        bankName,
        bankCode,
        accountNumber,
        accountName,
        password,
        bankLogo,
      } = req.body;
      const newAccount = await userService.addBankAccount(
        req.user.id,
        { bankName, bankCode, accountNumber, accountName, bankLogo },
        password
      );
      res
        .status(201)
        .json(successMessage(newAccount, "Bank account added successfully"));
    } catch (error) {
      console.log(error, "error");
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async deleteBankAccount(req, res, next) {
    try {
      const { password, bankId } = req.body;
      const result = await userService.deleteBankAccount(
        req.user.id,
        bankId,
        password
      );
      res.status(200).json(successMessage(null, result.message));
    } catch (error) {
      console.log(error, "error");
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }
  async loginWithPasscode(req, res) {
    try {
      const { email, username, passcode } = req.body;

      
      const normalizedEmail = email ? email.toLowerCase() : null;

      const { user, token, refreshToken } = await userService.loginWithPasscode(
        req,
        normalizedEmail,
        username,
        passcode
      );

      res
        .status(200)
        .json(
          successMessage(
            { userDetails: user, token, refreshToken },
            "Login successful"
          )
        );
    } catch (error) {
      console.error(error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async getLinkedBankAccounts(req, res) {
    try {
      const userId = req.user.id;
      
      const user = await userService.getUserDetails(userId);
      const bankAccounts = user.BankAccount || [];
      res
        .status(200)
        .json(
          successMessage(
            bankAccounts,
            "Linked bank accounts retrieved successfully"
          )
        );
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async logout(req, res) {
    try {
      await req.user.update({ currentSessionId: null });
      res.status(200).json(successMessage(null, "Logout successful"));
    } catch (error) {
      res.status(500).json(errorMessage(null, "An unexpected error occurred"));
    }
  }
}
module.exports = new UserController();
