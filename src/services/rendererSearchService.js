const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");

class RendererSearchService {
  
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

  
  checkAvailability(availability, scheduledAt) {
    if (!availability || !scheduledAt) {
      return true; 
    }

    const requestDate = new Date(scheduledAt);
    const dayOfWeek = requestDate.getDay(); 
    const requestTime = requestDate.toTimeString().slice(0, 5); 

    const dayNames = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    const dayName = dayNames[dayOfWeek];

    const dayAvailability = availability[dayName];
    if (!dayAvailability || dayAvailability.length === 0) {
      return false; 
    }

    
    for (const slot of dayAvailability) {
      const [startHour, startMin] = slot.split(":").map(Number);
      const [reqHour, reqMin] = requestTime.split(":").map(Number);

      
      
      if (reqHour >= startHour) {
        return true;
      }
    }

    return false;
  }

  
  checkServiceArea(serviceArea, requestLat, requestLng, rendererLat, rendererLng) {
    if (!serviceArea) {
      return true; 
    }

    
    if (serviceArea.radius) {
      const distance = this.calculateDistance(
        rendererLat,
        rendererLng,
        requestLat,
        requestLng
      );
      if (distance > serviceArea.radius) {
        return false;
      }
    }

    
    
    if (serviceArea.cities && serviceArea.cities.length > 0) {
      
      
    }

    
    if (serviceArea.states && serviceArea.states.length > 0) {
      
    }

    return true;
  }

  
  calculateScore(distance, rating, price, maxDistance = 50) {
    
    const distanceScore = 1 - Math.min(distance / maxDistance, 1); 
    const ratingScore = (rating || 0) / 5; 
    const priceScore = 1 - Math.min(price / 100000, 1); 

    
    const weightedScore =
      distanceScore * 0.4 + ratingScore * 0.4 + priceScore * 0.2;

    return weightedScore;
  }

  
  async searchRenderers(searchParams) {
    try {
      const {
        serviceId,
        lat,
        lng,
        radiusKm = 5,
        scheduledAt,
        page = 1,
        limit = 20,
      } = searchParams;

      if (!serviceId || !lat || !lng) {
        throw new CustomError(400, "serviceId, lat, and lng are required");
      }

      
      const userServices = await db.UserService.findAll({
        where: {
          serviceId,
          isActive: true,
          approvalStatus: configs.approvalStatus.approved,
        },
        include: [
          {
            model: db.User,
            where: {
              role: configs.userRoles.renderer,
              status: configs.userStatus.active,
              isOnline: true, 
            },
            include: [
              {
                model: db.UserProfile,
                attributes: [
                  "lat",
                  "lng",
                  "averageRating",
                  "firstName",
                  "lastName",
                  "profilePhoto",
                  "hourlyRate",
                ],
              },
            ],
          },
          {
            model: db.Service,
            attributes: ["id", "name", "category", "basePrice"],
          },
        ],
      });

      
      const eligibleRenderers = [];

      for (const userService of userServices) {
        const renderer = userService.User;
        const profile = renderer.UserProfile;

        if (!profile || !profile.lat || !profile.lng) {
          continue; 
        }

        
        const distance = this.calculateDistance(
          lat,
          lng,
          profile.lat,
          profile.lng
        );

        if (distance > radiusKm) {
          continue; 
        }

        
        if (scheduledAt) {
          const isAvailable = this.checkAvailability(
            userService.availability,
            scheduledAt
          );
          if (!isAvailable) {
            continue; 
          }
        }

        
        const inServiceArea = this.checkServiceArea(
          userService.serviceArea,
          lat,
          lng,
          profile.lat,
          profile.lng
        );
        if (!inServiceArea) {
          continue; 
        }

        
        const priceEstimate =
          userService.customPrice ||
          userService.Service.basePrice ||
          profile.hourlyRate ||
          0;

        
        const score = this.calculateScore(
          distance,
          profile.averageRating || 0,
          priceEstimate
        );

        eligibleRenderers.push({
          rendererId: renderer.id,
          firstName: profile.firstName,
          lastName: profile.lastName,
          profilePhoto: profile.profilePhoto,
          distanceKm: parseFloat(distance.toFixed(2)),
          rating: parseFloat((profile.averageRating || 0).toFixed(2)),
          priceEstimate: parseFloat(priceEstimate),
          score: parseFloat(score.toFixed(4)),
          experience: userService.experience || 0,
          service: {
            id: userService.Service.id,
            name: userService.Service.name,
            category: userService.Service.category,
          },
        });
      }

      
      eligibleRenderers.sort((a, b) => b.score - a.score);

      
      const pageNumber = parseInt(page, 10);
      const limitNumber = parseInt(limit, 10);
      const offset = (pageNumber - 1) * limitNumber;
      const paginatedResults = eligibleRenderers.slice(
        offset,
        offset + limitNumber
      );

      return {
        data: paginatedResults,
        totalCount: eligibleRenderers.length,
        currentPage: pageNumber,
        totalPages: Math.ceil(eligibleRenderers.length / limitNumber),
        searchParams: {
          serviceId,
          lat,
          lng,
          radiusKm,
          scheduledAt,
        },
      };
    } catch (error) {
      console.error("Error in searchRenderers:", error);
      throw error;
    }
  }
}

module.exports = new RendererSearchService();
