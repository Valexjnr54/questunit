const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");
const paginate = require("@/utils/paginationHelper");
const rendererSearchService = require("./rendererSearchService");
const chatService = require("./chatService");
const walletService = require("./walletService");
const notificationService = require("./notificationService");

class RequestService {
  
  async createRequest(userId, requestData) {
    try {
      
      const service = await db.Service.findByPk(requestData.serviceId);
      if (!service) {
        throw new CustomError(404, "Service not found");
      }

      
      if (requestData.serviceTypeId) {
        const serviceType = await db.ServiceType.findByPk(
          requestData.serviceTypeId
        );
        if (!serviceType || serviceType.serviceId !== requestData.serviceId) {
          throw new CustomError(404, "Service type not found or invalid");
        }
      }

      
      let estimatedPrice = requestData.estimatedPrice;
      if (!estimatedPrice) {
        if (requestData.serviceTypeId) {
          const serviceType = await db.ServiceType.findByPk(
            requestData.serviceTypeId
          );
          estimatedPrice = serviceType?.basePrice || service.basePrice;
        } else {
          estimatedPrice = service.basePrice;
        }
      }

      
      const eligibleRenderers = await rendererSearchService.searchRenderers({
        serviceId: requestData.serviceId,
        lat: requestData.lat,
        lng: requestData.lng,
        radiusKm: 10, 
        scheduledAt: requestData.scheduledAt,
        page: 1,
        limit: 50, 
      });

      
      const candidateIds = eligibleRenderers.data.map((r) => r.rendererId);

      
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + configs.requestTimeout.acceptance);

      
      const request = await db.Request.create({
        userId,
        serviceId: requestData.serviceId,
        serviceTypeId: requestData.serviceTypeId || null,
        status: configs.requestStatus.searching,
        address: requestData.addressText,
        addressText: requestData.addressText,
        locationLat: requestData.lat,
        locationLng: requestData.lng,
        scheduledAt: requestData.scheduledAt,
        config: requestData.config || null,
        estimatedPrice,
        amount: estimatedPrice, 
        finalPrice: null,
        currency: requestData.currency || "NGN",
        specialInstructions: requestData.specialInstructions || null,
        emergencyContact: requestData.emergencyContact || null,
        estimatedDuration: service.estimatedDuration || null,
        candidates: candidateIds, 
        expiresAt, 
      });

      
      await db.RequestEvent.create({
        requestId: request.id,
        type: configs.requestEventTypes.requestCreated,
        payload: {
          serviceId: requestData.serviceId,
          scheduledAt: requestData.scheduledAt,
          candidateCount: candidateIds.length,
        },
        createdBy: userId,
      });

      
      if (candidateIds.length > 0) {
        // Fetch candidate users (with fcmToken) and send push notifications
        const candidateUsers = await db.User.findAll({
          where: { id: candidateIds },
          attributes: ["id", "fcmToken"],
        });
        notificationService.notifyRenderers(candidateUsers, {
          id: request.id,
          amount: request.amount,
          Service: service,
        }).catch(() => {}); // Non-blocking — don't fail request creation if notification fails
      }

      
      return await this.getRequestById(request.id, userId);
    } catch (error) {
      console.error("Error in createRequest:", error);
      throw error;
    }
  }

  
  async getRequestById(requestId, userId = null) {
    try {
      const request = await db.Request.findByPk(requestId, {
        include: [
          {
            model: db.User,
            as: "requester",
            attributes: ["id", "phone", "email"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto"],
              },
            ],
          },
          {
            model: db.User,
            as: "renderer",
            attributes: ["id", "phone", "email"],
            include: [
              {
                model: db.UserProfile,
                attributes: [
                  "firstName",
                  "lastName",
                  "profilePhoto",
                  "averageRating",
                ],
              },
            ],
          },
          {
            model: db.Service,
            attributes: ["id", "name", "description", "category", "iconUrl"],
          },
          {
            model: db.ServiceType,
            as: "serviceType",
            attributes: ["id", "name", "description", "iconUrl"],
          },
        ],
      });

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (userId && request.userId !== userId) {
        
        if (request.rendererId !== userId) {
          throw new CustomError(403, "Access denied");
        }
      }

      return request;
    } catch (error) {
      console.error("Error in getRequestById:", error);
      throw error;
    }
  }

  async getRendererRequests(rendererId, options = {}) {
    try {
      const { page = 1, limit = 10, status, fromDate, toDate } = options;

      const where = { rendererId };

      if (status) {
        where.status = status;
      }

      if (fromDate || toDate) {
        where.createdAt = {};
        if (fromDate) {
          where.createdAt[db.Sequelize.Op.gte] = new Date(fromDate);
        }
        if (toDate) {
          where.createdAt[db.Sequelize.Op.lte] = new Date(toDate);
        }
      }

      return await paginate(db.Request, {
        page,
        limit,
        where,
        include: [
          {
            model: db.Service,
            attributes: ["id", "name", "category", "iconUrl"],
          },
          {
            model: db.User,
            as: "requester",
            attributes: ["id"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto", "averageRating"],
              },
            ],
          },
        ],
        order: [["createdAt", "DESC"]],
      });
    } catch (error) {
      console.error("Error in getRendererRequests:", error);
      throw error;
    }
  }


  async getUserRequests(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        status,
        fromDate,
        toDate,
      } = options;

      const where = { userId };

      if (status) {
        where.status = status;
      }

      if (fromDate || toDate) {
        where.createdAt = {};
        if (fromDate) {
          where.createdAt[db.Sequelize.Op.gte] = new Date(fromDate);
        }
        if (toDate) {
          where.createdAt[db.Sequelize.Op.lte] = new Date(toDate);
        }
      }

      const paginationOptions = {
        page,
        limit,
        where,
        include: [
          {
            model: db.Service,
            attributes: ["id", "name", "category", "iconUrl"],
          },
          {
            model: db.User,
            as: "renderer",
            attributes: ["id"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto"],
              },
            ],
          },
        ],
        order: [["createdAt", "DESC"]],
      };

      return await paginate(db.Request, paginationOptions);
    } catch (error) {
      console.error("Error in getUserRequests:", error);
      throw error;
    }
  }

  
  async updateRequest(requestId, userId, updateData) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (request.userId !== userId) {
        throw new CustomError(403, "Access denied");
      }

      
      if (
        request.status !== configs.requestStatus.draft &&
        request.status !== configs.requestStatus.searching
      ) {
        throw new CustomError(
          400,
          "Request can only be updated when status is draft or searching"
        );
      }

      
      const allowedFields = [
        "scheduledAt",
        "addressText",
        "locationLat",
        "locationLng",
        "config",
        "estimatedPrice",
        "specialInstructions",
        "emergencyContact",
      ];

      const updateFields = {};
      allowedFields.forEach((field) => {
        if (updateData[field] !== undefined) {
          updateFields[field] = updateData[field];
        }
      });

      
      if (updateFields.addressText) {
        updateFields.address = updateFields.addressText;
      }

      
      if (updateFields.estimatedPrice) {
        updateFields.amount = updateFields.estimatedPrice;
      }

      await request.update(updateFields);

      
      await db.RequestEvent.create({
        requestId: request.id,
        type: configs.requestEventTypes.requestUpdated,
        payload: updateFields,
        createdBy: userId,
      });

      return await this.getRequestById(request.id, userId);
    } catch (error) {
      console.error("Error in updateRequest:", error);
      throw error;
    }
  }

  
  async cancelRequest(requestId, userId, reason) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (request.userId !== userId) {
        throw new CustomError(403, "Access denied");
      }

      
      if (request.status === configs.requestStatus.completed) {
        throw new CustomError(400, "Cannot cancel a completed request");
      }

      
      await request.update({
        status: configs.requestStatus.cancelled,
        cancellationReason: reason,
        cancelledBy: configs.cancellationReasons.requester,
      });

      
      await db.RequestEvent.create({
        requestId: request.id,
        type: configs.requestEventTypes.requestCancelled,
        payload: { reason, cancelledBy: "requester" },
        createdBy: userId,
      });

      return await this.getRequestById(request.id, userId);
    } catch (error) {
      console.error("Error in cancelRequest:", error);
      throw error;
    }
  }

  
  calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; 
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; 
  }

  toRad(degrees) {
    return (degrees * Math.PI) / 180;
  }

  
  async getIncomingRequests(rendererId, options = {}) {
    try {
      const { page = 1, limit = 10, status, radiusKm = 10, serviceId, sort = "distance" } = options;

      
      const renderer = await db.User.findByPk(rendererId, {
        include: [
          {
            model: db.UserProfile,
            attributes: ["lat", "lng", "isAvailable"],
          },
        ],
      });

      if (!renderer) {
        throw new CustomError(404, "Renderer not found");
      }

      
      if (renderer.status !== configs.userStatus.active || !renderer.isOnline) {
        return {
          data: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
          inactive: renderer.status !== configs.userStatus.active,
          offline: !renderer.isOnline,
        };
      }


      const rendererLat = renderer.UserProfile?.lat;
      const rendererLng = renderer.UserProfile?.lng;

      if (!rendererLat || !rendererLng) {
        return {
          data: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
        };
      }

      
      const userServices = await db.UserService.findAll({
        where: {
          userId: rendererId,
          isActive: true,
        },
        attributes: ["serviceId"],
      });

      const serviceIds = userServices.map((us) => us.serviceId);

      if (serviceIds.length === 0) {
        return {
          data: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
        };
      }

      
      const where = {
        status: status || configs.requestStatus.searching,
        serviceId: serviceId ? [serviceId] : serviceIds,
        rendererId: null, 
      };

      
      const requests = await db.Request.findAll({
        where,
        include: [
          {
            model: db.User,
            as: "requester",
            attributes: ["id"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto", "averageRating"],
              },
            ],
          },
          {
            model: db.Service,
            attributes: ["id", "name", "category", "iconUrl"],
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      
      const eligibleRequests = requests
        .map((request) => {
          const distance = this.calculateDistance(
            rendererLat,
            rendererLng,
            request.locationLat,
            request.locationLng
          );
          return {
            ...request.toJSON(),
            distanceKm: parseFloat(distance.toFixed(2)),
          };
        })
        .filter((request) => request.distanceKm <= radiusKm);

      
      if (sort === "distance") {
        eligibleRequests.sort((a, b) => a.distanceKm - b.distanceKm);
      } else {
        eligibleRequests.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
      }

      
      const pageNumber = parseInt(page, 10);
      const limitNumber = parseInt(limit, 10);
      const offset = (pageNumber - 1) * limitNumber;
      const paginatedRequests = eligibleRequests.slice(
        offset,
        offset + limitNumber
      );

      return {
        data: paginatedRequests,
        totalCount: eligibleRequests.length,
        currentPage: pageNumber,
        totalPages: Math.ceil(eligibleRequests.length / limitNumber),
      };
    } catch (error) {
      console.error("Error in getIncomingRequests:", error);
      throw error;
    }
  }

  
  async acceptRequest(requestId, rendererId) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      const renderer = await db.User.findByPk(rendererId, {
        include: [{ model: db.UserProfile }],
      });

      if (!renderer || renderer.role !== configs.userRoles.renderer) {
        throw new CustomError(403, "Only renderers can accept requests");
      }

      if (renderer.status !== configs.userStatus.active) {
        throw new CustomError(403, "Renderer account is not active");
      }

      
      const userService = await db.UserService.findOne({
        where: {
          userId: rendererId,
          serviceId: request.serviceId,
          isActive: true,
        },
      });

      if (!userService) {
        throw new CustomError(403, "You do not offer this service");
      }

      
      if (
        request.status !== configs.requestStatus.searching &&
        request.status !== configs.requestStatus.matched
      ) {
        throw new CustomError(
          400,
          "Request cannot be accepted in current status"
        );
      }

      
      if (request.status === configs.requestStatus.matched) {
        if (request.currentCandidate !== rendererId) {
          throw new CustomError(
            403,
            "This request was matched to another renderer"
          );
        }
      }

      
      if (request.rendererId && request.rendererId !== rendererId) {
        throw new CustomError(409, "Request already assigned to another renderer");
      }

      
      const transaction = await db.sequelize.transaction();

      try {
        
        const lockedRequest = await db.Request.findByPk(requestId, {
          lock: transaction.LOCK.UPDATE,
          transaction,
        });

        
        if (
          lockedRequest.status !== configs.requestStatus.searching &&
          lockedRequest.status !== configs.requestStatus.matched
        ) {
          throw new CustomError(
            400,
            "Request status changed, cannot accept"
          );
        }

        
        if (lockedRequest.status === configs.requestStatus.matched) {
          if (lockedRequest.currentCandidate !== rendererId) {
            throw new CustomError(
              403,
              "This request was matched to another renderer"
            );
          }
        }

        if (lockedRequest.rendererId && lockedRequest.rendererId !== rendererId) {
          throw new CustomError(409, "Request already assigned to another renderer");
        }

        
        await lockedRequest.update(
          {
            rendererId,
            status: configs.requestStatus.accepted,
            acceptedAt: new Date(),
          },
          { transaction }
        );

        
        await db.RequestEvent.create(
          {
            requestId: request.id,
            type: configs.requestEventTypes.requestAccepted,
            payload: { rendererId },
            createdBy: rendererId,
          },
          { transaction }
        );

        await transaction.commit();

        
        try {
          await chatService.createOrGetChat(request.id);
        } catch (chatError) {
          
          console.error("Error creating chat on accept:", chatError);
        }

        return await this.getRequestById(request.id, rendererId);
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    } catch (error) {
      console.error("Error in acceptRequest:", error);
      throw error;
    }
  }

  
  async rejectRequest(requestId, rendererId) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      const renderer = await db.User.findByPk(rendererId);

      if (!renderer || renderer.role !== configs.userRoles.renderer) {
        throw new CustomError(403, "Only renderers can reject requests");
      }

      
      if (
        request.status === configs.requestStatus.matched &&
        request.currentCandidate === rendererId
      ) {
        
        const candidates = request.candidates || [];
        const updatedCandidates = candidates.filter((id) => id !== rendererId);

        
        await request.update({
          currentCandidate: null,
          candidateOfferedAt: null,
          candidates: updatedCandidates,
          status: configs.requestStatus.searching, 
        });

        
        await db.RequestEvent.create({
          requestId: request.id,
          type: configs.requestEventTypes.requestRejected,
          payload: { rendererId, reason: "Renderer rejected" },
          createdBy: rendererId,
        });

        
        if (updatedCandidates.length > 0) {
          
          return {
            message: "Request rejected successfully",
            nextCandidateAvailable: true,
            remainingCandidates: updatedCandidates.length,
          };
        } else {
          return {
            message: "Request rejected successfully",
            nextCandidateAvailable: false,
            remainingCandidates: 0,
          };
        }
      } else {
        
        await db.RequestEvent.create({
          requestId: request.id,
          type: configs.requestEventTypes.requestRejected,
          payload: { rendererId },
          createdBy: rendererId,
        });

        return { message: "Request rejected successfully" };
      }
    } catch (error) {
      console.error("Error in rejectRequest:", error);
      throw error;
    }
  }

  
  async startRequest(requestId, rendererId) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (request.rendererId !== rendererId) {
        throw new CustomError(403, "Only assigned renderer can start request");
      }

      
      if (request.status !== configs.requestStatus.accepted) {
        throw new CustomError(
          400,
          "Request must be accepted before starting"
        );
      }

      
      await request.update({
        status: configs.requestStatus.inProgress,
        startedAt: new Date(),
      });

      
      await db.RequestEvent.create({
        requestId: request.id,
        type: configs.requestEventTypes.requestStarted,
        payload: {},
        createdBy: rendererId,
      });

      return await this.getRequestById(request.id, rendererId);
    } catch (error) {
      console.error("Error in startRequest:", error);
      throw error;
    }
  }

  
  async completeRequest(requestId, rendererId, completeData = {}) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (request.rendererId !== rendererId) {
        throw new CustomError(403, "Only assigned renderer can complete request");
      }

      
      if (request.status !== configs.requestStatus.inProgress) {
        throw new CustomError(
          400,
          "Request must be in progress before completing"
        );
      }

      
      const updateData = {
        status: configs.requestStatus.completed,
        completedAt: new Date(),
      };

      
      if (completeData.finalPrice) {
        updateData.finalPrice = completeData.finalPrice;
        updateData.amount = completeData.finalPrice;
      }

      
      if (completeData.notes) {
        updateData.notes = completeData.notes;
      }

      await request.update(updateData);

      
      await db.RequestEvent.create({
        requestId: request.id,
        type: configs.requestEventTypes.requestCompleted,
        payload: {
          finalPrice: completeData.finalPrice,
          notes: completeData.notes,
        },
        createdBy: rendererId,
      });

      
      if (request.paymentStatus === configs.paymentStatus.completed && request.rendererId) {
        try {
          const service = await db.Service.findByPk(request.serviceId, { attributes: ["name"] });
          const serviceName = service?.name || "Service";

          const rendererWallet = await walletService.getUserWallet(request.rendererId);


          const finalAmount = parseFloat(completeData.finalPrice || request.finalPrice || request.amount);
          const commissionRate = configs.commissionRates.platform / 100;
          const platformFee = finalAmount * commissionRate;
          const payoutAmount = finalAmount - platformFee;


          await walletService.creditWallet(
            rendererWallet.id,
            payoutAmount,
            configs.transactionSources.requestPayment,
            `${serviceName} - Payout for request #${request.id}`,
            {
              requestId: request.id,
              serviceName,
              finalAmount,
              platformFee,
              payoutAmount,
            }
          );

          
          await request.update({
            paymentStatus: configs.paymentStatus.completed,
          });
        } catch (payoutError) {
          
          console.error("Error processing payout:", payoutError);
        }
      }

      return await this.getRequestById(request.id, rendererId);
    } catch (error) {
      console.error("Error in completeRequest:", error);
      throw error;
    }
  }

  
  async dispatchNextCandidate(requestId) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (request.status !== configs.requestStatus.searching) {
        throw new CustomError(
          400,
          "Request is not in searching status"
        );
      }

      
      const candidates = request.candidates || [];
      if (candidates.length === 0) {
        
        await request.update({
          status: configs.requestStatus.expired,
        });

        await db.RequestEvent.create({
          requestId: request.id,
          type: "REQUEST_EXPIRED",
          payload: { reason: "No eligible renderers found" },
          createdBy: null,
        });

        return { status: "expired", message: "No candidates available" };
      }

      
      const nextCandidateId = candidates[0];
      const remainingCandidates = candidates.slice(1);

      
      await request.update({
        currentCandidate: nextCandidateId,
        candidateOfferedAt: new Date(),
        candidates: remainingCandidates, 
        status: configs.requestStatus.matched,
        matchedAt: new Date(),
      });

      
      await db.RequestEvent.create({
        requestId: request.id,
        type: configs.requestEventTypes.requestMatched,
        payload: { rendererId: nextCandidateId },
        createdBy: null,
      });

      
      try {
        await chatService.createOrGetChat(request.id);
      } catch (chatError) {
        
        console.error("Error creating chat on match:", chatError);
      }

      
      

      return {
        status: "matched",
        rendererId: nextCandidateId,
        remainingCandidates: remainingCandidates.length,
      };
    } catch (error) {
      console.error("Error in dispatchNextCandidate:", error);
      throw error;
    }
  }

  
  async payForRequest(requestId, userId) {
    try {
      const request = await db.Request.findByPk(requestId);

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (request.userId !== userId) {
        throw new CustomError(403, "Only requester can pay for this request");
      }

      
      if (request.status !== configs.requestStatus.accepted) {
        throw new CustomError(
          400,
          "Request must be accepted before payment"
        );
      }

      
      if (request.paymentStatus === configs.paymentStatus.completed) {
        throw new CustomError(400, "Request already paid");
      }

      
      const requesterWallet = await walletService.getUserWallet(userId);

      
      const amountToPay = parseFloat(request.finalPrice || request.estimatedPrice || request.amount);

      if (amountToPay <= 0) {
        throw new CustomError(400, "Invalid payment amount");
      }

      
      const dbTransaction = await db.sequelize.transaction();

      try {
        
        await walletService.debitWallet(
          requesterWallet.id,
          amountToPay,
          configs.transactionSources.requestPayment,
          `Payment for request #${request.id}`,
          {
            requestId: request.id,
            rendererId: request.rendererId,
          }
        );

        
        await request.update(
          {
            paymentStatus: configs.paymentStatus.completed,
          },
          { transaction: dbTransaction }
        );

        
        await db.RequestEvent.create(
          {
            requestId: request.id,
            type: configs.requestEventTypes.requestUpdated,
            payload: {
              event: "PAYMENT_COMPLETED",
              amount: amountToPay,
              paymentMethod: "wallet",
            },
            createdBy: userId,
          },
          { transaction: dbTransaction }
        );

        await dbTransaction.commit();

        return await this.getRequestById(request.id, userId);
      } catch (error) {
        await dbTransaction.rollback();
        throw error;
      }
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error in payForRequest:", error);
      throw new CustomError(500, "Failed to process payment");
    }
  }

  
  async getRequestStatus(requestId, userId = null) {
    try {
      const request = await db.Request.findByPk(requestId, {
        attributes: [
          "id",
          "userId",
          "status",
          "rendererId",
          "currentCandidate",
          "candidateOfferedAt",
          "expiresAt",
          "matchedAt",
          "acceptedAt",
          "startedAt",
          "completedAt",
          "createdAt",
          "estimatedPrice",
          "amount",
          "addressText",
          "locationLat",
          "locationLng",
          "currency",
        ],
        include: [
          {
            model: db.User,
            as: "renderer",
            attributes: ["id"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto"],
              },
            ],
          },
        ],
      });

      if (!request) {
        throw new CustomError(404, "Request not found");
      }

      
      if (userId && request.userId !== userId) {
        throw new CustomError(403, "Access denied");
      }

      
      if (
        request.status === configs.requestStatus.searching &&
        request.expiresAt &&
        new Date() > new Date(request.expiresAt)
      ) {
        
        await request.update({
          status: configs.requestStatus.expired,
        });

        await db.RequestEvent.create({
          requestId: request.id,
          type: "REQUEST_EXPIRED",
          payload: { reason: "Timeout - no renderer accepted" },
          createdBy: null,
        });

        request.status = configs.requestStatus.expired;
      }

      return {
        id: request.id,
        status: request.status,
        renderer: request.renderer
          ? {
              id: request.renderer.id,
              firstName: request.renderer.UserProfile?.firstName,
              lastName: request.renderer.UserProfile?.lastName,
              profilePhoto: request.renderer.UserProfile?.profilePhoto,
            }
          : null,
        currentCandidate: request.currentCandidate,
        candidateOfferedAt: request.candidateOfferedAt,
        expiresAt: request.expiresAt,
        matchedAt: request.matchedAt,
        acceptedAt: request.acceptedAt,
        startedAt: request.startedAt,
        completedAt: request.completedAt,
        createdAt: request.createdAt,
        estimatedPrice: request.estimatedPrice,
        amount: request.amount,
        addressText: request.addressText,
        locationLat: request.locationLat,
        locationLng: request.locationLng,
      };
    } catch (error) {
      console.error("Error in getRequestStatus:", error);
      throw error;
    }
  }

  getPeriodRange(period) {
    const now = new Date();
    let start, end, prevStart, prevEnd;
    end = new Date(now);

    switch (period) {
      case "yesterday": {
        end = new Date(now); end.setHours(0, 0, 0, 0); end.setMilliseconds(-1);
        start = new Date(end); start.setHours(0, 0, 0, 0);
        prevEnd = new Date(start); prevEnd.setMilliseconds(-1);
        prevStart = new Date(prevEnd); prevStart.setHours(0, 0, 0, 0);
        break;
      }
      case "this_week": {
        const dow = now.getDay();
        start = new Date(now);
        start.setDate(now.getDate() - (dow === 0 ? 6 : dow - 1));
        start.setHours(0, 0, 0, 0);
        prevEnd = new Date(start); prevEnd.setMilliseconds(-1);
        prevStart = new Date(prevEnd); prevStart.setDate(prevStart.getDate() - 6);
        prevStart.setHours(0, 0, 0, 0);
        break;
      }
      case "this_month": {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        prevEnd = new Date(start); prevEnd.setMilliseconds(-1);
        prevStart = new Date(prevEnd.getFullYear(), prevEnd.getMonth(), 1);
        break;
      }
      case "last_3_months": {
        start = new Date(now); start.setMonth(now.getMonth() - 3); start.setHours(0, 0, 0, 0);
        prevEnd = new Date(start); prevEnd.setMilliseconds(-1);
        prevStart = new Date(prevEnd); prevStart.setMonth(prevEnd.getMonth() - 3); prevStart.setHours(0, 0, 0, 0);
        break;
      }
      case "last_6_months": {
        start = new Date(now); start.setMonth(now.getMonth() - 6); start.setHours(0, 0, 0, 0);
        prevEnd = new Date(start); prevEnd.setMilliseconds(-1);
        prevStart = new Date(prevEnd); prevStart.setMonth(prevEnd.getMonth() - 6); prevStart.setHours(0, 0, 0, 0);
        break;
      }
      case "this_year": {
        start = new Date(now.getFullYear(), 0, 1);
        prevEnd = new Date(start); prevEnd.setMilliseconds(-1);
        prevStart = new Date(prevEnd.getFullYear(), 0, 1);
        break;
      }
      default: { // "today"
        start = new Date(now); start.setHours(0, 0, 0, 0);
        prevEnd = new Date(start); prevEnd.setMilliseconds(-1);
        prevStart = new Date(prevEnd); prevStart.setHours(0, 0, 0, 0);
      }
    }

    return { start, end, prevStart, prevEnd };
  }

  async getRendererStats(rendererId, period = "today") {
    try {
      const { start, end, prevStart, prevEnd } = this.getPeriodRange(period);

      const [accepted, rejected, earningsRow, prevAccepted, prevRejected, prevEarningsRow] =
        await Promise.all([
          db.Request.count({
            where: {
              rendererId,
              acceptedAt: { [db.Sequelize.Op.between]: [start, end] },
            },
          }),
          db.RequestEvent.count({
            where: {
              type: configs.requestEventTypes.requestRejected,
              createdBy: rendererId,
              createdAt: { [db.Sequelize.Op.between]: [start, end] },
            },
          }),
          db.Request.findOne({
            attributes: [
              [db.Sequelize.fn("SUM", db.Sequelize.col("amount")), "total"],
            ],
            where: {
              rendererId,
              status: configs.requestStatus.completed,
              completedAt: { [db.Sequelize.Op.between]: [start, end] },
            },
            raw: true,
          }),
          db.Request.count({
            where: {
              rendererId,
              acceptedAt: { [db.Sequelize.Op.between]: [prevStart, prevEnd] },
            },
          }),
          db.RequestEvent.count({
            where: {
              type: configs.requestEventTypes.requestRejected,
              createdBy: rendererId,
              createdAt: { [db.Sequelize.Op.between]: [prevStart, prevEnd] },
            },
          }),
          db.Request.findOne({
            attributes: [
              [db.Sequelize.fn("SUM", db.Sequelize.col("amount")), "total"],
            ],
            where: {
              rendererId,
              status: configs.requestStatus.completed,
              completedAt: { [db.Sequelize.Op.between]: [prevStart, prevEnd] },
            },
            raw: true,
          }),
        ]);

      const earnings = parseFloat(earningsRow?.total || 0);
      const prevEarnings = parseFloat(prevEarningsRow?.total || 0);

      const calcTrend = (curr, prev) => {
        if (prev === 0) return curr > 0 ? 100 : 0;
        return Math.round(((curr - prev) / prev) * 100);
      };

      return {
        accepted,
        rejected,
        earnings,
        trend: {
          accepted: calcTrend(accepted, prevAccepted),
          rejected: calcTrend(rejected, prevRejected),
          earnings: calcTrend(earnings, prevEarnings),
        },
      };
    } catch (error) {
      console.error("Error in getRendererStats:", error);
      throw error;
    }
  }

  async checkExpiredRequests() {
    try {
      const now = new Date();

      const expiredRequests = await db.Request.findAll({
        where: {
          status: configs.requestStatus.searching,
          expiresAt: {
            [db.Sequelize.Op.lt]: now,
          },
        },
      });

      for (const request of expiredRequests) {
        await request.update({
          status: configs.requestStatus.expired,
        });

        await db.RequestEvent.create({
          requestId: request.id,
          type: "REQUEST_EXPIRED",
          payload: { reason: "Timeout - no renderer accepted" },
          createdBy: null,
        });
      }

      return { expiredCount: expiredRequests.length };
    } catch (error) {
      console.error("Error in checkExpiredRequests:", error);
      throw error;
    }
  }
}

module.exports = new RequestService();
