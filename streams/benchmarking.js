import fs from "fs"
import zlib from "zlib"
import { pipeline } from "stream/promises"
import { performance } from "perf_hooks"

async function test(highWaterMark) {
  const rstream = fs.createReadStream("big.txt", {
    highWaterMark,
  })

  let firstChunkLatency

  const start = performance.now()

  rstream.once("data", () => {
    firstChunkLatency = performance.now() - start
  })

  await pipeline(
    rstream,
    zlib.createGzip(),
    fs.createWriteStream(`out-${highWaterMark}.gz`)
  )

  const totalTime = (performance.now() - start) / 1000

  const mem = process.memoryUsage()

  console.log({
    highWaterMark: `${highWaterMark / 1024} KB`,
    firstChunkLatency: `${firstChunkLatency.toFixed(2)} ms`,
    totalTime: `${totalTime.toFixed(2)} s`,
    rss: `${(mem.rss / 1024 / 1024).toFixed(2)} MB`,
    heapUsed: `${(mem.heapUsed / 1024 / 1024).toFixed(2)} MB`,
  })
}

await test(64 * 1024) //64 kb
await test(256 * 1024) //256 kb
await test(1024 * 1024) //1 mb
await test(4 * 1024 * 1024) //4mb