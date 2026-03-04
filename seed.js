/** Seed services and service types */
require("module-alias/register");
const db = require("./src/database");

const services = [
  {
    name: "Plumbing",
    description: "Professional plumbing services including pipe repair, installation, and maintenance.",
    category: "Home Services",
    basePrice: 5000,
    currency: "NGN",
    estimatedDuration: 60,
    isActive: true,
  },
  {
    name: "Electrical",
    description: "Electrical installation, repair, and maintenance services.",
    category: "Home Services",
    basePrice: 6000,
    currency: "NGN",
    estimatedDuration: 90,
    isActive: true,
  },
  {
    name: "House Cleaning",
    description: "Professional home cleaning and tidying services.",
    category: "Cleaning",
    basePrice: 4000,
    currency: "NGN",
    estimatedDuration: 120,
    isActive: true,
  },
  {
    name: "Laundry",
    description: "Laundry washing, drying, and ironing services.",
    category: "Cleaning",
    basePrice: 3000,
    currency: "NGN",
    estimatedDuration: 180,
    isActive: true,
  },
  {
    name: "Car Washing",
    description: "Professional car washing and detailing services.",
    category: "Automotive",
    basePrice: 3500,
    currency: "NGN",
    estimatedDuration: 45,
    isActive: true,
  },
  {
    name: "Baby Sitting",
    description: "Professional child care and baby sitting services.",
    category: "Care",
    basePrice: 5000,
    currency: "NGN",
    estimatedDuration: 240,
    isActive: true,
  },
  {
    name: "Carpentry",
    description: "Furniture repair, assembly, and custom carpentry work.",
    category: "Home Services",
    basePrice: 7000,
    currency: "NGN",
    estimatedDuration: 120,
    isActive: true,
  },
  {
    name: "AC Repair",
    description: "Air conditioner installation, servicing, and repair.",
    category: "Home Services",
    basePrice: 8000,
    currency: "NGN",
    estimatedDuration: 90,
    isActive: true,
  },
];

const serviceTypesByName = {
  Plumbing: [
    { name: "Pipe Repair", description: "Fixing leaking or broken pipes.", basePrice: 5000 },
    { name: "Pipe Installation", description: "Installing new pipes and fixtures.", basePrice: 8000 },
    { name: "Drain Cleaning", description: "Unclogging and cleaning drains.", basePrice: 4000 },
  ],
  Electrical: [
    { name: "Wiring & Rewiring", description: "Installing or replacing electrical wiring.", basePrice: 10000 },
    { name: "Fault Finding", description: "Diagnosing and fixing electrical faults.", basePrice: 6000 },
    { name: "Socket Installation", description: "Installing power sockets and switches.", basePrice: 4000 },
  ],
  "House Cleaning": [
    { name: "Basic Clean", description: "General cleaning of common areas.", basePrice: 4000 },
    { name: "Deep Clean", description: "Thorough cleaning of all rooms including kitchen and bathroom.", basePrice: 8000 },
    { name: "Post-Construction Clean", description: "Cleaning after construction or renovation.", basePrice: 15000 },
  ],
  Laundry: [
    { name: "Laundry X", description: "Quick wash and fold — ready same day.", basePrice: 3000 },
    { name: "Laundry Pro", description: "Wash, dry, and press — ready in 24hrs.", basePrice: 5000 },
    { name: "Laundry Max", description: "Full service including stain treatment — ready in 72hrs.", basePrice: 7000 },
  ],
  "Car Washing": [
    { name: "Quick Wash", description: "Exterior rinse and dry.", basePrice: 1500 },
    { name: "Full Wash", description: "Exterior and interior cleaning.", basePrice: 3500 },
    { name: "Eco Wash", description: "Waterless eco-friendly wash.", basePrice: 2500 },
  ],
  "Baby Sitting": [
    { name: "Care Basic", description: "Standard child care for up to 4 hours.", basePrice: 5000 },
    { name: "Care Pro", description: "Extended care with meal preparation.", basePrice: 8000 },
    { name: "Overnight Care", description: "Overnight child care and supervision.", basePrice: 15000 },
  ],
  Carpentry: [
    { name: "Furniture Assembly", description: "Assembling flat-pack or new furniture.", basePrice: 5000 },
    { name: "Furniture Repair", description: "Repairing broken or damaged furniture.", basePrice: 7000 },
    { name: "Custom Carpentry", description: "Custom wood work to specification.", basePrice: 20000 },
  ],
  "AC Repair": [
    { name: "AC Servicing", description: "Routine cleaning and maintenance.", basePrice: 5000 },
    { name: "AC Repair", description: "Diagnosing and fixing AC faults.", basePrice: 8000 },
    { name: "AC Installation", description: "Installing a new air conditioner.", basePrice: 15000 },
  ],
};

async function seed() {
  try {
    await db.sequelize.authenticate();
    console.log("Database connected.");

    for (const svcData of services) {
      const [service, created] = await db.Service.findOrCreate({
        where: { name: svcData.name },
        defaults: svcData,
      });
      console.log(`${created ? "Created" : "Found"} service: ${service.name} (id: ${service.id})`);

      const types = serviceTypesByName[svcData.name] || [];
      for (const typeData of types) {
        const [, typeCreated] = await db.ServiceType.findOrCreate({
          where: { serviceId: service.id, name: typeData.name },
          defaults: {
            ...typeData,
            serviceId: service.id,
            currency: "NGN",
            isActive: true,
          },
        });
        console.log(`  ${typeCreated ? "Created" : "Found"} type: ${typeData.name}`);
      }
    }

    console.log("\nSeeding complete.");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();
