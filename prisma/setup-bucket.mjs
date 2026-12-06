import pg from "pg";
import fs from "fs";

const envText = fs.readFileSync(".env", "utf8");
const match = envText.match(/^DIRECT_URL="([^"]+)"/m);
const rawUrl = (match ? match[1] : process.env.DIRECT_URL || "").split("?")[0];

const client = new pg.Client({
  connectionString: rawUrl,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  await client.connect();
  await client.query(`
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('qris-images', 'qris-images', true)
    ON CONFLICT (id) DO UPDATE SET public = true;
  `);
  console.log("Supabase Storage bucket 'qris-images' (public) verified/created!");
  await client.end();
}

main().catch((err) => {
  console.error("Bucket setup error:", err.message);
  process.exit(1);
});
