const db = require("@/database");
const ProviderAccountService = require("@/services/ProviderAccountService");
const BaniBankService = require("@/utilityService/BaniBankService");
const CustomError = require("@/helpers/CustomError");

// Mock the BaniBankService
jest.mock("@/utilityService/BaniBankService");

describe("ProviderAccountService", () => {
  let mockUser;
  let mockPersonalInfo;
  let mockUserAccount;

  beforeEach(async () => {
    // Clear all mocks before each test
    jest.clearAllMocks();

    // Create mock data
    mockUser = {
      id: 1,
      email: "test@example.com",
      personalInfo: {
        firstName: "John",
        lastName: "Doe",
        phone: "+2348012345678",
        address: "123 Test Street",
        state: "Lagos",
        city: "Ikeja",
        bvn: "12345678901",
        dateOfBirth: "1990-01-01",
      },
      userAccounts: [
        {
          id: 1,
          currency: "NGN",
          accountNumber: "1234567890",
          balance: 0,
        },
      ],
    };

    // Mock BaniBankService response
    BaniBankService.prototype.createCustomerAndAccount.mockResolvedValue({
      status: true,
      message: "Make payment.",
      status_code: 201,
      payment_reference: "WMPay-test123",
      holder_account_number: "7470000000",
      holder_bank_name: "Casa Bank",
      account_name: "John Doe",
      customer_ref: "cust_123",
    });
  });

  describe("createProviderAccount", () => {
    it("should create a Bani provider account successfully", async () => {
      // Mock database queries
      db.User.findByPk = jest.fn().mockResolvedValue(mockUser);
      db.ProviderAccount.findOne = jest.fn().mockResolvedValue(null);
      db.ProviderAccount.create = jest.fn().mockImplementation((data) =>
        Promise.resolve({
          id: 1,
          ...data,
        })
      );

      const result = await ProviderAccountService.createProviderAccount(
        1,
        "bani"
      );

      // Verify the result
      expect(result).toBeDefined();
      expect(result.provider).toBe("bani");
      expect(result.accountNumber).toBe("7470000000");
      expect(result.bankName).toBe("Casa Bank");
      expect(result.status).toBe("pending");

      // Verify BaniBankService was called with correct parameters
      expect(
        BaniBankService.prototype.createCustomerAndAccount
      ).toHaveBeenCalledWith(
        {
          customerFirstName: "John",
          customerLastName: "Doe",
          customerPhone: "+2348012345678",
          customerEmail: "test@example.com",
          customerAddress: "123 Test Street",
          customerState: "Lagos",
          customerCity: "Ikeja",
        },
        expect.objectContaining({
          holderLegalNumber: "12345678901",
          countryCode: "NG",
          payCurrency: "NGN",
          holderAccountType: "permanent",
        })
      );
    });

    it("should throw error if user has no NGN account", async () => {
      // Mock user without NGN account
      const userWithoutNGNAccount = {
        ...mockUser,
        userAccounts: [],
      };
      db.User.findByPk = jest.fn().mockResolvedValue(userWithoutNGNAccount);

      await expect(
        ProviderAccountService.createProviderAccount(1, "bani")
      ).rejects.toThrow(
        new CustomError(400, "User must have a NGN account first")
      );
    });

    it("should throw error if provider account already exists", async () => {
      // Mock existing provider account
      db.User.findByPk = jest.fn().mockResolvedValue(mockUser);
      db.ProviderAccount.findOne = jest.fn().mockResolvedValue({
        id: 1,
        provider: "bani",
      });

      await expect(
        ProviderAccountService.createProviderAccount(1, "bani")
      ).rejects.toThrow(
        new CustomError(400, "Provider account already exists")
      );
    });

    it("should throw error if Bani service fails", async () => {
      // Mock BaniBankService failure
      BaniBankService.prototype.createCustomerAndAccount.mockResolvedValue({
        status: false,
        message: "Failed to create account",
      });

      db.User.findByPk = jest.fn().mockResolvedValue(mockUser);
      db.ProviderAccount.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        ProviderAccountService.createProviderAccount(1, "bani")
      ).rejects.toThrow(new CustomError(400, "Failed to create Bani account"));
    });
  });

  describe("getUserProviderAccounts", () => {
    it("should return all provider accounts for a user", async () => {
      const mockProviderAccounts = [
        {
          id: 1,
          provider: "bani",
          accountNumber: "7470000000",
        },
        {
          id: 2,
          provider: "fincra",
          accountNumber: "1234567890",
        },
      ];

      db.ProviderAccount.findAll = jest
        .fn()
        .mockResolvedValue(mockProviderAccounts);

      const result = await ProviderAccountService.getUserProviderAccounts(1);

      expect(result).toEqual(mockProviderAccounts);
      expect(db.ProviderAccount.findAll).toHaveBeenCalledWith({
        where: { userId: 1 },
        include: expect.any(Array),
      });
    });
  });

  describe("updateProviderAccountStatus", () => {
    it("should update provider account status", async () => {
      const mockProviderAccount = {
        id: 1,
        provider: "bani",
        status: "pending",
      };

      db.ProviderAccount.findByPk = jest
        .fn()
        .mockResolvedValue(mockProviderAccount);
      mockProviderAccount.update = jest.fn().mockImplementation((data) =>
        Promise.resolve({
          ...mockProviderAccount,
          ...data,
        })
      );

      const result = await ProviderAccountService.updateProviderAccountStatus(
        1,
        "active"
      );

      expect(result.status).toBe("active");
      expect(mockProviderAccount.update).toHaveBeenCalledWith({
        status: "active",
      });
    });

    it("should throw error if provider account not found", async () => {
      db.ProviderAccount.findByPk = jest.fn().mockResolvedValue(null);

      await expect(
        ProviderAccountService.updateProviderAccountStatus(1, "active")
      ).rejects.toThrow(new CustomError(404, "Provider account not found"));
    });
  });
});
