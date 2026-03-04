const fs = require("fs");
const path = require("path");

/**
 * Script to generate a consolidated Postman collection
 * Merges Requester and Renderer collections into QuestUnit.postman_collection.json
 */

const requesterCollectionPath = path.join(
  __dirname,
  "../docs/postman/Requester.postman_collection.json"
);
const rendererCollectionPath = path.join(
  __dirname,
  "../docs/postman/Renderer.postman_collection.json"
);
const outputPath = path.join(
  __dirname,
  "../docs/postman/QuestUnit.postman_collection.json"
);

function generatePostmanCollection() {
  try {
    // Read both collections
    const requesterCollection = JSON.parse(
      fs.readFileSync(requesterCollectionPath, "utf8")
    );
    const rendererCollection = JSON.parse(
      fs.readFileSync(rendererCollectionPath, "utf8")
    );

    // Create consolidated collection
    const consolidatedCollection = {
      info: {
        name: "QuestUnit API - Complete Collection",
        description:
          "Complete API collection for QuestUnit platform - Includes all Requester and Renderer endpoints",
        schema:
          "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
        _exporter_id: "questunit-complete",
      },
      auth: {
        type: "bearer",
        bearer: [
          {
            key: "token",
            value: "{{accessToken}}",
            type: "string",
          },
        ],
      },
      variable: [
        {
          key: "baseUrl",
          value: "http://localhost:3000/api/v1",
          type: "string",
        },
        {
          key: "accessToken",
          value: "",
          type: "string",
        },
      ],
      item: [
        {
          name: "👤 Requester APIs",
          description: "All endpoints for service requesters (customers)",
          item: requesterCollection.item || [],
        },
        {
          name: "🔧 Renderer APIs",
          description: "All endpoints for service providers (renderers)",
          item: rendererCollection.item || [],
        },
      ],
    };

    // Write consolidated collection
    fs.writeFileSync(
      outputPath,
      JSON.stringify(consolidatedCollection, null, 2),
      "utf8"
    );

    console.log("✅ Postman collection generated successfully!");
    console.log(`📁 Output: ${outputPath}`);
    console.log(
      `📊 Total folders: ${consolidatedCollection.item.length} (Requester + Renderer)`
    );

    // Count total requests
    let totalRequests = 0;
    consolidatedCollection.item.forEach((folder) => {
      if (folder.item) {
        folder.item.forEach((subFolder) => {
          if (subFolder.item) {
            totalRequests += subFolder.item.length;
          } else {
            totalRequests += 1;
          }
        });
      }
    });
    console.log(`📝 Total requests: ${totalRequests}`);

    return consolidatedCollection;
  } catch (error) {
    console.error("❌ Error generating Postman collection:", error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  generatePostmanCollection();
}

module.exports = { generatePostmanCollection };

