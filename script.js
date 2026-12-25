const SAVE_KEY = "arnoa-save-v1";

const RACES = {
  human: {
    id: "human",
    name: "인간",
    desc: "마나 능력을 가진 종족. 마법을 사용할 수 있다.",
    hp: 100,
    atk: 50,
    mana: 50,
  },
  beastfolk: {
    id: "beastfolk",
    name: "수인",
    desc: "강인한 신체 능력을 가진 종족. 마나를 사용하지 않는다.",
    hp: 150,
    atk: 100,
    mana: 0,
  },
};

const REGIONS = [
  { id: "elysium", name: "엘리시움", kind: "시작 지역", x: 50, y: 48, open: true },
  { id: "serenya", name: "세레냐", kind: "일반 지역", x: 28, y: 30, open: false },
  { id: "silverin", name: "실버린", kind: "일반 지역", x: 72, y: 28, open: false },
  { id: "lunares", name: "루나레스", kind: "일반 지역", x: 24, y: 68, open: false },
  { id: "tarnveil", name: "타른베일", kind: "단절된 지역", x: 76, y: 70, open: false },
  { id: "jerasein", name: "제라세인", kind: "지하도시", x: 50, y: 82, open: false },
  { id: "lirencia", name: "리렌시아", kind: "해저도시", x: 14, y: 50, open: false },
  { id: "isares", name: "이사레스", kind: "하늘도시", x: 86, y: 48, open: false },
];

const defaultState = () => ({
  screen: "title",
  raceId: null,
  guildJoined: false,
});

let state = loadState();

