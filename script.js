const scanBtn =
document.getElementById("scanBtn");

const previewImage =
document.getElementById("previewImage");

const loading =
document.getElementById("loading");

const resultContainer =
document.getElementById("resultContainer");

let uploadedImage = null;

// Paste Image
document.addEventListener(

    "paste",

    async (event) => {

        const items =
        event.clipboardData.items;

        for (let item of items) {

            if (
                item.type.indexOf("image")
                !== -1
            ) {

                const file =
                item.getAsFile();

                uploadedImage = file;

                const reader =
                new FileReader();

                reader.onload = function(e){

                    previewImage.src =
                    e.target.result;
                }

                reader.readAsDataURL(file);

                loading.innerText =
                "📋 วางรูปแล้ว";
            }
        }
    }
);

// OCR Scan
scanBtn.addEventListener(

    "click",

    async () => {

        if(!uploadedImage){

            alert("กรุณาวางรูปก่อน");

            return;
        }

        loading.innerText =
        "⏳ กำลัง OCR...";

        resultContainer.innerHTML = "";

        const formData =
        new FormData();

        formData.append(
            "file",
            uploadedImage
        );

        formData.append(
            "language",
            "eng"
        );


        formData.append(
            "isOverlayRequired",
            false
        );

        formData.append(
            "OCREngine",
            2
        );

        try{

            const response =
            await fetch(

                "http://localhost:3000/ocr",

                {
                    method:"POST",

                    body:formData
                }
            );

            const data =
            await response.json();

            console.log(data);

            if(
                !data.ParsedResults
            ){

                loading.innerText =
                "❌ OCR ไม่สำเร็จ";

                return;
            }

            const text =
            data.ParsedResults[0]
            .ParsedText;

            loading.innerText =
            "✅ OCR เสร็จแล้ว";

            processPinyin(text);

        }catch(err){

            console.error(err);

            loading.innerText =
            "❌ OCR Error";
        }
    }
);

// Process Pinyin
function processPinyin(text){

    const matches = text.match(

        /[a-zA-ZāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜ]+/g
    );

    if(!matches){

        resultContainer.innerHTML =
        "<p>ไม่พบพินอิน</p>";

        return;
    }

    // filter
    const filtered =
    matches.filter(

        word => word.length >= 2
    );

    // remove duplicates
    const uniqueWords =
    [...new Set(filtered)];

    uniqueWords.forEach(word => {

        createCard(word);
    });
}

// Create Card
function createCard(word){

    const card =
    document.createElement("div");

    card.className =
    "word-card";

    card.innerHTML = `

        <div class="word">

            ${word}

        </div>

        <div class="actions">

            <button
                class="small-btn"
                onclick="speak('${word}')"
            >
                🔊 ฟัง
            </button>

            <button
                class="small-btn"
                onclick="copyText('${word}')"
            >
                📋 Copy
            </button>

        </div>
    `;

    resultContainer.appendChild(card);
}

// Speak
function speak(text){

    const msg =
    new SpeechSynthesisUtterance(
        text
    );

    msg.lang = "zh-CN";

    msg.rate = 0.8;

    speechSynthesis.speak(msg);
}

// Copy
function copyText(text){

    navigator.clipboard.writeText(
        text
    );

    alert("คัดลอกแล้ว: " + text);
}