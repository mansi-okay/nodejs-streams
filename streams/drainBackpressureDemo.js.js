import fs from "fs"

const writer = fs.createWriteStream("op.txt",
    {
        highWaterMark : 16
    }
)

setInterval(() => {
    const mem = process.memoryUsage();
    console.log(
        "RSS:",
        (mem.rss / 1024 / 1024).toFixed(2),
        "MB",
        "| writableLength:",
        writer.writableLength
    );
}, 1000);

let i = 0;

function slowWRITE(data){
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(writer.write(data))
        },5)
    })
}

async function produce(){
    while (i<100000){
        const chunk = `Line ${i}\n`

        // another way to apply backpressure
        const canContinue = await slowWRITE(chunk)

        i++;

        if(!canContinue){
            console.log("buffer full");
            
            writer.once("drain", () =>{
                console.log("buffer went below highWaterMark again");
                produce()
            })

            return;
        }

    }

    writer.end(() => {
        console.log("internal buffer emptied");
        
    })
}

produce()