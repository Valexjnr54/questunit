import constant from "@/config/constant";
import db from "@/database";
//  import { v4 as uuidv4 } from 'uuid';

const crypto = require("crypto");
export const generateSixDigitToken = () => {
  let tokenNumber = "";
  // if (process.env.NODE_ENV !== "production") {
  //   tokenNumber = "123456";
  // } else {
  //   tokenNumber = crypto.randomInt(0, 1000000);
  // }
  tokenNumber = crypto.randomInt(0, 1000000);

  return tokenNumber.toString().padStart(6, "0");
};
export const generateReferralNumber = () => {
  const tokenNumber = crypto.randomInt(0, 1000000);
  return tokenNumber.toString().padStart(6, "0");
};

export const successMessage = (data, message = "") => {
  let reponse = { success: true, data: data, message: message };
  return reponse;
};
export const errorMessage = (data, message = "") => {
  let response = { success: false, data: data, message: message };
  return response;
};
export const generateToken = (data) => {
  const token = crypto.randomBytes(32).toString("hex");
  return token;
};
export const generatePassword = (password) => {
  const salt = crypto.randomBytes(32).toString("hex");
  const hash = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha512")
    .toString("hex");
  return { salt, hash };
};
export const verifyPassword = (password, hash, salt) => {
  const hashVerify = crypto
    .pbkdf2Sync(password, salt, 100000, 64, "sha512")
    .toString("hex");
  return hash === hashVerify;
};

export const formatDOB = (dob) => {
  const date = new Date(dob);
  if (isNaN(date.getTime())) {
    throw new CustomError(
      400,
      "Invalid date of birth format. Use 'dd/mm/yyyy'."
    );
  }
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Month is zero-based
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

export const Gender = {
  Male: "Male",
  Female: "Female",
};

// Function to get the gender value
export const getGenderValue = (gender) => {
  switch (gender) {
    case Gender.Male:
      return 0;
    case Gender.Female:
      return 1;
    default:
      throw new Error("Invalid gender value");
  }
};
export const generateRandomNDigitNumber = (numDigits) => {
  const min = Math.pow(10, numDigits - 1);
  const max = Math.pow(10, numDigits) - 1;

  return String(Math.floor(Math.random() * (max - min + 1)) + min);
};

export const generateMembershipNo = (length = 8) => {
  if (length < 1) {
    throw new Error("Length must be at least 1.");
  }
  const min = Math.pow(10, length - 1); // Minimum value for the length
  const max = Math.pow(10, length) - 1; // Maximum value for the length

  return String(Math.floor(Math.random() * (max - min + 1)) + min);
};

export const generateTransactionTrackingRef = (
  membershipNo,
  prefix = "SYARPA/WAAS"
) => {
  if (!membershipNo) {
    throw new Error(
      "Membership number is required to generate the tracking reference."
    );
  }
  const timestamp = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  return `${prefix}/${membershipNo}/${timestamp}`;
};
export const generateTransactionReference = (provider = "#") => {
  const constantPart = "Blm";
  const randomPart = Math.floor(Math.random() * 1000000);
  const timestampPart = new Date().getTime();

  const transactionReference =
    constantPart + randomPart + "_" + timestampPart + "_" + provider;
  return transactionReference;
};
export const getExchangeRate = (fromCurrency, toCurrency) => {
  const rate = 1700;
  // const rate = 0.00217;

  return rate;
};

/**
 * Filters an object by the provided keys.
 * @param {Object} data - The original data object.
 * @param {Array<string>} keys - Array of keys to extract from the data object.
 * @returns {Object} - A new object containing only the specified key-value pairs.
 */
export const filterDataByKeysForGreyStone = (data, keys) => {
  return keys.reduce((filtered, key) => {
    if (data.hasOwnProperty(key)) {
      filtered[key] = data[key];
    }
    return filtered;
  }, {});
};
export const getAirtimeServiceType = (merchantName) => {
  const serviceTypes = {
    MTN: "MTNVTU",
    GLO: "GLOVTU",
    AIRTEL: "AIRTELVTU",
    "9MOBILE": "ETISALATVTU",
  };
  return serviceTypes[merchantName.toUpperCase()] || "";
};

export const getCurrentDate = () => {
  let date = new Date().getDate();
  let month = new Date().getMonth() + 1;
  let year = new Date().getFullYear();
  if (date < 10) {
    date = `0${date}`;
  }
  if (month < 10) {
    month = `0${month}`;
  }
  let currentdate = year + "-" + month + "-" + date;
  return currentdate;
};

export const formatAmount = (amount, currencyString, toWholeNumber = false) => {
  let currency = "";
  if (currencyString === constant.currencyTypes.naira) {
    currency = "\u20A6";
  } else if (currencyString === constant.currencyTypes.dollar) {
    currency = "$";
  }

  if (toWholeNumber) {
    const value = Math.round(Number(amount));
    return currency + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  let formattedAmount = (+amount || 0).toFixed(2).toString();
  if (!formattedAmount.includes(".")) {
    formattedAmount = `${amount}.00`;
  }
  formattedAmount = formattedAmount.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return currency + formattedAmount;
};

export const formatServiceName = (serviceName) => {
  return serviceName
    .split("_") // Split the string into an array by underscores
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1)) // Capitalize each word
    .join(" "); // Join the words back with a space
};

