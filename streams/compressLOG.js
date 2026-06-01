import fs from "fs"
import zlib from "zlib"
import { pipeline } from "stream/promises"

async function compressFile() {

  const monitor = setInterval(() => {
    const mem = process.memoryUsage()
    console.log({
      rss: `${(mem.rss / 1024 / 1024).toFixed(2)} MB`,
      heapUsed: `${(mem.heapUsed / 1024 / 1024).toFixed(2)} MB`,
      external: `${(mem.external / 1024 / 1024).toFixed(2)} MB`,
    });
  }, 1000)

  try {
    await pipeline(
      fs.createReadStream('huge.log'),
      zlib.createGzip(),
      fs.createWriteStream('huge.log.gz')
    )

    console.log('compression completed')
  } catch (err) {
    console.error('pipeline failed:', err)
  } finally {
    //clearInterval(monitor)
  }
}

compressFile()