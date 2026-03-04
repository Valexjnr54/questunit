const fs = require("fs");
const path = require("path");

const filesToClean = [
  "src/services/chatService.js",
  "src/services/fincraService.js",
  "src/services/walletService.js",
  "src/services/reviewService.js",
  "src/services/safetyService.js",
  "src/services/trustedContactService.js",
  "src/controllers/chatController.js",
  "src/controllers/walletController.js",
  "src/controllers/reviewController.js",
  "src/controllers/safetyController.js",
  "src/routes/chatRoutes.js",
  "src/routes/walletRoutes.js",
  "src/routes/reviewRoutes.js",
  "src/routes/safetyRoutes.js",
];

filesToClean.forEach((filePath) => {
  const fullPath = path.join(__dirname, "..", filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`Skipping ${filePath} - file not found`);
    return;
  }

  let content = fs.readFileSync(fullPath, "utf8");
  
  const lines = content.split("\n");
  const cleanedLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
    const inlineCommentIndex = line.indexOf("//");
    if (inlineCommentIndex !== -1) {
      const beforeComment = line.substring(0, inlineCommentIndex).trim();
      if (beforeComment) {
        line = beforeComment;
      } else {
        continue;
      }
    }
    
    if (line.trim()) {
      cleanedLines.push(line);
    } else if (cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1].trim()) {
      cleanedLines.push("");
    }
  }
  
  const cleanedContent = cleanedLines.join("\n").replace(/\n\n\n+/g, "\n\n");
  
  fs.writeFileSync(fullPath, cleanedContent, "utf8");
  console.log(`Cleaned ${filePath}`);
});

console.log("✅ All inline comments removed!");

