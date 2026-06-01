import fs from "fs";

const stream = fs.createReadStream("big.txt")

// chunk arrives ->  cb runs -> chunk becomes unreachable later on unless stored
stream.on("data", (chunk) => {
    console.log(chunk.length);
})

// This leads to huge RAM consumption again
// const arr = [];
// stream.on("data", chunk => {
//   arr.push(chunk);
// });

stream.on("end",() => {console.log("ended");
})

setInterval(() => {
  const mem = process.memoryUsage();

  console.log(
    "RSS:",
    (mem.rss / 1024 / 1024).toFixed(2),
    "MB"
  );
}, 1000);
