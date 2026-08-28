import type { NextConfig } from "next";
import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";

// Load the shared RETELL_API_KEY from the repo-root .env so the key lives in one
// place. A local web/.env.local (loaded by Next automatically) still wins.
loadEnv({ path: resolve(process.cwd(), "..", ".env") });

const nextConfig: NextConfig = {};

export default nextConfig;
