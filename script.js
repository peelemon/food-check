const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const img = document.getElementById("photo-preview");
const scanBtn = document.getElementById("scanBtn");
const statusBar = document.getElementById("status-bar");
const info = document.getElementById("info-panel");

let stream;

// mở camera (KHÔNG lật)
navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" }
}).then(s => {
    stream = s;
    video.srcObject = s;
});

// chụp ảnh + gửi server
scanBtn.onclick = async () => {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    ctx.drawImage(video, 0, 0);
    const blob = await new Promise(res => canvas.toBlob(res, "image/jpeg"));

    // đứng im khung hình
    stream.getTracks().forEach(t => t.stop());
    video.style.display = "none";
    img.src = URL.createObjectURL(blob);
    img.style.display = "block";

    statusBar.style.display = "block";
    statusBar.style.background = "#444";
    statusBar.innerText = "⏳ Đang phân tích AI...";

    const form = new FormData();
    form.append("image", blob);

    const r = await fetch("http://localhost:3000/analyze", {
        method: "POST",
        body: form
    });

    const data = await r.json();

    statusBar.style.background = "#00ff99";
    statusBar.innerText = "✅ Đã nhận diện";

    info.innerHTML = `
    <h2>${data.foodName}</h2>
    <p>🔥 Calo: ${data.calories}</p>
    <p>💡 ${data.healthTip}</p>
  `;
};
