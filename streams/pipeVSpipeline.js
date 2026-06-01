import fs from "fs"
import zlib from "zlib"
import { Transform, pipeline } from "stream"

function errTransform(){
    return new Transform({
        transform(chunk, enc, cb){
            
            if (Math.random() < 0.00001){
                // run this cb when error
                cb(new Error("transform failed"), null)
                return;
            }

            // run this cb when no error
            cb(null, chunk)
        }
    })
}

// streams do not stop because of coordinated cleanup
// but stopped indirectly because data flow ceased
function pipeUSE(){
    const rstream = fs.createReadStream("big.txt")

    const erroredstream = errTransform()

    const zip = zlib.createGzip()
    
    const wstream = fs.createWriteStream("pipeOP.gz")

    // error handle manually
    rstream.on("error", err => console.log(err.message))
    erroredstream.on("error",err => console.log(err.message))
    zip.on("error",err => console.log(err.message))
    wstream.on("error",err => console.log(err.message))

    rstream.pipe(erroredstream).pipe(zip).pipe(wstream)

    wstream.on("finish", () => console.log("done"))

}


// streams stop cuz coordinated cleanup
// and connected streams destroyed together
function pipelineUSE(){
    const rstream = fs.createReadStream("big.txt")

    const erroredstream = errTransform()

    const zip = zlib.createGzip()
    
    const wstream = fs.createWriteStream("pipelineOP.gz")

    pipeline(rstream,erroredstream, zip, wstream,
        (err) => {
            if(err){ console.log("pipeline fail: ",err.message); }
            else { console.log("pipeline success");
            }
        }
    )
}

pipelineUSE()