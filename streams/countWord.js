import fs from "fs"

const stream = fs.createReadStream("big.txt")

let count = 0;
let leftover = "";

stream.on("data", (chunk) => {
    
    const text = leftover + chunk.toString();

    const words = text.split(/\s+/)

    leftover = words.pop()

    count += words.length
})

stream.on("end", () => {

    if(leftover) count++;

    console.log(count);
})