// 한글 글꼴과 사진을 기기에서 A4 크기로 그린 뒤 한 장씩 PDF로 묶는다.
async function exportDiary(button) {
  const entries = data[2].slice().sort((a, b) => a.date.localeCompare(b.date));
  const title = name + "일기",
    profile = data.profile;
  button.disabled = true;
  button.textContent = "PDF를 만드는 중…";
  try {
    await document.fonts.load("500 32px Pre");
    const pdf = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    const canvas = document.createElement("canvas");
    canvas.width = 1240;
    canvas.height = 1754;
    const ctx = canvas.getContext("2d");
    let y,
      number = 0,
      stamp,
      mascot;
    async function loadImage(src) {
      const img = new Image();
      img.src = src;
      await img.decode();
      return img;
    }
    function begin() {
      ctx.fillStyle = "#fffcf5";
      ctx.fillRect(0, 0, 1240, 1754);
      ctx.drawImage(mascot, 94, 60, 144, 144);
      ctx.fillStyle = "#744329";
      ctx.font = "750 44px Pre";
      ctx.fillText(title, 261, 121, 820);
      ctx.font = "500 27px Pre";
      ctx.fillText(stamp, 264, 172);
      ctx.fillStyle = "#edd9c0";
      ctx.fillRect(100, 225, 1040, 3);
      ctx.fillStyle = "#9e7254";
      ctx.fillText("너를 만나는 280일", 100, 1660);
      ctx.fillText(String(++number), 1070, 1660);
      y = 298;
    }
    function finish() {
      if (number > 1) pdf.addPage();
      pdf.addImage(
        canvas.toDataURL("image/jpeg", 0.92),
        "JPEG",
        0,
        0,
        210,
        297,
      );
    }
    function reserve(h) {
      if (y + h > 1585) {
        finish();
        begin();
      }
    }
    function textBlock(label, body) {
      if (!body) return;
      reserve(110);
      ctx.font = "700 30px Pre";
      ctx.fillStyle = "#ae6741";
      ctx.fillText(label, 100, y);
      y += 55;
      function line(s) {
        reserve(46);
        ctx.font = "500 32px Pre";
        ctx.fillStyle = "#503322";
        ctx.fillText(s, 100, y);
        y += 49;
      }
      for (const row of body.split("\n")) {
        let current = "";
        for (const ch of row) {
          ctx.font = "500 32px Pre";
          if (ctx.measureText(current + ch).width > 1035) {
            line(current);
            current = "";
          }
          current += ch;
        }
        line(current);
      }
      y += 26;
    }
    for (const entry of entries) {
      const age = profile ? 280 - diff(profile.due, entry.date) : -1;
      const w = Math.floor(age / 7);
      stamp =
        date(entry.date) +
        "   ·   " +
        entry.mood +
        (w >= 0 && w <= 40 ? "   ·   임신 " + w + "주" : "");
      mascot = await loadImage(
        w >= 0 && w <= 40 ? "weeks/" + w + ".webp" : "hodu.webp",
      );
      begin();
      textBlock("오늘의 일기", entry.body);
      textBlock("아기에게 전하는 메시지", entry.message);
      textBlock(name + "의 답장", reply(entry.mood));
      if (entry.photo) {
        const photo = await loadImage(entry.photo);
        const scale = Math.min(1040 / photo.width, 830 / photo.height);
        const width = scale * photo.width,
          height = scale * photo.height;
        reserve(height);
        ctx.drawImage(photo, (1240 - width) / 2, y, width, height);
      }
      finish();
    }
    pdf.save(title.replace(/[\\/:*?"<>|]/g, "_") + "-" + today + ".pdf");
  } catch (error) {
    console.error(error);
    alert("PDF를 만들지 못했어요. 사진과 기기 여유 공간을 확인해 주세요.");
  } finally {
    button.disabled = false;
    button.textContent = "일기와 사진 PDF 저장";
  }
}
