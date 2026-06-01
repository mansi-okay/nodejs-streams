const fs = require("fs/promises");

async function test() {
  const data = await fs.readFile("big.txt");

  console.log("Loaded:", data.length);

  setInterval(() => {
    const mem = process.memoryUsage();

    console.log(
      "RSS:",
      (mem.rss / 1024 / 1024).toFixed(2),
      "MB"
    );
  }, 1000);
}

test();