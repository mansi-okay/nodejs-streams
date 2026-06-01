import fs from "fs"
import zlib from "zlib"
import { pipeline } from "stream/promises"
import { Transform } from "stream"
import csv from "csv-parser"

class LineCounter extends Transform {
  constructor() {
    super({readableObjectMode:true, writableObjectMode:true})
    this.count = 0
  }

  _transform(row, encoding, callback) {
    this.count++
    //this.push(row)
    callback()
  }

  _flush(callback) {
    console.log(`total csv rows: ${this.count}`);
    callback();
  }
}

async function countLines() {
  await pipeline(
    fs.createReadStream('file.csv.gz'),
    zlib.createGunzip(),
    csv(),
    new LineCounter()
  )
}

countLines().catch(console.error)