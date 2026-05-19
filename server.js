const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fetch =
(...args) =>
import('node-fetch')
.then(({default: fetch}) => fetch(...args));
const FormData = require("form-data");

require("dotenv").config();

const app = express();

app.use(cors());

const upload = multer();

app.post(
    "/ocr",
    upload.single("file"),
    async (req, res) => {

        try {

            const formData =
            new FormData();

            formData.append(
                "file",
                req.file.buffer,
                req.file.originalname
            );

            formData.append(
                "apikey",
                process.env.OCR_API_KEY
            );

            formData.append(
                "language",
                "eng"
            );

            formData.append(
                "OCREngine",
                2
            );

            const response =
            await fetch(
                "https://api.ocr.space/parse/image",
                {
                    method:"POST",
                    body:formData
                }
            );

            const data =
            await response.json();

            res.json(data);

        } catch(err){

            console.log(err);

            res.status(500).json({
                error:"server error"
            });
        }
    }
);

app.listen(3000, () => {

    console.log(
        "✅ Server running on port 3000"
    );
});