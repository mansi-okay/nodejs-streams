import express from "express"
import fs from "fs"
import { pipeline } from "stream/promises"
import { Transform } from "stream"
import fsPromise from "fs/promises"
import crypto from "crypto"

class sizeValidator extends Transform{
    constructor(){
        super()
        this.totalBytes = 0
        this.maxSize = 50 * 1024 * 1024
    }

    _transform(chunk, enc, cb){
        this.totalBytes += chunk.length

        if(this.totalBytes > this.maxSize){
            return cb(new Error("File size exeeds limit"))
        }
        cb(null, chunk)
    }
}

class SHA256Hash extends Transform{
    constructor(){
        super()
        this.hash = crypto.createHash("sha256")
    }

    _transform(chunk, enc, cb){
        // keeps updating the hash state as chunks keeps arriving
        this.hash.update(chunk)
        cb(null, chunk)
    }

    getFinal(){
        // gives final hash string
        return this.hash.digest("hex")
    }
}

const app = express()


app.post("/upload", async (req, res) => {
    try {
        const sha256 = new SHA256Hash()
        await pipeline( 
            req,
            new sizeValidator(),
            sha256,
            fs.createWriteStream(`./upload.bin`)
        )
        const digest = sha256.getFinal()
        console.log(digest);

        res.send("File upload done")
    } catch (error) {
        await fsPromise.unlink(`./upload.bin`).catch((err) => console.log("cleanup fail: ",err))
        res.status(400).send(error.message)
    }
})