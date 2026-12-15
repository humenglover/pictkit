import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "..");
const srcDir = path.join(rootDir, "out");
const targetDir = path.join(rootDir, "dist");

if (fs.existsSync(srcDir)) {
  if (fs.existsSync(targetDir)) {
    try {
      fs.rmSync(targetDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 250 });
    } catch (err) {
      console.warn("Notice: rmSync hit temporary file lock, copying directly with force overwrite:", err.message);
    }
  }
  fs.cpSync(srcDir, targetDir, { recursive: true, force: true });
  console.log(`✓ Production static build successfully synced to: ${targetDir}`);
} else {
  console.error(`✗ Source directory does not exist: ${srcDir}`);
  process.exit(1);
}
