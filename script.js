const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const paths = [
  "M3 10 12 3l9 7v11h-7v-7h-4v7H3Z",
  "M12 22V11Q12 2 22 3Q22 13 12 13Q12 5 2 6Q2 16 12 16",
  "M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15",
  "M3 13C-2 5 7 0 12 7c5-7 14-2 9 6l-9 8-9-8M3 13h5l2-4 4 7 2-3h5",
  "M4 12 12 4a5.65 5.65 0 0 1 8 8l-8 8a5.65 5.65 0 0 1-8-8ZM8 8l8 8",
  "M4 5h16q2 0 2 2v13H2V7q0-2 2-2M7 3v4m10-4v4M2 10h20M12 13v4m-2-2h4",
  "M10 2h4l1 3 3 1 3 0 2 4-3 2v2l2 3-3 4-3-1-2 2h-4l-2-2-3 1-3-4 2-3v-3L1 9l2-4 4 1 2-1ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  "M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4",
  "M9 5l7 7-7 7",
  "M12 4v16M4 12h16",
  "M5 12l5 5 9-10",
];
const icon = (i) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[i] +
  '"/></svg>';
const btn = (a, t, c = "") =>
  `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
const esc = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const iso = (d) => d.toISOString().slice(0, 10),
  add = (d, n) => iso(new Date(Date.parse(d) + n * 86400000)),
  diff = (a, b) => (Date.parse(a) - Date.parse(b)) / 86400000;
const now = () => {
  let d = new Date();
  return iso(new Date(+d - d.getTimezoneOffset() * 60000));
};
const date = (d) =>
  d.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일") +
  " (" +
  "일월화수목금토"[new Date(d).getUTCDay()] +
  ")";
const countdown = (n) => (n > 0 ? "D-" + n : n ? "D+" + -n : "D-DAY");
const empty = () => ({ version: 1, profile: null, 2: [], 3: [], 4: [], 5: [] });
let db,
  data,
  page = 0,
  today = now(),
  day = today,
  week,
  age,
  due,
  name,
  labels,
  timer;
const request = indexedDB.open("hodu-diary", 1);
request.onupgradeneeded = () => request.result.createObjectStore("records");
request.onerror = () => alert("브라우저 저장소를 사용할 수 없습니다.");
request.onsuccess = () => {
  db = request.result;
  let read = db.transaction("records").objectStore("records").get("diary");
  read.onsuccess = () => {
    data = read.result || empty();
    render();
  };
  read.onerror = () => alert("데이터를 읽지 못했습니다.");
};
// IndexedDB 트랜잭션이 완료된 뒤 화면 상태를 갱신한다.
function save(next, msg = "저장했어요") {
  let tx = db.transaction("records", "readwrite");
  tx.onabort = () => alert("저장 실패. 브라우저 저장 공간을 확인해 주세요.");
  tx.oncomplete = () => {
    data = next;
    modal.close();
    render();
    $("#toast").textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => ($("#toast").textContent = ""), 2200);
  };
  tx.objectStore("records").put(next, "diary");
}
const sample = () =>
  !data.profile &&
  !data[4].length &&
  !data[5].length &&
  !data[2].length &&
  !data[3].length;
let demoChecks = [true, false, false];
const meds = (d) =>
  (sample()
    ? [
        { title: "엽산", time: "08:00", checks: [today] },
        { title: "철분", time: "13:00", checks: [] },
        { title: "비타민 D", time: "19:00", checks: [] },
      ].map((r, j) => ({ ...r, demo: j, checks: demoChecks[j] ? [today] : [] }))
    : data[4].filter((r) => r.date <= d && (!r.end || r.end >= d))
  )
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time));
function checklist(d, edit = false) {
  let list = meds(d);
  return (
    list
      .map(
        (r) =>
          `<div class="line">${btn(r.id ? "check:" + r.id : "demo:" + r.demo, `<i class="check ${r.checks.includes(d) ? "done" : ""}">${r.checks.includes(d) ? icon(10) : ""}</i>${r.kind ? `<span class="kind">${esc(r.kind)}</span>` : ""}${esc(r.title)} <time>${r.time}</time>`, "dose")}${edit && r.id ? actions(4, r) : ""}</div>`,
      )
      .join("") || "<p>이날 예정된 항목이 없어요.</p>"
  );
}
const fruit =
  "씨앗 씨앗 씨앗 양귀비씨 참깨 사과씨 완두콩 블루베리 산딸기 포도 금귤 무화과 라임 레몬 복숭아 사과 아보카도 배 파프리카 망고 바나나 당근 파파야 자몽 옥수수 콜리플라워 오이 양배추 가지 단호박 양배추 코코넛 히카마 파인애플 멜론 벌꿀멜론 로메인 근대 대파 미니수박 수박".split(
    " ",
  );
const info =
  "임신 주수는 마지막 생리 시작일부터 세어요.|아직 수정 전일 수 있는 준비 기간이에요.|배란과 수정이 일어날 수 있어요.|수정란이 분열하며 자궁으로 이동해요.|배아가 자리 잡고 태반이 형성되기 시작해요.|뇌와 척수의 기초가 만들어져요.|팔과 다리의 싹이 나타나요.|얼굴 윤곽이 조금씩 잡혀요.|손가락과 발가락이 발달해요.|작은 관절이 움직이기 시작해요.|주요 장기의 기본 구조가 갖춰져요.|손을 쥐고 펼 수 있게 돼요.|작은 손톱이 자라기 시작해요.|뼈가 점차 단단해져요.|표정을 만드는 근육이 발달해요.|가느다란 솜털이 자라요.|팔다리 움직임이 더 활발해져요.|피하 지방이 쌓이기 시작해요.|귀가 발달하며 소리에 반응할 준비를 해요.|피부를 보호하는 태지가 생겨요.|작은 움직임을 태동으로 느낄 수 있어요.|양수를 삼키는 연습을 해요.|눈썹이 또렷해지고 있어요.|바깥 소리에 반응할 수 있어요.|폐의 작은 기도들이 발달해요.|소리에 몸을 움직이기도 해요.|눈꺼풀이 열리기 시작해요.|잠과 깨어 있는 시간이 구분돼요.|눈을 깜박일 수 있어요.|근육과 뼈가 계속 자라요.|뇌 표면의 주름이 깊어져요.|여러 감각을 처리하는 뇌가 발달해요.|손발톱이 자라고 있어요.|빛의 변화에 반응할 수 있어요.|폐와 신경계가 계속 성숙해요.|지방이 늘면서 몸이 통통해져요.|빠는 동작과 삼키는 동작을 연습해요.|출생 후 호흡을 위한 준비를 이어가요.|솜털이 점차 줄어들어요.|체온 유지를 돕는 지방이 쌓여요.|세상과 만날 준비를 하고 있어요.".split(
    "|",
  );
function growth(w) {
  return `<div class="fruit"><span>${{ 20: "🍌", 19: "🥭", 15: "🍎", 16: "🥑", 40: "🍉", 14: "🍑", 13: "🍋", 17: "🍐", 9: "🍇", 24: "🌽", 33: "🍍" }[w] || (w < 8 ? "🌱" : "🌿")}</span><div><small>임신 ${w}주</small><strong>${w < 4 ? "만남을 준비해요" : fruit[w] + " 크기예요"}</strong></div></div><p>${info[w]}</p>`;
}
function card(i, title, body) {
  return `<article>${btn("go:" + i, `<b class="badge b${i}">${icon(i)}</b>${title}${icon(8)}`, "cardtitle")}${body}</article>`;
}
function home() {
  let left = diff(due, today),
    pct = Math.min(100, Math.max(0, Math.round(age / 2.8))),
    list = meds(today);
  let visit = sample()
    ? { date: add(today, 5), time: "10:30", title: "정기 검진" }
    : data[5]
        .filter(
          (r) =>
            r.date + "T" + r.time >=
            today + "T" + new Date().toTimeString().slice(0, 5),
        )
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  return `<section class="hero"><div class="scene"><img src="weeks/${week}.webp" alt="${week}주 아기 호두"></div><div class="stats">
 ${btn("settings", esc(name) + " " + icon(7), "name")}<h1>임신 ${Math.floor(age / 7)}주 ${age % 7}일 <em>${countdown(left)}</em></h1>
 <div class="due">출산 예정일　<b>${date(due)}</b></div>
 <div class="track"><div style="width:${pct}%"><span>♥</span></div></div>
 <div class="row"><b>${pct}%</b><span>${age}일 / 280일</span></div>
 </div></section>
 <div class="row subtitle"><h2>오늘 한눈에 보기</h2>${!data.profile ? btn("settings", (sample() ? "예시 데이터" : "예시 주차") + " · 임신 정보 설정 " + icon(8), "hint") : ""}</div>
 <div class="grid">${card(1, labels[1], growth(week))}${card(5, "다음 병원 일정", visit ? `<div class="visit"><em>${countdown(diff(visit.date, today))}</em><strong>${esc(visit.title)}</strong></div><p>${date(visit.date)}　${visit.time}</p>` + btn("new:5", icon(9) + " 일정 추가", "soft") : "<p>다가오는 일정이 없어요.</p>" + btn("new:5", "+ 일정 추가", "soft"))}${card(4, "오늘의 복약·주사 <small>" + list.filter((r) => r.checks.includes(today)).length + " / " + list.length + "</small>", checklist(today) + (list.length ? "" : btn("new:4", "+ 복약·주사 추가", "soft")))}</div>`;
}
const titles = ["", "", "일기", "건강 기록", "복약·주사", "병원 일정"];
const fields = {
  2: {
    date: "날짜",
    mood: "오늘의 기분",
    body: "오늘의 일기",
    message: "아기에게 전하는 메시지",
    photo: "사진 또는 초음파 이미지",
  },
  3: { date: "날짜", weight: "체중 (kg)", body: "컨디션 및 증상" },
  4: {
    title: "약·영양제·주사 이름",
    time: "예정 시간",
    date: "시작일",
    end: "종료일 (비워두면 매일 반복)",
  },
  5: {
    date: "방문 날짜",
    time: "방문 시간",
    title: "병원명 또는 일정 이름",
    body: "진료 내용 및 검사 결과",
    message: "의료진에게 할 질문",
  },
};
const moods = ["행복해요", "편안해요", "그저 그래요", "불안해요", "힘들어요"];
function actions(i, r) {
  return (
    "<aside>" +
    btn("edit:" + i + ":" + r.id, "수정") +
    btn("delete:" + i + ":" + r.id, "삭제", "danger") +
    "</aside>"
  );
}
function chart() {
  let rows = data[3].slice().sort((a, b) => a.date.localeCompare(b.date)),
    v = rows.map((r) => +r.weight);
  if (!rows.length) return "";
  let min = Math.min(...v),
    max = Math.max(...v);
  let points = v.map((n, i) => [
    30 +
      540 *
        (diff(rows[i].date, rows[0].date) /
          (diff(rows.at(-1).date, rows[0].date) || 1)),
    130 - (100 * (n - min)) / (max - min || 1),
  ]);
  return `<article><h3>체중 변화 · ${min} ~ ${max} kg</h3><svg class="plot" viewBox="0 0 600 158"><polyline points="${points.join(" ")}"/>${points.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5"><title>${rows[i].date} · ${v[i]} kg</title></circle>`).join("")}</svg><div class="row">${rows[0].date}<span>${rows.at(-1).date}</span></div></article>`;
}
function records() {
  if (page === 6) return calendar();
  if (page === 1)
    return `<article><select aria-label="임신 주차" id="weeks">${fruit.map((f, i) => `<option ${i === week ? "selected" : ""} value="${i}">임신 ${i}주</option>`).join("")}</select><div class="preview"><img src="weeks/${week}.webp" alt="${week}주 아기 호두"><p>${greetings[week][0]} ♡</p></div>${growth(week)}<p>크기 비유와 발달 시기는 일반적인 예시이며 개인차가 있어요. 0~3주는 크기를 비교하지 않아요.</p></article>`;
  return (
    (page === 2 && data[2].length
      ? btn("pdf", "일기와 사진 PDF 저장", "mini")
      : "") +
    (page === 3 ? chart() : "") +
    (page === 4
      ? `<article>기록일<input aria-label="기록일" id="day" type="date" value="${day}">${sample() ? "<p>약·영양제·주사를 등록하면 체크할 수 있어요.</p>" : checklist(day)}</article><h3>등록한 복약·주사 일정</h3>`
      : "") +
    data[page]
      .slice()
      .sort((a, b) =>
        (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")),
      )
      .map(
        (r) =>
          `<article><div class="row"><b>${date(r.date)} ${esc(r.time)}</b>${actions(page, r)}</div>${page === 4 ? `<p>${esc(r.kind || "복약")} · ${r.date === r.end ? "한 번만" : "매일"}</p>` : ""}${Object.keys(
            fields[page],
          )
            .filter((k) => !["date", "time"].includes(k) && r[k])
            .map((k) =>
              k === "photo"
                ? '<img class="photo" alt="일기 사진" src="' + r.photo + '">'
                : `<p><small>${fields[page][k]}</small>${esc(r[k])}</p>`,
            )
            .join("")}${page === 2 ? babyNote(r.mood) : ""}</article>`,
      )
      .join("") +
    (data[page].length
      ? ""
      : '<article class="empty"><img src="hodu.webp" alt="">아직 기록이 없어요.</article>')
  );
}
function reply(mood) {
  return [
    "엄마가 웃을 때 저도 같이 좋아요~ 오늘의 웃음을 꼭꼭 담아 둘게요.",
    "엄마, 우리 이 포근한 순간에 조금 더 머물러요.",
    "평범한 날도 엄마랑 함께라서 제겐 특별해요.",
    "엄마, 걱정을 다 말하지 않아도 돼요. 제가 가만히 손을 잡아 드릴게요.",
    "엄마, 오늘 참 애쓰셨어요. 제 작은 두 팔로 꼭 안아 드릴게요.",
  ][moods.indexOf(mood)];
}
function babyNote(mood) {
  return `<div class="answer"><small>${esc(name)}의 답장</small>${reply(mood)}</div>`;
}
function render() {
  name = data.profile?.name || "호두";
  const diaryTitle = name + "일기";
  document.title = diaryTitle + " · 너를 만나는 280일";
  due = data.profile?.due || add(today, 137);
  age = 280 - diff(due, today);
  if (page !== 1 || week === undefined)
    week = Math.max(0, Math.min(40, Math.floor(age / 7)));
  labels = [
    "홈",
    name + "의 성장",
    diaryTitle,
    "건강 기록",
    "복약·주사",
    "병원 일정",
    "캘린더",
  ];
  $("header div").innerHTML =
    btn(
      "go:0",
      '<img src="hodu.webp" alt=""><div>' +
        esc(diaryTitle) +
        "<small>너를 만나는 280일</small></div>",
      "logo",
    ) +
    "<nav>" +
    labels
      .slice(0, 7)
      .map((t, i) =>
        btn(
          "go:" + i,
          (i === 6
            ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h1m4 0h1m-6 3h1m4 0h1"/></svg>'
            : icon(i)) +
            `<span class="fullLabel">${esc(t)}</span><span class="shortLabel">${["홈", "성장", "일기", "건강", "복약·주사", "병원", "캘린더"][i]}</span>`,
          page === i ? "active" : "",
        ),
      )
      .join("") +
    "</nav>" +
    btn("settings", icon(6) + "<span>설정</span>", "gear");
  main.innerHTML =
    `<div class="row intro"><div><div class="date">${icon(5)} ${date(today).replace("(", "").replace(")", "요일")}</div><h2>${page ? esc(labels[page]) : (data.profile ? dailyMessage(today) : greetings[week][new Date(today).getUTCDay()]) + " <u>♡</u>"}</h2></div>${page === 6 ? btn("pick:" + today, "오늘", "primary") : page === 1 ? "" : btn("new:" + (page || 2), icon(page > 2 ? 9 : 7) + (page > 2 ? titles[page] + " 추가" : "일기 쓰기"), "primary")}</div>` +
    (page ? '<div class="records">' + records() + "</div>" : home());
}
const input = (key, label, type, value, attrs = "") =>
  `<label>${label}<input name="${key}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
function openForm(title, html, submit) {
  modal.innerHTML = `<div class="row"><h2>${title}</h2>${btn("close", "닫기")}</div><form>${html}<button class="primary">저장하기</button></form>`;
  modal.showModal();
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await submit(Object.fromEntries(new FormData(e.target)));
    } catch {
      alert("입력값과 파일 형식을 확인해 주세요.");
    }
  };
}
// 기준일이나 배아 일수를 변경할 때만 재계산해 직접 수정한 예정일을 유지한다.
function settings() {
  let p = data.profile || {
    name: "호두",
    mode: "natural",
    base: add(today, -143),
    days: "5",
    due,
  };
  openForm(
    "임신 정보 설정",
    input("name", "태명", "text", p.name, 'maxlength="10" required') +
      `<label>임신 방법<select name="mode"><option value="natural">자연임신</option><option value="ivf" ${p.mode === "ivf" ? "selected" : ""}>시험관 임신</option></select></label>` +
      input(
        "base",
        '<span id="baseLabel"></span>',
        "date",
        p.base,
        'required max="' + today + '"',
      ) +
      input("days", "배아 일수", "number", p.days, 'min="1" max="7" required') +
      input(
        "due",
        "출산 예정일 (자동 계산 후 수정 가능)",
        "date",
        p.due,
        'required max="' + add(today, 280) + '"',
      ) +
      (!data.profile
        ? "<p>초기 날짜는 예시예요. 실제 날짜로 변경해 주세요.</p>"
        : ""),
    (r) => {
      r.name = r.name.trim();
      if (!r.name) return alert("태명을 입력해 주세요.");
      week = undefined;
      save({ ...data, profile: r });
    },
  );
  let f = $("form").elements;
  function calculate(update) {
    let ivf = f.mode.value === "ivf";
    $("#baseLabel").textContent = ivf ? "배아 이식일" : "마지막 생리 시작일";
    f.days.parentElement.hidden = !ivf;
    if (!ivf) f.days.value = "5";
    if (update && f.base.value && f.days.validity.valid)
      f.due.value = add(f.base.value, ivf ? 266 - Number(f.days.value) : 280);
  }
  calculate(false);
  f.mode.onchange = f.base.oninput = f.days.oninput = calculate;
  modal.insertAdjacentHTML(
    "beforeend",
    '<hr><h3>데이터 관리</h3><p>이 브라우저에만 저장돼요. 사진이 포함된 백업 파일은 안전하게 보관해 주세요.</p><div class="row">' +
      btn("backup", "JSON 백업", "soft") +
      btn("restore", "복원", "soft") +
      btn("reset", "전체 초기화", "danger") +
      '</div><input hidden id="file" type="file" accept=".json">',
  );
  $("#file").onchange = async (e) => {
    try {
      let next = JSON.parse(await e.target.files[0].text());
      if (!valid(next)) throw Error();
      if (confirm("현재 데이터를 백업 내용으로 교체할까요?")) {
        week = undefined;
        save(next, "복원했어요");
      }
    } catch {
      alert("올바른 호두일기 백업 파일을 선택해 주세요.");
    }
  };
}
async function photo(file) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 20000000
  )
    throw Error();
  let img = await createImageBitmap(file),
    c = document.createElement("canvas"),
    scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  c.width = Math.max(1, img.width * scale);
  c.height = Math.max(1, img.height * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return c.toDataURL("image/jpeg", 0.88);
}
const kinds = ["약", "영양제", "주사"];
function edit(i, id) {
  const old = data[i].find((r) => r.id === id);
  openForm(
    titles[i] + (old ? " 수정" : " 작성"),
    (i === 4
      ? `<label>종류<select name="kind">${kinds.map((k) => `<option ${k === (old?.kind || (!old && data.profile?.mode === "ivf" ? "주사" : "약")) ? "selected" : ""}>${k}</option>`).join("")}</select></label>
    <label>반복<select name="repeat"><option value="daily">매일</option><option value="once" ${old && old.date === old.end ? "selected" : ""}>한 번만</option></select></label>`
      : "") +
      Object.entries(fields[i])
        .map(([k, label]) => {
          let v =
            old?.[k] ??
            (k === "date" ? (i === 4 || page === 6 ? day : today) : "");
          if (k === "mood")
            return (
              "<label>" +
              label +
              '<select name="mood">' +
              moods
                .map(
                  (m) =>
                    "<option " +
                    (m === v ? "selected" : "") +
                    ">" +
                    m +
                    "</option>",
                )
                .join("") +
              "</select></label>"
            );
          if (k === "body" || k === "message")
            return `<label>${label}<textarea name="${k}" maxlength="10000">${esc(v)}</textarea></label>`;
          if (k === "photo")
            return (
              (v
                ? '<img class="photo" alt="첨부 사진" src="' +
                  v +
                  '"><label><input type="checkbox" name="remove"> 사진 삭제</label>'
                : "") +
              input(
                k,
                label + " (JPG, PNG, WebP · 20MB 이하)",
                "file",
                "",
                'accept="image/png,image/jpeg,image/webp"',
              )
            );
          return input(
            k,
            label,
            { weight: "number", title: "text", end: "date" }[k] || k,
            v,
            (k === "end" ? "" : "required ") +
              (k === "weight"
                ? 'min="1" max="500" step="0.1"'
                : k === "date" && i < 4
                  ? 'max="' + today + '"'
                  : 'maxlength="80"'),
          );
        })
        .join(""),
    async (r) => {
      for (let k in r) if (typeof r[k] === "string") r[k] = r[k].trim();
      if (
        r.title === "" ||
        (i === 2 &&
          !r.body &&
          !r.message &&
          !r.photo.size &&
          (!old?.photo || r.remove))
      )
        return alert("기록할 내용을 입력해 주세요.");
      if (i === 3 && data[i].some((x) => x.date === r.date && x.id !== id))
        return alert("이미 기록한 날짜예요. 기존 기록을 수정해 주세요.");
      if (i === 4) {
        if (r.repeat === "once") r.end = r.date;
        delete r.repeat;
        if (r.end && r.end < r.date) return alert("종료일을 확인해 주세요.");
        r.checks = old?.checks || [];
      }
      if (i === 2) {
        r.photo = r.photo.size
          ? await photo(r.photo)
          : r.remove
            ? ""
            : old?.photo || "";
        delete r.remove;
      }
      r.id =
        id ||
        crypto.randomUUID?.() ||
        Array.from(crypto.getRandomValues(new Uint8Array(18)), (v) =>
          v.toString(16).padStart(2, "0"),
        ).join("");
      save({ ...data, [i]: [r, ...data[i].filter((x) => x.id !== id)] });
    },
  );
  if (i === 2) {
    const mood = $("select[name=mood]");
    mood.insertAdjacentHTML("afterend", '<div id="response"></div>');
    mood.onchange = () => ($("#response").innerHTML = babyNote(mood.value));
    mood.onchange();
  }
  if (i === 4) {
    const { repeat, end } = $("form").elements;
    repeat.onchange = () => {
      end.disabled = end.parentElement.hidden = repeat.value === "once";
    };
    repeat.onchange();
  }
}
const isDate = (d) =>
  typeof d === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(d) &&
  iso(new Date(d)) === d;
// 외부에서 선택한 JSON은 저장 전에 구조와 필드 형식을 검사한다.
function valid(d) {
  const p = d.profile;
  if (
    d.version !== 1 ||
    (d.hiddenDays !== undefined &&
      (!Array.isArray(d.hiddenDays) ||
        !d.hiddenDays.every((x) => milestones.some(([n]) => n === x)))) ||
    (p !== null &&
      !(
        typeof p.name === "string" &&
        p.name.trim() &&
        p.name.length <= 10 &&
        isDate(p.due) &&
        diff(p.due, today) <= 280 &&
        isDate(p.base) &&
        ["natural", "ivf"].includes(p.mode) &&
        /^[1-7]$/.test(p.days)
      ))
  )
    return false;
  let ids = new Set();
  return [2, 3, 4, 5].every(
    (i) =>
      Array.isArray(d[i]) &&
      d[i].every((r) => {
        if (
          typeof r.id !== "string" ||
          !/^[a-f0-9-]{36}$/.test(r.id) ||
          ids.has(r.id) ||
          !isDate(r.date) ||
          !Object.keys(fields[i]).every((k) => typeof r[k] === "string")
        )
          return false;
        ids.add(r.id);
        if (i === 2)
          return (
            moods.includes(r.mood) &&
            (!r.photo ||
              /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(r.photo))
          );
        if (i === 3) return +r.weight >= 1 && +r.weight <= 500;
        return (
          r.title.trim() &&
          /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time) &&
          (i === 5 ||
            ((r.kind === undefined || kinds.includes(r.kind)) &&
              Array.isArray(r.checks) &&
              r.checks.every(isDate) &&
              (!r.end || (isDate(r.end) && r.end >= r.date))))
        );
      }),
  );
}
document.onclick = (e) => {
  let a = e.target.closest("[data-a]")?.dataset.a;
  if (!a) return;
  let [op, n, id] = a.split(":"),
    i = +n;
  switch (op) {
    case "pdf":
      exportDiary(e.target.closest("button"));
      break;
    case "hide":
    case "show":
      toggleNote(i, op === "hide");
      break;
    case "pick":
      day = n;
      render();
      if (e.target.closest(".agenda")) window.scrollTo(0, 0);
      break;
    case "month": {
      const d = new Date(day);
      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth() + i);
      if (d.getUTCFullYear() > 0 && d.getUTCFullYear() < 10000) day = iso(d);
      render();
      break;
    }
    case "go":
      page = i;
      day = today;
      render();
      window.scrollTo(0, 0);
      break;
    case "settings":
      settings();
      break;
    case "close":
      modal.close();
      break;
    case "new":
    case "edit":
      edit(i, id);
      break;
    case "delete":
      if (confirm("이 기록을 삭제할까요?"))
        save(
          { ...data, [i]: data[i].filter((r) => r.id !== id) },
          "삭제했어요",
        );
      break;
    case "demo":
      demoChecks[i] = !demoChecks[i];
      render();
      break;
    case "check": {
      let d = page ? day : today;
      save(
        {
          ...data,
          4: data[4].map((r) =>
            r.id !== n
              ? r
              : {
                  ...r,
                  checks: r.checks.includes(d)
                    ? r.checks.filter((x) => x !== d)
                    : [...r.checks, d],
                },
          ),
        },
        "복약·주사 기록을 변경했어요",
      );
      break;
    }
    case "backup": {
      let link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      link.download = "hodu-" + today + ".json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      break;
    }
    case "restore":
      $("#file").click();
      break;
    case "reset":
      if (confirm("사진을 포함한 모든 기록을 삭제할까요? 되돌릴 수 없어요.")) {
        page = 0;
        day = today;
        demoChecks = [true, false, false];
        save(empty(), "초기화했어요");
      }
      break;
  }
};
document.onchange = (e) => {
  if (e.target.id === "weeks") {
    week = +e.target.value;
    render();
  }
  if (e.target.id === "day") {
    day = e.target.value || today;
    render();
  }
};
setInterval(() => {
  if (data && !modal.open) {
    if (now() !== today) {
      today = day = now();
      week = undefined;
      render();
    } else if (!page) render();
  }
}, 60000);
