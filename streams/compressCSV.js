import fs from "fs"
import zlib from "zlib"
import { pipeline } from "stream/promises"

async function compress() {
  await pipeline(
    fs.createReadStream('file.csv'),
    zlib.createGzip(),
    fs.createWriteStream('file.csv.gz')
  )

  console.log('compression complete')
}

compress().catch(console.error)