const screenEl = document.getElementById("screen");
const backBtn = document.getElementById("back-btn");
const resetBtn = document.getElementById("reset-btn");

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch (error) {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function go(screen, pushHistory) {
  state.screen = screen;
  saveState();
  if (pushHistory !== false) {
    history.pushState({ screen: screen }, "", "#" + screen);
  }
  render();
}

function raceInfo() {
  return state.raceId ? RACES[state.raceId] : null;
}

function statsHtml() {
  const race = raceInfo();
  if (!race) return "";
  return (
    '<div class="stats">' +
    "<span>종족: " + race.name + "</span>" +
    "<span>HP " + race.hp + "</span>" +
    "<span>공격력 " + race.atk + "</span>" +
    "<span>마나 " + race.mana + "</span>" +
    "</div>"
  );
}

function renderTitle() {
  const hasSave = Boolean(state.raceId);
  screenEl.innerHTML =
    '<section class="panel">' +
    "<h2>아르노아</h2>" +
    '<p class="story">빛과 어둠, 그리고 태초의 존재가 잠든 대륙.\n모험은 엘리시움에서 시작된다.</p>' +
    '<div class="choices">' +
    '<button class="choice-btn" data-action="new-game" type="button">새 게임</button>' +
    (hasSave
      ? '<button class="choice-btn" data-action="continue" type="button">이어하기</button>'
      : "") +
    "</div></section>";
}

function renderRace() {
  screenEl.innerHTML =
    '<section class="panel">' +
    "<h2>종족 선택</h2>" +
    '<p class="story">플레이할 종족을 고르세요.</p>' +
    '<div class="race-list">' +
    Object.values(RACES)
      .map(function (race) {
        return (
          '<button class="race-card" data-race="' + race.id + '" type="button">' +
          "<strong>" + race.name + "</strong><br />" +
          '<span class="muted">' + race.desc + "</span>" +
          '<div class="stats"><span>HP ' + race.hp + "</span><span>공격력 " + race.atk + "</span><span>마나 " + race.mana + "</span></div>" +
          "</button>"
        );
      })
      .join("") +
    "</div></section>";
}

function renderMap() {
  screenEl.innerHTML =
    '<section class="panel">' +
    "<h2>아르노아 대륙</h2>" +
    statsHtml() +
    '<p class="muted">열린 지역만 들어갈 수 있습니다. 지도 위치는 임시 배치입니다.</p>' +
    '<div class="map">' +
    REGIONS.map(function (region) {
      return (
        '<button class="region-btn ' + (region.open ? "open" : "locked") + '" data-region="' + region.id + '" type="button" style="left:' + region.x + "%;top:" + region.y + '%;">' +
        region.name + "<br />" +
        region.kind + "<br />" +
        (region.open ? "입장" : "잠김") +
        "</button>"
      );
    }).join("") +
    "</div></section>";
}

function renderElysium() {
  screenEl.innerHTML =
    '<section class="panel">' +
    "<h2>CHAPTER 1</h2>" +
    statsHtml() +
    '<p class="story">평화로운 엘리시움에 도착했다.\n이곳에는 모험가 길드가 있고, 빛의 존재가 머물던 신전이 있다.\n과거에는 다섯 지역의 대표자들이 이 신전에 모여 중요한 일을 논의하곤 했다.</p>' +
    '<div class="place-list">' +
    '<button class="choice-btn" data-action="guild" type="button">모험가 길드</button>' +
    '<button class="choice-btn" data-action="temple" type="button">엘리시움 신전</button>' +
    '<button class="choice-btn" data-action="map" type="button">대륙 지도 보기</button>' +
    "</div></section>";
}

function renderGuild() {
  const joined = state.guildJoined;
  screenEl.innerHTML =
    '<section class="panel">' +
    "<h2>엘리시움 모험가 길드</h2>" +
    statsHtml() +
    '<p class="story">' +
    (joined
      ? "길드에 가입했다.\n첫 의뢰의 내용은 아직 정해지지 않았다."
      : "모험가 길드에 도착했다.\n모험을 시작하려면 먼저 길드에 가입해야 한다.") +
    "</p>" +
    '<div class="choices">' +
    (joined
      ? ""
      : '<button class="choice-btn" data-action="join-guild" type="button">길드에 가입한다</button>') +
    '<button class="choice-btn" data-action="elysium" type="button">엘리시움으로 돌아간다</button>' +
    "</div></section>";
}

function renderTemple() {
  screenEl.innerHTML =
    '<section class="panel">' +
    "<h2>엘리시움 신전</h2>" +
    statsHtml() +
    '<p class="story">신전 앞에 도착했다.\n지금은 들어갈 수 없다.\n신전에 들어가려면 제라세인에서 타른베일과 신전의 과거에 관한 진실을 알아야 한다.</p>' +
    '<div class="choices">' +
    '<button class="choice-btn" data-action="elysium" type="button">엘리시움으로 돌아간다</button>' +
    "</div></section>";
}

function renderLocked(region) {
  screenEl.innerHTML =
    '<section class="panel">' +
    "<h2>" + region.name + "</h2>" +
    '<p class="story">아직 갈 수 없는 지역이다.\n구분: ' + region.kind + '\n이 지역의 이야기는 아직 열리지 않았다.</p>' +
    '<div class="choices">' +
    '<button class="choice-btn" data-action="map" type="button">지도로 돌아간다</button>' +
    "</div></section>";
}

function render() {
  backBtn.style.visibility = state.screen === "title" ? "hidden" : "visible";

  if (state.screen === "title") renderTitle();
  else if (state.screen === "race") renderRace();
  else if (state.screen === "map") renderMap();
  else if (state.screen === "elysium") renderElysium();
  else if (state.screen === "guild") renderGuild();
  else if (state.screen === "temple") renderTemple();
  else if (state.screen.indexOf("locked:") === 0) {
    const region = REGIONS.find(function (item) {
      return item.id === state.screen.slice(7);
    });
    renderLocked(region || { name: "알 수 없는 지역", kind: "" });
  } else {
    renderTitle();
  }
}

screenEl.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action === "new-game") {
    state = defaultState();
    go("race");
    return;
  }

  if (button.dataset.action === "continue") {
    go(state.raceId ? "map" : "race");
    return;
  }

  if (button.dataset.race) {
    state.raceId = button.dataset.race;
    go("map");
    return;
  }

  if (button.dataset.region) {
    const region = REGIONS.find(function (item) {
      return item.id === button.dataset.region;
    });
    if (!region) return;
    if (region.open) go("elysium");
    else go("locked:" + region.id);
    return;
  }

  if (button.dataset.action === "guild") go("guild");
  if (button.dataset.action === "temple") go("temple");
  if (button.dataset.action === "map") go("map");
  if (button.dataset.action === "elysium") go("elysium");

  if (button.dataset.action === "join-guild") {
    state.guildJoined = true;
    saveState();
    render();
  }
});

backBtn.addEventListener("click", function () {
  if (state.screen === "title") return;
  history.back();
});

resetBtn.addEventListener("click", function () {
  const ok = window.confirm("처음부터 다시 시작할까요?");
  if (!ok) return;
  localStorage.removeItem(SAVE_KEY);
  state = defaultState();
  history.replaceState({ screen: "title" }, "", "#title");
  render();
});

window.addEventListener("popstate", function (event) {
  const screen = event.state && event.state.screen ? event.state.screen : "title";
  state.screen = screen;
  saveState();
  render();
});

history.replaceState({ screen: state.screen }, "", "#" + state.screen);
render();
