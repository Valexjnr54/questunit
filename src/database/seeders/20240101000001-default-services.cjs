"use strict";

const configs = require("../../config/constant");

module.exports = {
  async up(queryInterface, Sequelize) {
    const services = [
      // Cleaning Services
      {
        name: "House Cleaning",
        description:
          "Complete house cleaning service including dusting, vacuuming, mopping, and bathroom cleaning",
        category: configs.serviceCategories.cleaning,
        basePrice: 5000,
        duration: 120, // minutes
        requirements: JSON.stringify([
          "Cleaning supplies",
          "Vacuum cleaner",
          "Mop and bucket",
          "Cleaning chemicals",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Deep Cleaning",
        description:
          "Thorough deep cleaning service including hard-to-reach areas and detailed attention",
        category: configs.serviceCategories.cleaning,
        basePrice: 8000,
        duration: 240, // minutes
        requirements: JSON.stringify([
          "Professional cleaning supplies",
          "Vacuum cleaner",
          "Steam cleaner",
          "Ladder",
          "Cleaning chemicals",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Office Cleaning",
        description:
          "Commercial office cleaning service for businesses and workplaces",
        category: configs.serviceCategories.cleaning,
        basePrice: 10000,
        duration: 180, // minutes
        requirements: JSON.stringify([
          "Commercial cleaning supplies",
          "Industrial vacuum cleaner",
          "Floor cleaning equipment",
          "Safety equipment",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Cooking Services
      {
        name: "Home Cooking",
        description: "Delicious home-cooked meals prepared in your kitchen",
        category: configs.serviceCategories.cooking,
        basePrice: 3000,
        duration: 90, // minutes
        requirements: JSON.stringify([
          "Cooking utensils",
          "Quality ingredients",
          "Food safety knowledge",
          "Cooking experience",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Meal Prep",
        description: "Weekly meal preparation service for healthy eating",
        category: configs.serviceCategories.cooking,
        basePrice: 15000,
        duration: 300, // minutes
        requirements: JSON.stringify([
          "Cooking utensils",
          "Storage containers",
          "Quality ingredients",
          "Nutrition knowledge",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Catering",
        description: "Event catering service for parties and special occasions",
        category: configs.serviceCategories.cooking,
        basePrice: 25000,
        duration: 480, // minutes
        requirements: JSON.stringify([
          "Catering equipment",
          "Quality ingredients",
          "Food safety certification",
          "Event planning experience",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Gardening Services
      {
        name: "Lawn Maintenance",
        description:
          "Regular lawn mowing, trimming, and basic garden maintenance",
        category: configs.serviceCategories.gardening,
        basePrice: 4000,
        duration: 120, // minutes
        requirements: JSON.stringify([
          "Lawn mower",
          "Garden tools",
          "Safety equipment",
          "Basic gardening knowledge",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Landscape Design",
        description: "Professional landscape design and garden planning",
        category: configs.serviceCategories.gardening,
        basePrice: 20000,
        duration: 240, // minutes
        requirements: JSON.stringify([
          "Design software",
          "Garden tools",
          "Plant knowledge",
          "Design experience",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Maintenance Services
      {
        name: "Home Repairs",
        description: "Basic home repair and maintenance services",
        category: configs.serviceCategories.maintenance,
        basePrice: 6000,
        duration: 120, // minutes
        requirements: JSON.stringify([
          "Basic tools",
          "Repair materials",
          "Handyman skills",
          "Safety equipment",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Plumbing",
        description: "Professional plumbing repair and installation services",
        category: configs.serviceCategories.maintenance,
        basePrice: 8000,
        duration: 180, // minutes
        requirements: JSON.stringify([
          "Plumbing tools",
          "Plumbing materials",
          "Licensed plumber",
          "Safety equipment",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Delivery Services
      {
        name: "Food Delivery",
        description: "Fast and reliable food delivery service",
        category: configs.serviceCategories.delivery,
        basePrice: 1000,
        duration: 45, // minutes
        requirements: JSON.stringify([
          "Vehicle",
          "Delivery bags",
          "GPS navigation",
          "Customer service skills",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Package Delivery",
        description: "Secure package delivery and courier services",
        category: configs.serviceCategories.delivery,
        basePrice: 1500,
        duration: 60, // minutes
        requirements: JSON.stringify([
          "Vehicle",
          "Secure storage",
          "GPS navigation",
          "Reliability",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Tutoring Services
      {
        name: "Academic Tutoring",
        description: "One-on-one academic tutoring for students",
        category: configs.serviceCategories.tutoring,
        basePrice: 3000,
        duration: 60, // minutes
        requirements: JSON.stringify([
          "Educational materials",
          "Teaching experience",
          "Subject expertise",
          "Patience",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Beauty Services
      {
        name: "Hair Styling",
        description: "Professional hair styling and grooming services",
        category: configs.serviceCategories.beauty,
        basePrice: 5000,
        duration: 90, // minutes
        requirements: JSON.stringify([
          "Hair styling tools",
          "Quality products",
          "Styling experience",
          "Sanitation equipment",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Fitness Services
      {
        name: "Personal Training",
        description: "Personal fitness training and workout sessions",
        category: configs.serviceCategories.fitness,
        basePrice: 4000,
        duration: 60, // minutes
        requirements: JSON.stringify([
          "Fitness equipment",
          "Training certification",
          "Motivation skills",
          "Safety knowledge",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Pet Care Services
      {
        name: "Pet Sitting",
        description: "Professional pet sitting and care services",
        category: configs.serviceCategories.petCare,
        basePrice: 2500,
        duration: 120, // minutes
        requirements: JSON.stringify([
          "Pet care knowledge",
          "Patience with animals",
          "Basic pet supplies",
          "Emergency contacts",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Childcare Services
      {
        name: "Childcare",
        description: "Safe and nurturing childcare services",
        category: configs.serviceCategories.childcare,
        basePrice: 3000,
        duration: 240, // minutes
        requirements: JSON.stringify([
          "Childcare certification",
          "First aid training",
          "Educational materials",
          "Safety equipment",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Elderly Care Services
      {
        name: "Elderly Care",
        description: "Compassionate elderly care and companionship",
        category: configs.serviceCategories.elderlyCare,
        basePrice: 4000,
        duration: 240, // minutes
        requirements: JSON.stringify([
          "Caregiving experience",
          "Medical knowledge",
          "Patience and empathy",
          "Safety training",
        ]),
        status: configs.serviceStatus.active,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await queryInterface.bulkInsert("Services", services, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Services", null, {});
  },
};
