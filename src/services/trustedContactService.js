const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");
class TrustedContactService {
  async getUserTrustedContacts(userId) {
    try {
      const contacts = await db.TrustedContact.findAll({
        where: {
          userId,
          isActive: true,
        },
        order: [["isEmergency", "DESC"], ["createdAt", "ASC"]],
      });
      return contacts;
    } catch (error) {
      console.error("Error getting trusted contacts:", error);
      throw new CustomError(500, "Failed to get trusted contacts");
    }
  }
  async createTrustedContact(userId, contactData) {
    try {
      const {
        name,
        phone,
        email,
        isEmergency = false,
        relationship,
        notificationPreference = "both",
      } = contactData;
      const existingContacts = await db.TrustedContact.count({
        where: { userId, isActive: true },
      });
      if (existingContacts >= configs.maxTrustedContacts) {
        throw new CustomError(
          400,
          `Maximum ${configs.maxTrustedContacts} trusted contacts allowed`
        );
      }
      const contact = await db.TrustedContact.create({
        userId,
        name,
        phone,
        email: email || null,
        isEmergency,
        relationship: relationship || null,
        notificationPreference,
        isActive: true,
      });
      return contact;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error creating trusted contact:", error);
      throw new CustomError(500, "Failed to create trusted contact");
    }
  }
  async updateTrustedContact(contactId, userId, updateData) {
    try {
      const contact = await db.TrustedContact.findOne({
        where: { id: contactId, userId },
      });
      if (!contact) {
        throw new CustomError(404, "Trusted contact not found");
      }
      const allowedFields = [
        "name",
        "phone",
        "email",
        "isEmergency",
        "relationship",
        "notificationPreference",
        "isActive",
      ];
      const updateFields = {};
      allowedFields.forEach((field) => {
        if (updateData[field] !== undefined) {
          updateFields[field] = updateData[field];
        }
      });
      await contact.update(updateFields);
      return contact;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error updating trusted contact:", error);
      throw new CustomError(500, "Failed to update trusted contact");
    }
  }
  async deleteTrustedContact(contactId, userId) {
    try {
      const contact = await db.TrustedContact.findOne({
        where: { id: contactId, userId },
      });
      if (!contact) {
        throw new CustomError(404, "Trusted contact not found");
      }
      await contact.destroy();
      return { message: "Trusted contact deleted successfully" };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error deleting trusted contact:", error);
      throw new CustomError(500, "Failed to delete trusted contact");
    }
  }
}
module.exports = new TrustedContactService();
