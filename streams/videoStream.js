import express from "express";
import fs from "fs";
import fsPromises from "fs/promises";
import { pipeline } from "stream/promises";

const app = express();

app.get("/video", async (req, res) => {
  const videoPath = "./movie.mp4"

  try {
    const stat = await fsPromises.stat(videoPath)
    const fileSize = stat.size

    const range = req.headers.range

    if (!range){
      return res.status(400).send("range header required")
    }

    const [start, end] = range.replace("bytes=", "").split("-")

    const start = Number(start)
    const end = end ? Number(end) : fileSize - 1

    const chunkSize = end - start + 1

    const stream = fs.createReadStream(videoPath, {start,end,})

    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Accept-Ranges": "bytes",
      "Content-Length": chunkSize,
      "Content-Type": "video/mp4",
    })

    await pipeline(stream,res)
} catch (err) {
    console.error("Video streaming error:", err)

    if (!res.headersSent) {
      res.status(500).send("Failed to stream video")
    }
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});