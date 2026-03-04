module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("ProgramVideos", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      stageId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "ProgramStages", key: "id" },
        onDelete: "CASCADE",
      },
      title: { type: Sequelize.STRING, allowNull: false },
      category: { type: Sequelize.STRING },
      level: { type: Sequelize.STRING },
      difficulty: { type: Sequelize.STRING },
      equipment: { type: Sequelize.STRING },
      duration: { type: Sequelize.STRING },
      youtubeUrl: { type: Sequelize.STRING, allowNull: false },
      order: { type: Sequelize.INTEGER, defaultValue: 0 },
      isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE },
      deletedAt: { type: Sequelize.DATE },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("ProgramVideos");
  },
};
