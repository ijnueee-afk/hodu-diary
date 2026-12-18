// 예정일 기준으로 다시 계산하되 삭제 여부는 날짜와 독립적인 경과일 번호로 보존한다.
const milestones = [
  [50, "함께한 지 50일"],
  [100, "함께한 지 100일"],
  [140, "우리 여행의 절반"],
  [150, "함께한 지 150일"],
  [180, "만나기까지 100일"],
  [200, "함께한 지 200일"],
  [230, "만나기까지 50일"],
  [250, "함께한 지 250일"],
  [270, "만나기까지 10일"],
  [280, "출산 예정일"],
];
function datesOfNote() {
  return data.profile
    ? milestones.map(([offset, title]) => ({
        offset,
        title,
        date: add(due, offset - 280),
        hidden: data.hiddenDays?.includes(offset),
      }))
    : [];
}
function calendar() {
  const start = day.slice(0, 7) + "-01",
    month = start.slice(0, 7);
  const first = new Date(start).getUTCDay();
  const count = new Date(Date.parse(start) + 32 * 86400000);
  count.setUTCDate(0);
  const notes = datesOfNote();
  const types = ["기념일", "일기", "건강", "복약·주사", "병원"];
  function items(d) {
    const events = notes
      .filter((r) => !r.hidden && r.date === d)
      .map((r) => ({ type: 0, label: r.title, action: "hide:" + r.offset }));
    for (const i of [2, 3, 4, 5]) {
      for (const r of data[i]) {
        if (i === 4 ? r.date > d || (r.end && r.end < d) : r.date !== d)
          continue;
        const label =
          i === 2
            ? r.mood
            : i === 3
              ? r.weight + " kg"
              : r.time +
                " " +
                (i === 4 ? (r.kind || "복약") + " · " : "") +
                r.title;
        events.push({
          type: i - 1,
          label,
          action: "edit:" + i + ":" + r.id,
          check:
            i === 4
              ? btn(
                  "check:" + r.id,
                  r.checks.includes(d) ? "완료 ✓" : "체크",
                  "mini",
                )
              : "",
        });
      }
    }
    return events;
  }
  const dot = (i) => `<i class="dot t${i}"></i>`;
  const cells = Array.from({ length: count.getUTCDate() }, (_, j) => {
    const d = add(start, j),
      dots = [...new Set(items(d).map((e) => e.type))].map(dot).join("");
    return btn(
      "pick:" + d,
      j + 1 + "<span>" + dots + "</span>",
      "cell" + (d === day ? " selected" : "") + (d === today ? " current" : ""),
    );
  }).join("");
  const agenda = items(day)
    .map(
      (e) =>
        `<div class="line"><div>${dot(e.type)} <small>${types[e.type]}</small>${esc(e.label)}</div><aside>${e.check || ""}${btn(e.action, e.type ? "보기" : "삭제", e.type ? "" : "danger")}</aside></div>`,
    )
    .join("");
  return `<article class="calendar"><div class="row">${btn("month:-1", "‹", "arrow")}<h3>${month.slice(0, 4)}년 ${Number(month.slice(-2))}월</h3>${btn("month:1", "›", "arrow")}</div>
 <div class="days">${[..."일월화수목금토"].map((x) => "<small>" + x + "</small>").join("")}<span style="display:${first ? "block" : "none"};grid-column:span ${first || 1}"></span>${cells}</div>
 <div class="key">${types.map((v, i) => "<span>" + dot(i) + v + "</span>").join("")}</div></article>
 <article class="agenda"><h3>${date(day)}</h3>${agenda || "<p>이날은 등록된 일정과 기록이 없어요.</p>"}
 <div class="key">${[2, 3, 4, 5]
   .filter((i) => i >= 4 || day <= today)
   .map((i) => btn("new:" + i, "+ " + titles[i], "mini"))
   .join("")}</div></article>
 <article class="agenda"><h3>우리의 기념일</h3>${data.profile ? `<p>예정일 280일 전을 0일로 계산해요. 삭제해도 임신 정보는 유지돼요.</p>${notes.map((r) => `<div class="line">${btn("pick:" + r.date, r.date + " · " + r.title, r.hidden ? "muted" : "")}${btn((r.hidden ? "show:" : "hide:") + r.offset, r.hidden ? "복구" : "삭제", r.hidden ? "mini" : "danger")}</div>`).join("")}` : btn("settings", "임신 정보를 설정하면 기념일이 표시돼요", "soft")}</article>`;
}
function toggleNote(offset, hide) {
  const hidden = new Set(data.hiddenDays || []);
  if (hide) {
    if (
      !confirm(
        "이 기념일을 캘린더에서 삭제할까요? 아래 기념일 목록에서 복구할 수 있어요.",
      )
    )
      return;
    hidden.add(offset);
  } else hidden.delete(offset);
  save(
    { ...data, hiddenDays: [...hidden] },
    hide ? "기념일을 삭제했어요" : "기념일을 복구했어요",
  );
}
