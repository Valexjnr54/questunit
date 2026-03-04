const CustomError = require("@/helpers/CustomError");
const authService = require("../services/authService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
import * as configs from "@/config";
const axios = require('axios');

class AuthController {
  async startRegistration(req, res) {
    try {
      const { phone, email } = req.body;
      const result = await authService.startRegistration(phone, email);

      res.status(200).json(successMessage(result, "OTP sent successfully"));
    } catch (error) {
      console.error("Error in startRegistration:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async verifyOtp(req, res) {
    try {
      const { phone, email, otp } = req.body;
      const result = await authService.verifyOtp(phone, email, otp);

      res.status(200).json(successMessage(result, "OTP verified successfully"));
    } catch (error) {
      console.error("Error in verifyOtp:", error);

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
      const { phone, email } = req.body;
      const result = await authService.resendOtp(phone, email);

      res.status(200).json(successMessage(result, "OTP resent successfully"));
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

  async completeRegistration(req, res) {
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
      } = req.body;

      const result = await authService.completeRegistration({
        phone,
        email,
        firstName,
        lastName,
        password,
        role,
        dateOfBirth,
        gender,
      });

      res
        .status(201)
        .json(successMessage(result, "Registration completed successfully"));
    } catch (error) {
      console.error("Error in completeRegistration:", error);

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
      const { phone, email, password } = req.body;
      const identifier = phone || email;

      const result = await authService.login(identifier, password);

      res.status(200).json(successMessage(result, "Login successful"));
    } catch (error) {
      console.error("Error in login:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async googleSignIn(req, res) {
    try {
      const { idToken, role } = req.body;
      const result = await authService.socialSignIn("google", idToken, role);

      res.status(200).json(successMessage(result, "Login successful"));
    } catch (error) {
      console.error("Error in googleSignIn:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async googleCallback(req, res) {
    try {
      const { code, role } = req.query;

      if (!code) {
        return res.status(400).json(errorMessage(null, "Missing authorization code"));
      }

      const tokenResp = await axios.post(
        'https://oauth2.googleapis.com/token',
        new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: process.env.GOOGLE_REDIRECT_URI,
          grant_type: 'authorization_code',
        }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      const data = tokenResp.data;

      if (!data || !data.id_token) {
        throw new CustomError(400, 'Failed to obtain tokens from Google');
      }

      const tokens = {
        accessToken: data.access_token || null,
        refreshToken: data.refresh_token || null,
        idToken: data.id_token,
        raw: data,
        expiresAt: data.expires_in ? Date.now() + data.expires_in * 1000 : null,
      };

      const result = await authService.socialSignIn('google', data.id_token, role, tokens);

      return res.status(200).json(successMessage(result, 'Login successful'));
    } catch (error) {
      console.error('Error in googleCallback:', error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res.status(500).json(errorMessage(null, 'An unexpected error occurred'));
      }
    }
  }

  async appleSignIn(req, res) {
    try {
      const { idToken, role } = req.body;
      const result = await authService.socialSignIn("apple", idToken, role);

      res.status(200).json(successMessage(result, "Login successful"));
    } catch (error) {
      console.error("Error in appleSignIn:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async appleCallback(req, res) {
    try {
      const { code, role } = req.query;

      if (!code) {
        return res.status(400).json(errorMessage(null, "Missing authorization code"));
      }

      if (!process.env.APPLE_CLIENT_ID || !process.env.APPLE_CLIENT_SECRET) {
        throw new CustomError(500, 'Apple client credentials not configured on server');
      }

      const tokenResp = await axios.post(
        'https://appleid.apple.com/auth/token',
        new URLSearchParams({
          code,
          client_id: process.env.APPLE_CLIENT_ID,
          client_secret: process.env.APPLE_CLIENT_SECRET,
          grant_type: 'authorization_code',
        }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      const data = tokenResp.data;

      if (!data || (!data.id_token && !data.access_token)) {
        throw new CustomError(400, 'Failed to obtain tokens from Apple');
      }

      const tokens = {
        accessToken: data.access_token || null,
        refreshToken: data.refresh_token || null,
        idToken: data.id_token || null,
        raw: data,
        expiresAt: data.expires_in ? Date.now() + data.expires_in * 1000 : null,
      };

      const idTokenToUse = data.id_token || data.access_token;

      const result = await authService.socialSignIn('apple', idTokenToUse, role, tokens);

      return res.status(200).json(successMessage(result, 'Login successful'));
    } catch (error) {
      console.error('Error in appleCallback:', error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res.status(500).json(errorMessage(null, 'An unexpected error occurred'));
      }
    }
  }

  async forgotPassword(req, res) {
    try {
      const { phone, email } = req.body;
      const result = await authService.forgotPassword(phone, email);

      res
        .status(200)
        .json(successMessage(result, "Password reset instructions sent"));
    } catch (error) {
      console.error("Error in forgotPassword:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async resetPassword(req, res) {
    try {
      const { phone, email, otp, newPassword } = req.body;
      const identifier = phone || email;

      const result = await authService.resetPassword(
        identifier,
        otp,
        newPassword
      );

      res
        .status(200)
        .json(successMessage(result, "Password reset successfully"));
    } catch (error) {
      console.error("Error in resetPassword:", error);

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
      await authService.logout(req.user.id);

      res.status(200).json(successMessage(null, "Logout successful"));
    } catch (error) {
      console.error("Error in logout:", error);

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
      const userDetails = await authService.getCurrentUser(userId);

      res
        .status(200)
        .json(
          successMessage(userDetails, "User details retrieved successfully")
        );
    } catch (error) {
      console.error("Error in getCurrentUser:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async uploadOnboardingDocument(req, res) {
    try {
      const { phone, email, documentType } = req.body;
      let documentUrl = req.body.documentUrl;

      // If a file was uploaded via multipart/form-data, use Cloudinary URL when available
      if (req.file) {
        const baseUrl = `${req.protocol}://${req.get("host")}`;
        documentUrl = req.file.cloudinaryUrl || `${baseUrl}/uploads/documents/${req.file.filename}`;
      }

      if (!documentUrl) {
        return res
          .status(400)
          .json(errorMessage(null, "Either a file upload or documentUrl is required"));
      }

      if (!documentType) {
        return res
          .status(400)
          .json(errorMessage(null, "documentType is required"));
      }

      if (!phone && !email) {
        return res
          .status(400)
          .json(errorMessage(null, "phone or email is required to identify the user"));
      }

      const result = await authService.uploadOnboardingDocument({
        phone,
        email,
        documentType,
        documentUrl,
        documentNumber: req.body.documentNumber,
        description: req.body.description,
      });

      return res
        .status(201)
        .json(successMessage(result, "Document uploaded successfully"));
    } catch (error) {
      console.error("Error in uploadOnboardingDocument:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }

  async getOnboardingDocuments(req, res) {
    try {
      const { phone, email } = req.query;

      if (!phone && !email) {
        return res
          .status(400)
          .json(errorMessage(null, "phone or email query param is required"));
      }

      const result = await authService.getOnboardingDocuments({ phone, email });

      return res
        .status(200)
        .json(successMessage(result, "Documents retrieved successfully"));
    } catch (error) {
      console.error("Error in getOnboardingDocuments:", error);

      if (error instanceof CustomError) {
        res.status(error.statusCode).json(errorMessage(null, error.message));
      } else {
        res
          .status(500)
          .json(errorMessage(null, "An unexpected error occurred"));
      }
    }
  }
}

module.exports = new AuthController();
