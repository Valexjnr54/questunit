const requestService = require("../services/requestService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
const createRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const requestData = req.body;

    const request = await requestService.createRequest(userId, requestData);

    return res
      .status(201)
      .json(successMessage(request, "Request created successfully"));
  } catch (error) {
    console.error("Error in createRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to create request"));
  }
};
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await requestService.getRequestById(id, userId);

    return res
      .status(200)
      .json(successMessage(request, "Request retrieved successfully"));
  } catch (error) {
    console.error("Error in getRequestById:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve request"));
  }
};
const getUserRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page, limit, status, fromDate, toDate } = req.query;

    const requests = await requestService.getUserRequests(userId, {
      page,
      limit,
      status,
      fromDate,
      toDate,
    });

    return res
      .status(200)
      .json(successMessage(requests, "Requests retrieved successfully"));
  } catch (error) {
    console.error("Error in getUserRequests:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve requests"));
  }
};
const updateRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const request = await requestService.updateRequest(id, userId, updateData);

    return res
      .status(200)
      .json(successMessage(request, "Request updated successfully"));
  } catch (error) {
    console.error("Error in updateRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to update request"));
  }
};
const cancelRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { reason } = req.body;

    const request = await requestService.cancelRequest(id, userId, reason);

    return res
      .status(200)
      .json(successMessage(request, "Request cancelled successfully"));
  } catch (error) {
    console.error("Error in cancelRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to cancel request"));
  }
};
const getRendererRequestHistory = async (req, res) => {
  try {
    const rendererId = req.user.id;
    const { page, limit, status, fromDate, toDate } = req.query;

    const requests = await requestService.getRendererRequests(rendererId, {
      page,
      limit,
      status,
      fromDate,
      toDate,
    });

    return res
      .status(200)
      .json(successMessage(requests, "Renderer request history retrieved successfully"));
  } catch (error) {
    console.error("Error in getRendererRequestHistory:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve request history"));
  }
};
const getIncomingRequests = async (req, res) => {
  try {
    const rendererId = req.user.id;
    const { page, limit, status, radiusKm, serviceId, sort } = req.query;

    const requests = await requestService.getIncomingRequests(rendererId, {
      page,
      limit,
      status,
      radiusKm,
      serviceId,
      sort,
    });

    return res
      .status(200)
      .json(successMessage(requests, "Incoming requests retrieved successfully"));
  } catch (error) {
    console.error("Error in getIncomingRequests:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(null, error.message || "Failed to retrieve incoming requests")
      );
  }
};
const acceptRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rendererId = req.user.id;

    const request = await requestService.acceptRequest(id, rendererId);

    return res
      .status(200)
      .json(successMessage(request, "Request accepted successfully"));
  } catch (error) {
    console.error("Error in acceptRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to accept request"));
  }
};
const rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rendererId = req.user.id;

    const result = await requestService.rejectRequest(id, rendererId);

    return res
      .status(200)
      .json(successMessage(result, "Request rejected successfully"));
  } catch (error) {
    console.error("Error in rejectRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to reject request"));
  }
};
const startRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rendererId = req.user.id;

    const request = await requestService.startRequest(id, rendererId);

    return res
      .status(200)
      .json(successMessage(request, "Request started successfully"));
  } catch (error) {
    console.error("Error in startRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to start request"));
  }
};
const completeRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const rendererId = req.user.id;
    const completeData = req.body;

    const request = await requestService.completeRequest(id, rendererId, completeData);

    return res
      .status(200)
      .json(successMessage(request, "Request completed successfully"));
  } catch (error) {
    console.error("Error in completeRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to complete request"));
  }
};
const getRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; 

    const status = await requestService.getRequestStatus(id, userId);

    return res
      .status(200)
      .json(successMessage(status, "Request status retrieved successfully"));
  } catch (error) {
    console.error("Error in getRequestStatus:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve request status"));
  }
};
const dispatchNextCandidate = async (req, res) => {
  try {
    const { id } = req.params;

    
    
    const result = await requestService.dispatchNextCandidate(id);

    return res
      .status(200)
      .json(successMessage(result, "Next candidate dispatched successfully"));
  } catch (error) {
    console.error("Error in dispatchNextCandidate:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(null, error.message || "Failed to dispatch next candidate")
      );
  }
};
const payForRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await requestService.payForRequest(id, userId);

    return res
      .status(200)
      .json(successMessage(request, "Payment processed successfully"));
  } catch (error) {
    console.error("Error in payForRequest:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to process payment"));
  }
};

const getRendererStats = async (req, res) => {
  try {
    const rendererId = req.user.id;
    const { period } = req.query;
    const stats = await requestService.getRendererStats(rendererId, period || "today");
    return res
      .status(200)
      .json(successMessage(stats, "Renderer stats retrieved successfully"));
  } catch (error) {
    console.error("Error in getRendererStats:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve renderer stats"));
  }
};

module.exports = {
  createRequest,
  getRequestById,
  getUserRequests,
  updateRequest,
  cancelRequest,
  getRendererRequestHistory,
  getIncomingRequests,
  acceptRequest,
  rejectRequest,
  startRequest,
  completeRequest,
  getRequestStatus,
  dispatchNextCandidate,
  payForRequest,
  getRendererStats,
};
