import fs from "fs"
import csv from "csv-parser"

async function slowDBWriter(row) {
    await new Promise((resolve) => {
        setTimeout(() => resolve(), 5)
    });
}

setInterval(() => {
        const mem = process.memoryUsage();
        console.log(
            "RSS:",
            (mem.rss / 1024 / 1024).toFixed(2),
            "MB"
        );
    }, 1000
);

async function producer() {

    // pipe handling backpressure for: csv-parser slow -> file stream slows down
    const stream = fs.createReadStream('file.csv').pipe(csv());

    // applies backpressure: slow DB writer -> parser slows down
    // high level backpressure API
    for await (const chunk of stream) {
        await slowDBWriter(chunk);
    }
    console.log("done");

    // OR
    // stream.on("data", async (chunk) => {
    //     stream.pause
    //     await slowDBWriter(chunk)
    //     stream.resume()
    // })
}

producer();