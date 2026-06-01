import fs from "fs"
import { Transform, pipeline } from "stream"

class LineSplitter extends Transform{
    constructor(){
        super({readableObjectMode: true})
        this.leftover = ""
    }

    _transform(chunk, encoding, callback){
        const data = this.leftover + chunk.toString()
        const lines = data.split("\n")
        this.leftover = lines.pop()

        for( const line of lines){
            this.push(line)
        }

        callback()
    }

    _flush(callback){
        if(this.leftover){
            this.push(this.leftover)
        }
        callback()
    }
}

class UpperCase extends Transform{
    constructor(){
        super({readableObjectMode:true, 
            writableObjectMode: true
        })
    }

    _transform(line, enc,cb){
        this.push(line.toUpperCase())
        cb()
    }
}

class Filter extends Transform {
    constructor() {
        super({readableObjectMode: true,
            writableObjectMode: true
        })
    }

    _transform(line, enc, cb) {
        if (line.includes("ERROR")) {
            this.push(line + "\n")
        }
        cb()
    }
}

pipeline(
    fs.createReadStream("huge.log"),
    new LineSplitter(),
    new UpperCase(),
    new Filter(),
    fs.createWriteStream("filter.log"),
    (err) => {
        if(err){ console.log("pipeline fail: ",err.message);}
        else {console.log("pipeline success")}
    }
)