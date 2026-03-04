const db = require("@/database");
const CustomError = require("@/helpers/CustomError");

// ── Programs ──────────────────────────────────────────────────────────────────

const getAllPrograms = async () => {
  return await db.Program.findAll({
    where: { isActive: true },
    order: [["order", "ASC"], ["createdAt", "ASC"]],
    include: [
      {
        model: db.ProgramStage,
        as: "stages",
        where: { isActive: true },
        required: false,
        order: [["order", "ASC"]],
        attributes: ["id", "title", "shortTitle", "order"],
      },
    ],
  });
};

const getProgramById = async (id) => {
  const program = await db.Program.findOne({
    where: { id, isActive: true },
    include: [
      {
        model: db.ProgramStage,
        as: "stages",
        where: { isActive: true },
        required: false,
        order: [["order", "ASC"]],
      },
    ],
  });
  if (!program) throw new CustomError(404, "Program not found");
  return program;
};

const createProgram = async (data) => {
  return await db.Program.create(data);
};

const updateProgram = async (id, data) => {
  const program = await db.Program.findByPk(id);
  if (!program) throw new CustomError(404, "Program not found");
  return await program.update(data);
};

const deleteProgram = async (id) => {
  const program = await db.Program.findByPk(id);
  if (!program) throw new CustomError(404, "Program not found");
  await program.destroy();
};

// ── Stages ────────────────────────────────────────────────────────────────────

const getStagesByProgram = async (programId) => {
  return await db.ProgramStage.findAll({
    where: { programId, isActive: true },
    order: [["order", "ASC"], ["createdAt", "ASC"]],
  });
};

const getStageById = async (id) => {
  const stage = await db.ProgramStage.findOne({
    where: { id },
    include: [{ model: db.ProgramVideo, as: "videos", where: { isActive: true }, required: false, order: [["order", "ASC"]] }],
  });
  if (!stage) throw new CustomError(404, "Stage not found");
  return stage;
};

const createStage = async (data) => {
  const program = await db.Program.findByPk(data.programId);
  if (!program) throw new CustomError(404, "Program not found");
  return await db.ProgramStage.create(data);
};

const updateStage = async (id, data) => {
  const stage = await db.ProgramStage.findByPk(id);
  if (!stage) throw new CustomError(404, "Stage not found");
  return await stage.update(data);
};

const deleteStage = async (id) => {
  const stage = await db.ProgramStage.findByPk(id);
  if (!stage) throw new CustomError(404, "Stage not found");
  await stage.destroy();
};

// ── Videos ────────────────────────────────────────────────────────────────────

const getVideosByStage = async (stageId) => {
  return await db.ProgramVideo.findAll({
    where: { stageId, isActive: true },
    order: [["order", "ASC"], ["createdAt", "ASC"]],
  });
};

const getVideoById = async (id) => {
  const video = await db.ProgramVideo.findByPk(id);
  if (!video) throw new CustomError(404, "Video not found");
  return video;
};

const createVideo = async (data) => {
  const stage = await db.ProgramStage.findByPk(data.stageId);
  if (!stage) throw new CustomError(404, "Stage not found");
  return await db.ProgramVideo.create(data);
};

const updateVideo = async (id, data) => {
  const video = await db.ProgramVideo.findByPk(id);
  if (!video) throw new CustomError(404, "Video not found");
  return await video.update(data);
};

const deleteVideo = async (id) => {
  const video = await db.ProgramVideo.findByPk(id);
  if (!video) throw new CustomError(404, "Video not found");
  await video.destroy();
};

module.exports = {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram,
  getStagesByProgram,
  getStageById,
  createStage,
  updateStage,
  deleteStage,
  getVideosByStage,
  getVideoById,
  createVideo,
  updateVideo,
  deleteVideo,
};
