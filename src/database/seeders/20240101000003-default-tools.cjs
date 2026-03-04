"use strict";

const configs = require("../../config/constant");

module.exports = {
  async up(queryInterface, Sequelize) {
    const tools = [
      // Cleaning Tools
      {
        name: "Vacuum Cleaner",
        description: "Professional vacuum cleaner for deep cleaning",
        category: configs.toolCategories.cleaning,
        basePrice: 2000,
        requirements: JSON.stringify([
          "Power outlet",
          "Cleaning bags",
          "Basic maintenance knowledge",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Steam Cleaner",
        description: "High-temperature steam cleaner for sanitization",
        category: configs.toolCategories.cleaning,
        basePrice: 3000,
        requirements: JSON.stringify([
          "Power outlet",
          "Distilled water",
          "Cleaning attachments",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Floor Polisher",
        description: "Professional floor polishing machine",
        category: configs.toolCategories.cleaning,
        basePrice: 5000,
        requirements: JSON.stringify([
          "Power outlet",
          "Polishing pads",
          "Floor cleaning chemicals",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Gardening Tools
      {
        name: "Lawn Mower",
        description: "Gas-powered lawn mower for large areas",
        category: configs.toolCategories.gardening,
        basePrice: 4000,
        requirements: JSON.stringify([
          "Gasoline",
          "Safety equipment",
          "Basic maintenance",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Hedge Trimmer",
        description: "Electric hedge trimmer for precise cutting",
        category: configs.toolCategories.gardening,
        basePrice: 2500,
        requirements: JSON.stringify([
          "Power outlet",
          "Safety gloves",
          "Extension cord",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Garden Tiller",
        description: "Soil tiller for garden preparation",
        category: configs.toolCategories.gardening,
        basePrice: 3500,
        requirements: JSON.stringify([
          "Gasoline",
          "Safety equipment",
          "Soil preparation knowledge",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Construction Tools
      {
        name: "Drill Set",
        description: "Complete drill set with various bits",
        category: configs.toolCategories.construction,
        basePrice: 3000,
        requirements: JSON.stringify([
          "Power outlet",
          "Drill bits",
          "Safety glasses",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Circular Saw",
        description: "Professional circular saw for cutting",
        category: configs.toolCategories.construction,
        basePrice: 4000,
        requirements: JSON.stringify([
          "Power outlet",
          "Saw blades",
          "Safety equipment",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Ladder",
        description: "Aluminum extension ladder",
        category: configs.toolCategories.construction,
        basePrice: 2000,
        requirements: JSON.stringify([
          "Safety harness",
          "Stable surface",
          "Proper positioning",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Electrical Tools
      {
        name: "Multimeter",
        description: "Digital multimeter for electrical testing",
        category: configs.toolCategories.electrical,
        basePrice: 1500,
        requirements: JSON.stringify([
          "Batteries",
          "Electrical knowledge",
          "Safety precautions",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Wire Stripper",
        description: "Professional wire stripping tool",
        category: configs.toolCategories.electrical,
        basePrice: 800,
        requirements: JSON.stringify([
          "Electrical knowledge",
          "Safety gloves",
          "Proper technique",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Plumbing Tools
      {
        name: "Pipe Wrench",
        description: "Adjustable pipe wrench set",
        category: configs.toolCategories.plumbing,
        basePrice: 1200,
        requirements: JSON.stringify([
          "Plumbing knowledge",
          "Safety gloves",
          "Proper technique",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Plunger Set",
        description: "Professional plunger set for various drains",
        category: configs.toolCategories.plumbing,
        basePrice: 500,
        requirements: JSON.stringify([
          "Basic plumbing knowledge",
          "Proper technique",
          "Clean water",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Kitchen Tools
      {
        name: "Food Processor",
        description: "Professional food processor for cooking",
        category: configs.toolCategories.kitchen,
        basePrice: 2500,
        requirements: JSON.stringify([
          "Power outlet",
          "Cleaning supplies",
          "Food safety knowledge",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Stand Mixer",
        description: "Professional stand mixer for baking",
        category: configs.toolCategories.kitchen,
        basePrice: 3000,
        requirements: JSON.stringify([
          "Power outlet",
          "Mixing attachments",
          "Cleaning supplies",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Office Tools
      {
        name: "Printer",
        description: "Professional printer for office use",
        category: configs.toolCategories.office,
        basePrice: 2000,
        requirements: JSON.stringify([
          "Power outlet",
          "Paper",
          "Ink cartridges",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Scanner",
        description: "Document scanner for digitization",
        category: configs.toolCategories.office,
        basePrice: 1500,
        requirements: JSON.stringify([
          "Power outlet",
          "Computer connection",
          "Scanning software",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Fitness Tools
      {
        name: "Treadmill",
        description: "Professional treadmill for fitness",
        category: configs.toolCategories.fitness,
        basePrice: 8000,
        requirements: JSON.stringify([
          "Power outlet",
          "Space requirements",
          "Safety instructions",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Dumbbell Set",
        description: "Complete dumbbell set with rack",
        category: configs.toolCategories.fitness,
        basePrice: 3000,
        requirements: JSON.stringify([
          "Space requirements",
          "Safety knowledge",
          "Proper technique",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },

      // Beauty Tools
      {
        name: "Hair Dryer",
        description: "Professional hair dryer for styling",
        category: configs.toolCategories.beauty,
        basePrice: 1500,
        requirements: JSON.stringify([
          "Power outlet",
          "Styling products",
          "Safety knowledge",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Hair Straightener",
        description: "Professional hair straightener",
        category: configs.toolCategories.beauty,
        basePrice: 1200,
        requirements: JSON.stringify([
          "Power outlet",
          "Heat protection",
          "Safety knowledge",
        ]),
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    await queryInterface.bulkInsert("Tools", tools, {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Tools", null, {});
  },
};
