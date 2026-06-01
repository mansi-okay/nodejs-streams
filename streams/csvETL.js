import fs from "fs"
import { Transform, pipeline, Writable } from "stream"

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

class CsvParser extends Transform{
    constructor(){
        super({readableObjectMode: true,
            writableObjectMode: true

        })

        this.headers = null

    }

    _transform(line, enc, cb){

        const val = line.split(",")

        if(!this.headers){
            this.headers = val
            return cb()
        }

        if (val.length !== this.headers.length){
            console.log("marlfomed line: ", line)
            return cb()
        }

        const obj = {}

        this.headers.forEach((header, i) => {
            obj[header] = val[i]
        });
        this.push(obj)
        cb()
    }
}

class Validator extends Transform {
    constructor(rejectStream) {
        super({readableObjectMode: true,
            writableObjectMode: true
        })

        this.rejectStream = rejectStream
    }

    _transform(record, enc, cb) {
        if (!record.id) {
            console.error("Missing id");
            this.reject(record)
            return cb()
        }
        if (!record.email?.includes("@")) {
            console.error("Invalid email")
            this.reject(record)
            return cb()
        }
        this.push(record)
        cb()
    }

    reject(record){
        this.rejectStream.write(JSON.stringify(record) + "\n")
    }
}

async function batchInsert(records) {
    console.log(`inserted ${records.length} rows`)
}

class BatchDBWriter extends Writable {
    constructor(batchSize = 100) {
        super({ objectMode: true })
        this.batch = []
        this.batchSize = batchSize
    }

    async _write(record, enc, cb) {
        this.batch.push(record)

        if (this.batch.length < this.batchSize) {
            return cb()
        }

        try {
            await batchInsert(this.batch)
            this.batch = []
            cb()
        } catch (err) {
            cb(err)
        }
    }

    async _final(cb) {
        try {
            if (this.batch.length) {
                await batchInsert(this.batch)
            }
            cb()
        } catch (err) {
            cb(err)
        }
    }
}



const rejectStream = fs.createWriteStream("invalid_rows.csv")
 
pipeline(
    fs.createReadStream("file.csv"),
    new LineSplitter(),
    new CsvParser(),
    new Validator(rejectStream),
    new BatchDBWriter(100),
    (err) => {
        rejectStream.end()
        if (err) {
            console.error("ETL failed:", err)
        } else {
            console.log("ETL complete")
        }
    }
)