export const calculateRoi = (roiStructure, durationInMonths) => {
  if (typeof roiStructure === "string") {
    // Parse the JSON string into an object
    roiStructure = JSON.parse(roiStructure);
  }

  if (typeof roiStructure === "number") {
    // Handle flat ROI case
    return roiStructure;
  }

  console.log(roiStructure, "roiStructure");
  console.log(typeof roiStructure, "roiStructuretype");

  // Extract available durations (keys of roiStructure) and sort them
  const availableDurations = Object.keys(roiStructure)
    .map(Number) // Convert keys to numbers
    .sort((a, b) => a - b);
  console.log(availableDurations, "availableDurations");

  // If durationInMonths is smaller than the first duration, return the first ROI
  if (durationInMonths < availableDurations[0]) {
    return roiStructure[availableDurations[0]];
  }

  // Iterate through the available durations to find the correct ROI
  for (let i = 0; i < availableDurations.length; i++) {
    const currentDuration = availableDurations[i];
    const nextDuration = availableDurations[i + 1];

    // If the durationInMonths is less than the next available duration, return the current ROI
    if (
      durationInMonths >= currentDuration &&
      (!nextDuration || durationInMonths < nextDuration)
    ) {
      console.log(currentDuration, "currentDuration");
      console.log(durationInMonths, "durationInMonths");
      console.log(roiStructure, "roiStructure");
      return roiStructure[currentDuration];
    }
  }
  console.log(
    availableDurations[availableDurations.length - 1],
    "availableDurations[availableDurations.length - 1]"
  );

  // If durationInMonths exceeds the last available duration, return the highest ROI
  return roiStructure[availableDurations[availableDurations.length - 1]];
};

export const formatDOB_MDY = (dob) => {
  const dateOfBirth = new Date(dob);

  console.log(dateOfBirth, "dateOfBirth");

  const month = String(dateOfBirth.getMonth() + 1).padStart(2, "0");
  const day = String(dateOfBirth.getDate()).padStart(2, "0");
  const year = dateOfBirth.getFullYear();
  return `${month}-${day}-${year}`;
};
export const parseDateForTest = (dateString) => {
  // Parse the date string into a Date object
  const date = new Date(dateString);

  // Array of month names
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Get day, month, and year
  const day = String(date.getDate()).padStart(2, "0");
  const month = monthNames[date.getMonth()];
  const year = date.getFullYear();

  // Return formatted date
  return `${day}-${month}-${year}`;
};

export const generateUniqueAccountNumber = async (length, model) => {
  let isUnique = false;
  let accountNumber;

  while (!isUnique) {
    accountNumber = generateMembershipNo(length);
    const existingAccount = await model.findOne({
      where: { accountNumber },
      // transaction: t,
    });

    if (!existingAccount) {
      isUnique = true; // Exit the loop if the account number is unique
    }
  }

  return accountNumber;
};
export const generateRandomString = (length) => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

export const verifyUserIdentity = async (id_type, id_number, user_id) => {
  const timestamp = new Date().toISOString();
  const api_key = process.env.SMILE_ID_API_KEY;

  const partner_id = process.env.SMILE_ID_PARTNER_ID;
  const hmac = crypto.createHmac("sha256", api_key);

  hmac.update(timestamp, "utf8");
  hmac.update(partner_id, "utf8");
  hmac.update("sid_request", "utf8");

  const signature = hmac.digest().toString("base64");
  let job_id = generateMembershipNo(13);

  const options = {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      callback_url: process.env.SMILE_ID_CALLBACK_URL,
      country: "NG",
      id_number,
      id_type,
      partner_id,
      partner_params: {
        job_type: "5",
        job_id: job_id,
        user_id,
      },
      signature,
      source_sdk: "rest_api",
      source_sdk_version: "1.0.0",
      timestamp,
    }),
  };

  const response = await fetch(
    // "https://testapi.smileidentity.com/v1/async_id_verification",
    "https://testapi.smileidentity.com/v1/async_id_verification",
    // "https://api.smileidentity.com/v1/async_id_verification",
    options
  );

  const responseData = await response.json();

  console.log(responseData, "ffhfhfhh");

  return responseData.success;
};

