import fs from "fs"

async function logAnalyser(params) {

    const stream = fs.createReadStream("huge.log", 
        {
            encoding: "utf-8"
        }
    )

    let errorLINE = 0;
    let leftover = "";

    setInterval(() => {
        const mem = process.memoryUsage();
        console.log(
            "RSS:",
            (mem.rss / 1024 / 1024).toFixed(2),
            "MB"
        );
    }, 1000);

    for await (const chunk of stream) {

        const text = leftover + chunk

        const lines = text.split("\n")

        leftover = lines.pop()

        for (const line of lines){
            if(line.includes("ERROR")){
                errorLINE++;
            }
        }
        
    }

    if (leftover.includes("ERROR")) {
        errorLINE++;
    }

    console.log("ERROR lines: ", errorLINE);

}

logAnalyser()