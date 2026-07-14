import multer from "multer"
import type { Request } from "express";

type destinationCallback = (error: Error | null, destination: string) => void
type filenameCallback = (error: Error | null, filename: string) => void

const storage : multer.StorageEngine = multer.diskStorage({
    destination: function (req : Request, file: Express.Multer.File, cb: destinationCallback) {
        cb(null, "./public/temp")
    },

    filename: function (req : Request, file : Express.Multer.File, cb : filenameCallback) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix)
    }
})

export const upload = multer({ storage: storage })
