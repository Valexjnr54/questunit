const { exec } = require("child_process");
const { promisify } = require("util");
const execPromise = promisify(exec);
/**
 * GET /
 * Home page
 */
export const index = (req, res) => res.send("Hello World!");

/**
 * GET /health
 * Health check
 */
export const healthCheck = (req, res) => res.json({ success: true });

export const runCommand = async (req, res) => {
  const { command } = req.body;
  console.log(command, "command");

  try {
    const result = await executeScript(command);
    console.log("Script execution result:", result);

    
    res.status(200).json(result);
  } catch (error) {
    console.error("Error executing script:", error);

    res.status(500).json({
      success: false,
      message: "Failed to execute the command.",
      error: error.message,
    });
  }
};

async function executeScript(scriptName) {
  try {
    const { stdout, stderr } = await execPromise(`yarn run ${scriptName}`);
    return { success: true, stdout, stderr };
  } catch (error) {
    throw new Error(error.message);
  }
}
