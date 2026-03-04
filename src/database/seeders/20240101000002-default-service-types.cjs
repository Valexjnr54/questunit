"use strict";

const configs = require("../../config/constant");

module.exports = {
  async up(queryInterface, Sequelize) {
    const serviceTypes = [
      // Cleaning Service Types
      {
        serviceId: 1, // House Cleaning
        name: "Standard Cleaning",
        description: "Regular house cleaning service",
        basePrice: 5000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 120,
        requirements: JSON.stringify([
          "Cleaning supplies",
          "Vacuum cleaner",
          "Mop and bucket",
        ]),
        iconUrl: "https://cloudinary.com/standard-cleaning-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 1, // House Cleaning
        name: "Premium Cleaning",
        description: "Premium house cleaning with extra attention to detail",
        basePrice: 8000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 180,
        requirements: JSON.stringify([
          "Premium cleaning supplies",
          "Professional vacuum cleaner",
          "Steam cleaner",
        ]),
        iconUrl: "https://cloudinary.com/premium-cleaning-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 2, // Deep Cleaning
        name: "Deep Clean",
        description: "Thorough deep cleaning service",
        basePrice: 8000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 240,
        requirements: JSON.stringify([
          "Professional cleaning supplies",
          "Steam cleaner",
          "Ladder",
        ]),
        iconUrl: "https://cloudinary.com/deep-clean-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 3, // Office Cleaning
        name: "Office Cleaning",
        description: "Commercial office cleaning service",
        basePrice: 10000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 180,
        requirements: JSON.stringify([
          "Commercial cleaning supplies",
          "Industrial vacuum cleaner",
        ]),
        iconUrl: "https://cloudinary.com/office-cleaning-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Cooking Service Types
      {
        serviceId: 4, // Home Cooking
        name: "Home Cooking",
        description: "Delicious home-cooked meals",
        basePrice: 3000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 90,
        requirements: JSON.stringify([
          "Cooking utensils",
          "Quality ingredients",
        ]),
        iconUrl: "https://cloudinary.com/home-cooking-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 5, // Meal Prep
        name: "Weekly Meal Prep",
        description: "Weekly meal preparation service",
        basePrice: 15000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 300,
        requirements: JSON.stringify([
          "Cooking utensils",
          "Storage containers",
          "Quality ingredients",
        ]),
        iconUrl: "https://cloudinary.com/meal-prep-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 6, // Catering
        name: "Event Catering",
        description: "Event catering service",
        basePrice: 25000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 480,
        requirements: JSON.stringify([
          "Catering equipment",
          "Quality ingredients",
          "Food safety certification",
        ]),
        iconUrl: "https://cloudinary.com/catering-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Gardening Service Types
      {
        serviceId: 7, // Lawn Maintenance
        name: "Lawn Mowing",
        description: "Regular lawn mowing and maintenance",
        basePrice: 4000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 120,
        requirements: JSON.stringify([
          "Lawn mower",
          "Garden tools",
          "Safety equipment",
        ]),
        iconUrl: "https://cloudinary.com/lawn-mowing-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 8, // Landscape Design
        name: "Landscape Design",
        description: "Professional landscape design service",
        basePrice: 20000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 240,
        requirements: JSON.stringify([
          "Design software",
          "Garden tools",
          "Plant knowledge",
        ]),
        iconUrl: "https://cloudinary.com/landscape-design-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Maintenance Service Types
      {
        serviceId: 9, // Home Repairs
        name: "Basic Repairs",
        description: "Basic home repair services",
        basePrice: 6000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 120,
        requirements: JSON.stringify([
          "Basic tools",
          "Repair materials",
          "Handyman skills",
        ]),
        iconUrl: "https://cloudinary.com/basic-repairs-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 10, // Plumbing
        name: "Plumbing Service",
        description: "Professional plumbing repair and installation",
        basePrice: 8000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 180,
        requirements: JSON.stringify([
          "Plumbing tools",
          "Plumbing materials",
          "Licensed plumber",
        ]),
        iconUrl: "https://cloudinary.com/plumbing-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Delivery Service Types
      {
        serviceId: 11, // Food Delivery
        name: "Food Delivery",
        description: "Fast food delivery service",
        basePrice: 1000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 45,
        requirements: JSON.stringify([
          "Vehicle",
          "Delivery bags",
          "GPS navigation",
        ]),
        iconUrl: "https://cloudinary.com/food-delivery-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 12, // Package Delivery
        name: "Package Delivery",
        description: "Secure package delivery service",
        basePrice: 1500,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 60,
        requirements: JSON.stringify([
          "Vehicle",
          "Secure storage",
          "GPS navigation",
        ]),
        iconUrl: "https://cloudinary.com/package-delivery-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Other Service Types
      {
        serviceId: 13, // Academic Tutoring
        name: "Academic Tutoring",
        description: "One-on-one academic tutoring",
        basePrice: 3000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 60,
        requirements: JSON.stringify([
          "Educational materials",
          "Teaching experience",
          "Subject expertise",
        ]),
        iconUrl: "https://cloudinary.com/tutoring-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 14, // Hair Styling
        name: "Hair Styling",
        description: "Professional hair styling service",
        basePrice: 5000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 90,
        requirements: JSON.stringify([
          "Hair styling tools",
          "Quality products",
          "Styling experience",
        ]),
        iconUrl: "https://cloudinary.com/hair-styling-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 15, // Personal Training
        name: "Personal Training",
        description: "Personal fitness training sessions",
        basePrice: 4000,
        currency: "NGN",
        isActive: true,
        estimatedDuration: 60,
        requirements: JSON.stringify([
          "Fitness equipment",
          "Training certification",
          "Motivation skills",
        ]),
        iconUrl: "https://cloudinary.com/personal-training-icon.png",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await queryInterface.bulkInsert("ServiceTypes", serviceTypes, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("ServiceTypes", null, {});
  },
};