export const generateInviteCode = (length = 8) => {
  // Define characters to use in the invite code
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Removed similar looking characters (0, O, 1, I)
  let result = "";

  // Generate a random string of specified length
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters.charAt(randomIndex);
  }

  // Add a timestamp hash to ensure uniqueness
  const timestamp = Date.now().toString(36).slice(-4);

  // Combine the random string with the timestamp hash
  return `${result}-${timestamp}`;
};

/**
 * Generates a simple numeric code for verification purposes
 * @param {number} length - Length of the verification code (default: 6)
 * @returns {string} - The generated verification code
 */
export const generateVerificationCode = (length = 6) => {
  // Define characters to use in the verification code (only numbers)
  const characters = "0123456789";
  let result = "";

  // Generate a random string of specified length
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters.charAt(randomIndex);
  }

  return result;
};

// Helper function to convert months to days
export const convertMonthsToDays = (structure) => {
  const convertedStructure = {};
  const DAYS_IN_MONTH = 30; // Using 30 days as an average month

  // Standard durations for the UI in days
  const standardDurations = [7, 30, 60, 90, 180, 365, 730];

  // Convert each month entry to days
  Object.entries(structure).forEach(([months, rate]) => {
    const days = parseInt(months) * DAYS_IN_MONTH;
    convertedStructure[days] = rate;
  });

  // Ensure all standard durations are covered
  standardDurations.forEach((days) => {
    if (!convertedStructure[days]) {
      // Find the closest duration that's available
      const availableDays = Object.keys(convertedStructure).map(Number);
      const closestDay = findClosestDuration(days, availableDays);

      if (closestDay) {
        convertedStructure[days] = convertedStructure[closestDay];
      }
    }
  });

  return convertedStructure;
};

// Helper function to find the closest duration
export const findClosestDuration = (targetDays, availableDays) => {
  if (availableDays.length === 0) return null;

  // Sort available days
  availableDays.sort((a, b) => a - b);

  // If target is less than smallest available, use smallest
  if (targetDays <= availableDays[0]) {
    return availableDays[0];
  }

  // If target is greater than largest available, use largest
  if (targetDays >= availableDays[availableDays.length - 1]) {
    return availableDays[availableDays.length - 1];
  }

  // Find the closest duration
  let closest = availableDays[0];
  let closestDiff = Math.abs(targetDays - closest);

  for (let i = 1; i < availableDays.length; i++) {
    const currentDiff = Math.abs(targetDays - availableDays[i]);
    if (currentDiff < closestDiff) {
      closest = availableDays[i];
      closestDiff = currentDiff;
    }
  }

  return closest;
};
/**
 * Safely get metadata as an object
 * @param {Object|string} metaData - Metadata that might be a string or object
 * @returns {Object} Metadata as an object
 */
export const safeGetMetadata = (metaData) => {
  if (!metaData) return {};

  try {
    if (typeof metaData === "string") {
      return JSON.parse(metaData);
    }
    return metaData;
  } catch (error) {
    console.error("Error parsing metadata:", error);
    return {};
  }
};

/**
 * Safely update metadata
 * @param {Object|string} existingMetaData - Existing metadata
 * @param {Object} newData - New data to add to metadata
 * @returns {Object} Updated metadata
 */
export const safeUpdateMetadata = (existingMetaData, newData) => {
  const safeMetaData = safeGetMetadata(existingMetaData);
  return {
    ...safeMetaData,
    ...newData,
  };
};

// module.exports = {
//   safeGetMetadata,
//   safeUpdateMetadata
// };

export const generateUniqueOrderRef = async (length) => {
  let isUnique = false;
  let orderRef;

  while (!isUnique) {
    orderRef = generateRandomString(length); // Generate a new orderRef
    const existingOrder = await db.UserAccount.findOne({
      where: { orderRef },
    });

    if (!existingOrder) {
      isUnique = true; // Exit the loop if the orderRef is unique
    }
  }

  return orderRef;
};
