const programService = require("@/services/programService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");

const getAllPrograms = async (req, res) => {
  try {
    const programs = await programService.getAllPrograms();
    res.json(successMessage(programs, "Programs fetched successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const getProgramById = async (req, res) => {
  try {
    const program = await programService.getProgramById(req.params.id);
    res.json(successMessage(program, "Program fetched successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const createProgram = async (req, res) => {
  try {
    const program = await programService.createProgram(req.body);
    res.status(201).json(successMessage(program, "Program created successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const updateProgram = async (req, res) => {
  try {
    const program = await programService.updateProgram(req.params.id, req.body);
    res.json(successMessage(program, "Program updated successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const deleteProgram = async (req, res) => {
  try {
    await programService.deleteProgram(req.params.id);
    res.json(successMessage(null, "Program deleted successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const getStagesByProgram = async (req, res) => {
  try {
    const stages = await programService.getStagesByProgram(req.params.programId);
    res.json(successMessage(stages, "Stages fetched successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const getStageById = async (req, res) => {
  try {
    const stage = await programService.getStageById(req.params.id);
    res.json(successMessage(stage, "Stage fetched successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const createStage = async (req, res) => {
  try {
    const stage = await programService.createStage(req.body);
    res.status(201).json(successMessage(stage, "Stage created successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const updateStage = async (req, res) => {
  try {
    const stage = await programService.updateStage(req.params.id, req.body);
    res.json(successMessage(stage, "Stage updated successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const deleteStage = async (req, res) => {
  try {
    await programService.deleteStage(req.params.id);
    res.json(successMessage(null, "Stage deleted successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const getVideosByStage = async (req, res) => {
  try {
    const videos = await programService.getVideosByStage(req.params.stageId);
    res.json(successMessage(videos, "Videos fetched successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const getVideoById = async (req, res) => {
  try {
    const video = await programService.getVideoById(req.params.id);
    res.json(successMessage(video, "Video fetched successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const createVideo = async (req, res) => {
  try {
    const video = await programService.createVideo(req.body);
    res.status(201).json(successMessage(video, "Video created successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const updateVideo = async (req, res) => {
  try {
    const video = await programService.updateVideo(req.params.id, req.body);
    res.json(successMessage(video, "Video updated successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

const deleteVideo = async (req, res) => {
  try {
    await programService.deleteVideo(req.params.id);
    res.json(successMessage(null, "Video deleted successfully"));
  } catch (error) {
    res.status(error.statusCode || 500).json(errorMessage(null, error.message));
  }
};

module.exports = {
  getAllPrograms, getProgramById, createProgram, updateProgram, deleteProgram,
  getStagesByProgram, getStageById, createStage, updateStage, deleteStage,
  getVideosByStage, getVideoById, createVideo, updateVideo, deleteVideo,
};
