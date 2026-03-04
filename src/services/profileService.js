const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");

class ProfileService {
  
  async getProfile(userId) {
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
              "bio",
              "address",
              "city",
              "state",
              "country",
              "profilePhoto",
              "hourlyRate",
              "skills",
              "experience",
              "averageRating",
            ],
          },
          {
            model: db.Wallet,
            attributes: ["balance", "currency", "isActive"],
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
          "lastLoginAt",
          "createdAt",
        ],
      });

      if (!user) {
        throw new CustomError(404, "User not found");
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
          facialVerificationStatus: user.facialVerificationStatus,
          lastLoginAt: user.lastLoginAt,
          createdAt: user.createdAt,
        },
        profile: user.UserProfile,
        wallet: user.Wallet,
      };
    } catch (error) {
      console.error("Error in getProfile:", error);
      throw error;
    }
  }

  
  async updateProfile(userId, updateData) {
    try {
      const user = await db.User.findByPk(userId, {
        include: [{ model: db.UserProfile }],
      });

      if (!user) {
        throw new CustomError(404, "User not found");
      }

      
      const profileUpdateData = {};
      const allowedProfileFields = [
        "firstName",
        "lastName",
        "dob",
        "gender",
        "bio",
        "address",
        "city",
        "state",
        "country",
        "profilePhoto",
        "hourlyRate",
        "skills",
        "experience",
      ];

      allowedProfileFields.forEach((field) => {
        if (updateData[field] !== undefined) {
          profileUpdateData[field] = updateData[field];
        }
      });

      if (Object.keys(profileUpdateData).length > 0) {
        if (user.UserProfile) {
          await user.UserProfile.update(profileUpdateData);
        } else {
          await db.UserProfile.create({
            userId: user.id,
            ...profileUpdateData,
          });
        }
      }

      
      if (
        updateData.firstName &&
        updateData.lastName &&
        user.onboardingStep === "phone_verification"
      ) {
        await user.update({
          onboardingStep: "profile_setup",
        });
      }

      
      return await this.getProfile(userId);
    } catch (error) {
      console.error("Error in updateProfile:", error);
      throw error;
    }
  }

  
  async uploadDocument(userId, documentData) {
    try {
      const user = await db.User.findByPk(userId);
      if (!user) {
        throw new CustomError(404, "User not found");
      }

      
      const existingDocument = await db.Document.findOne({
        where: {
          userId,
          type: documentData.documentType,
          status: {
            [db.Sequelize.Op.ne]: "rejected", 
          },
        },
      });

      if (existingDocument) {
        
        await existingDocument.update({
          url: documentData.documentUrl,
          documentNumber: documentData.documentNumber,
          expiryDate: documentData.expiryDate,
          notes: documentData.description,
          status: "pending", 
        });

        return existingDocument;
      } else {
        
        const document = await db.Document.create({
          userId,
          type: documentData.documentType,
          url: documentData.documentUrl,
          documentNumber: documentData.documentNumber,
          expiryDate: documentData.expiryDate,
          notes: documentData.description,
          status: "pending",
        });

        return document;
      }
    } catch (error) {
      console.error("Error in uploadDocument:", error);
      throw error;
    }
  }

  
  async getDocuments(userId) {
    try {
      const user = await db.User.findByPk(userId);
      if (!user) {
        throw new CustomError(404, "User not found");
      }

      const documents = await db.Document.findAll({
        where: { userId },
        order: [["createdAt", "DESC"]],
      });

      return documents;
    } catch (error) {
      console.error("Error in getDocuments:", error);
      throw error;
    }
  }

  
  async getVerificationStatus(userId) {
    try {
      const user = await db.User.findByPk(userId, {
        include: [{ model: db.Document }],
      });

      if (!user) {
        throw new CustomError(404, "User not found");
      }

      
      const documentStats = {
        total: user.Documents.length,
        pending: user.Documents.filter((doc) => doc.status === "pending")
          .length,
        approved: user.Documents.filter((doc) => doc.status === "approved")
          .length,
        rejected: user.Documents.filter((doc) => doc.status === "rejected")
          .length,
      };

      
      const requiredDocuments = this.getRequiredDocuments(user.role);

      return {
        user: {
          isPhoneVerified: user.isPhoneVerified,
          isEmailVerified: user.isEmailVerified,
          facialVerificationStatus: user.facialVerificationStatus,
          accountStatus: user.status,
        },
        documents: {
          stats: documentStats,
          list: user.Documents,
          required: requiredDocuments,
        },
        overallVerification: this.calculateOverallVerification(
          user,
          documentStats
        ),
      };
    } catch (error) {
      console.error("Error in getVerificationStatus:", error);
      throw error;
    }
  }

  
  async uploadFaceVerification(userId, faceData) {
    try {
      const user = await db.User.findByPk(userId);
      if (!user) {
        throw new CustomError(404, "User not found");
      }

      
      await user.update({
        facialVerificationImage: faceData.faceImageUrl,
        facialVerificationStatus: "pending", 
      });

      return {
        facialVerificationStatus: "pending",
        message:
          "Face verification image uploaded successfully. Pending verification.",
      };
    } catch (error) {
      console.error("Error in uploadFaceVerification:", error);
      throw error;
    }
  }

  
  getRequiredDocuments(role) {
    const baseDocuments = ["nin", "passport", "drivers_license", "voters_card"];

    if (role === "renderer") {
      return [...baseDocuments, "code_of_conduct", "certification"];
    }

    return baseDocuments;
  }

  
  calculateOverallVerification(user, documentStats) {
    let score = 0;
    let totalChecks = 0;

    
    totalChecks += 1;
    if (user.isPhoneVerified) score += 1;

    
    totalChecks += 1;
    if (user.isEmailVerified) score += 1;

    
    totalChecks += 1;
    if (user.facialVerificationStatus === "verified") score += 1;

    
    totalChecks += 1;
    if (documentStats.approved >= 2) score += 1; 

    const percentage = Math.round((score / totalChecks) * 100);

    return {
      percentage,
      status:
        percentage >= 80
          ? "verified"
          : percentage >= 50
          ? "partially_verified"
          : "unverified",
      details: {
        phoneVerified: user.isPhoneVerified,
        emailVerified: user.isEmailVerified,
        faceVerified: user.facialVerificationStatus === "verified",
        documentsApproved: documentStats.approved,
      },
    };
  }
}

module.exports = new ProfileService();
