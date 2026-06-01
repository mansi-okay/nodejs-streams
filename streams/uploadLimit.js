import fs from "fs"
import { Transform } from "stream"
import { pipeline } from "stream/promises"
import fsPromise from "fs/promises"

function sizeLimiter(maxBytes) {
  let total = 0

  const limiter = new Transform({
    transform(chunk, enc, cb) {
      total += chunk.length

      if (total > maxBytes) {
        limiter.destroy(
          new Error(`File exceeds limit`)
        )
        return;
      }

      cb(null, chunk)
    }
  })

  return limiter
}

const rstream = fs.createReadStream("big.txt")
const limiter = sizeLimiter(1024 * 1024)
const wstream = fs.createWriteStream("upload.txt")

rstream.on("close", () => console.log("reader closed"))
limiter.on("close", () => console.log("limiter closed"))
wstream.on("close", () => console.log("writer closed"))

try {
  await pipeline(
    rstream,
    limiter,
    wstream
  );

  console.log("Upload successful");
} catch (err) {
  console.log("Upload failed:", err.message);

  await fsPromise.unlink("upload.txt").catch(() => {});
}