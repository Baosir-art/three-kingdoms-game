/* 遊戲主流程：推進事件、結算四維、判定結局 */
(function () {
  var STAT_KEYS = ["army", "people", "food", "prestige"];

  var state = createEmptyState();
  var saveSeq = 0;
  var saveCommit = false;
  var completedRun = null;

  function createEmptyState() {
    return {
      factionId: null,
      scenario: null,
      stats: { army: 50, people: 50, food: 50, prestige: 50 },
      flags: [],
      roster: [],
      historyIds: [],
      currentEvent: null,
      turnCount: 0,
      ending: null,
      period: 0,
      entryResolved: {},
      pendingBios: [],
      seenBios: [],
      fallen: [],
      resumeEventId: "",
      sceneAtId: "",
      insertUsed: {},
      control: {},
      here: "",
      mood: null,
      notices: [],
      seenStages: [],
      xinyeSacked: false,
      xinyeHeld: false,
      decoyLeader: "",
      lordName: "",
      anminPoints: 0,
      beizhanPoints: 0,
      pendingToasts: [],
      pendingEndingId: "",
      deferEndingId: "",
      beatHostId: ""
    };
  }

  function chapterWords(n) {
    var digit = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    if (n <= 0) return "第一章";
    if (n < 10) return "第" + digit[n] + "章";
    if (n === 10) return "第十章";
    if (n < 20) return "第十" + digit[n - 10] + "章";
    return "第" + n + "章";
  }

  function chapterIndex() {
    var at = state.seenStages.indexOf(state.period);
    if (at !== -1) return at + 1;
    return state.seenStages.length || 1;
  }

  var ADVISORS = ["諸葛亮", "龐統", "徐庶", "法正", "司馬徽", "李鐵", "胡三"];
  var CORE_GENERALS = ["關羽", "張飛", "趙雲"];

  function countNames(list, names) {
    var n = 0;
    for (var i = 0; i < names.length; i++) {
      if (list.indexOf(names[i]) !== -1) n += 1;
    }
    return n;
  }

  function advisorCount() {
    return countNames(state.roster, ADVISORS);
  }

  function personRole(name) {
    var bios = (state.scenario && state.scenario.bios) || {};
    var info = bios[name] || {};
    return info.role || "";
  }

  var WARRIOR_ORDER = ["關羽", "趙雲", "周倉", "張遼", "徐晃", "沙摩柯", "阿海", "周瑜"];

  function livingWarriorExcept(name) {
    var i;
    for (i = 0; i < WARRIOR_ORDER.length; i++) {
      var who = WARRIOR_ORDER[i];
      if (who === name) continue;
      if (living(who) && personRole(who) === "武將") return who;
    }
    var roster = state.roster || [];
    for (i = 0; i < roster.length; i++) {
      if (roster[i] !== name && living(roster[i]) && personRole(roster[i]) === "武將") return roster[i];
    }
    return "";
  }

  function copyChoice(choice) {
    var next = {};
    var key;
    for (key in choice) {
      if (Object.prototype.hasOwnProperty.call(choice, key)) next[key] = choice[key];
    }
    if (choice.removeRoster) next.removeRoster = choice.removeRoster.slice();
    if (choice.addRoster) next.addRoster = choice.addRoster.slice();
    if (choice.setFlags) next.setFlags = choice.setFlags.slice();
    return next;
  }

  function renameDecoy(text) {
    if (!text || !state.decoyLeader || state.decoyLeader === "張飛") return text;
    return String(text).split("張飛").join(state.decoyLeader);
  }

  function decoyName(name) {
    if (name === "張飛" && state.decoyLeader && state.decoyLeader !== "張飛") return state.decoyLeader;
    return name;
  }

  function coreDeadCount() {
    return countNames(state.fallen, CORE_GENERALS);
  }

  /* 讀取開局數值；劇本沒寫的項目以 50 計算。 */
  function createStats(initial) {
    var source = initial || {};
    var stats = {};
    for (var i = 0; i < STAT_KEYS.length; i++) {
      var key = STAT_KEYS[i];
      stats[key] = typeof source[key] === "number" && isFinite(source[key]) ? source[key] : 50;
    }
    return stats;
  }

  function copyStats(stats) {
    return {
      army: stats.army,
      people: stats.people,
      food: stats.food,
      prestige: stats.prestige
    };
  }

  function copyMap(source) {
    var copy = {};
    if (!source) return copy;
    for (var key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) copy[key] = source[key];
    }
    return copy;
  }

  function copyBios(list) {
    var copy = [];
    if (!list) return copy;
    for (var i = 0; i < list.length; i++) {
      if (list[i]) copy.push({
        name: list[i].name,
        birthplace: list[i].birthplace,
        background: list[i].background,
        personality: list[i].personality,
        role: list[i].role || "",
        portrait: list[i].portrait || "",
        reason: list[i].reason || ""
      });
    }
    return copy;
  }

  /* 冇寫兵力上限嘅劇本，仍然用 100 做爆表線。 */
  function armyLimit() {
    var scale = state.scenario && state.scenario.armyScale;
    if (scale && typeof scale.max === "number" && isFinite(scale.max)) return scale.max;
    return 100;
  }

  function periodName() {
    var periods = state.scenario && state.scenario.periods;
    if (!periods) return "";
    for (var i = 0; i < periods.length; i++) {
      if (periods[i] && periods[i].stage === state.period) {
        if (periods[i].heldName && hasAllFlags(["held_xinye"])) return periods[i].heldName;
        if (periods[i].byAdvisor) {
          var present = [];
          var n;
          for (n = 0; n < ADVISORS.length; n++) {
            if (living(ADVISORS[n])) present.push(ADVISORS[n]);
          }
          if (present.length === 1 && periods[i].byAdvisor[present[0]]) return periods[i].byAdvisor[present[0]];
          if (present.length > 1 && periods[i].manyName) return periods[i].manyName;
        }
        return periods[i].name || "";
      }
    }
    return "";
  }

  function hasAllFlags(required) {
    if (!required || !required.length) return true;
    for (var i = 0; i < required.length; i++) {
      if (state.flags.indexOf(required[i]) === -1) return false;
    }
    return true;
  }

  function findEventById(eventId) {
    if (!eventId || !state.scenario) return null;
    var lists = [state.scenario.events || [], state.scenario.insertEvents || [], state.scenario.scriptBeats || []];
    for (var n = 0; n < lists.length; n++) {
      var events = lists[n];
      for (var i = 0; i < events.length; i++) {
        if (events[i] && events[i].id === eventId) return events[i];
      }
    }
    return null;
  }

  /* 開局優先取第一個 stage 為 1、且旗標已滿足的事件。 */
  function pickStartEvent(events) {
    for (var i = 0; i < events.length; i++) {
      if (events[i] && events[i].stage === 1 && hasAllFlags(events[i].requireFlags)) {
        return events[i];
      }
    }
    return events[0] || null;
  }

  /* 主線接不上時，在尚未走過、且旗標已滿足的事件中，取 stage 最小的一個。 */
  function pickFallbackEvent() {
    var events = state.scenario.events || [];
    var best = null;
    var bestStage = 0;
    for (var i = 0; i < events.length; i++) {
      var event = events[i];
      if (!event || !event.id) continue;
      if (state.historyIds.indexOf(event.id) !== -1) continue;
      if (!hasAllFlags(event.requireFlags)) continue;
      var stage = typeof event.stage === "number" ? event.stage : 999;
      if (!best || stage < bestStage) {
        best = event;
        bestStage = stage;
      }
    }
    return best;
  }

  function nextPeriodStart() {
    var periods = state.scenario && state.scenario.periods;
    if (!periods) return null;
    var stage = state.currentEvent && typeof state.currentEvent.stage === "number"
      ? state.currentEvent.stage
      : state.period;
    for (var i = 0; i < periods.length; i++) {
      if (!periods[i] || typeof periods[i].stage !== "number" || periods[i].stage <= stage) continue;
      var event = findEventById(periods[i].startEventId);
      if (event && hasAllFlags(event.requireFlags)) return event;
    }
    return null;
  }

  function applyEffect(effect) {
    var source = effect || {};
    for (var i = 0; i < STAT_KEYS.length; i++) {
      var key = STAT_KEYS[i];
      var delta = source[key];
      if (typeof delta !== "number" || !isFinite(delta)) delta = 0;
      state.stats[key] += delta;
    }
  }

  /* 見底先完局。見頂（100 或兵力危機線）唔再回傳 *_100。順序係軍隊、民心、糧草、威望。 */
  function findBurstStat() {
    for (var i = 0; i < STAT_KEYS.length; i++) {
      var key = STAT_KEYS[i];
      if (state.stats[key] <= 0) return key + "_0";
    }
    return null;
  }

  function clampStats() {
    var highArmy = armyLimit();
    if (state.stats.army < 0) state.stats.army = 0;
    if (state.stats.army > highArmy) state.stats.army = highArmy;
    var keys = ["people", "food", "prestige"];
    for (var i = 0; i < keys.length; i++) {
      if (state.stats[keys[i]] < 0) state.stats[keys[i]] = 0;
      if (state.stats[keys[i]] > 100) state.stats[keys[i]] = 100;
    }
  }

  function hasAnyFlag(list) {
    if (!list || !list.length) return false;
    for (var i = 0; i < list.length; i++) {
      if (state.flags.indexOf(list[i]) !== -1) return true;
    }
    return false;
  }

  function removeFlags(list) {
    if (!list || !list.length) return;
    state.flags = state.flags.filter(function (flag) {
      return list.indexOf(flag) === -1;
    });
  }

  function pushToast(text) {
    if (!text) return;
    if (!state.pendingToasts) state.pendingToasts = [];
    state.pendingToasts.push(text);
  }

  function pushNotice(note) {
    if (!note) return;
    state.notices.push(note);
  }

  var DEAD_FEI_WARLORD_DESC = "東南那一路向曹操引開過，你佔住江陵同武陵。沙摩柯嘅人若仍在，亦跟住你。曹操後路一斷就崩，周瑜喺江上收成。東吳同你翻臉。你守住西南，城還在，刀還在，兄弟已不在。";

  /* 首次解鎖先用呢批敘事句。稱號做副行，按鈕仍係「知道」。 */
  var ACHIEVEMENT_POPUP = {
    liubei_east_wind: {
      title: "借東風火攻破曹",
      epithet: "借刀放火界KOL",
      body: "火船過後，這筆已記入圖鑑。泥路還在前面，尚未到收兵的時候。"
    },
    liubei_raid: {
      title: "赤壁奇襲大勝",
      epithet: "正經仗唔打，專做偷米老鼠",
      body: "烏林一亂，這筆已記入圖鑑。殘軍若走華容，你還要不要追，就在此刻。"
    },
    liubei_true: {
      title: "江面未分勝負",
      epithet: "踢完半場當完場，自己吹雞收工",
      body: "火光停了，兩邊都未追盡。這筆已記入圖鑑。江夏還要守，帳未散，仗亦未完。"
    },
    liubei_city_true: {
      title: "帶城未分勝負",
      epithet: "兩座城都未穿，半場仲吹唔成雞",
      body: "火光停了，兩邊都未追盡。新野同江夏都還在。這筆已記入圖鑑。下半場，才剛要開始。"
    },
    liubei_warlord: {
      title: "西南軍閥",
      epithet: "仁義道德派完街坊，轉頭西南做土皇帝",
      body: "江陵城頭已是你的旗。這筆已記入圖鑑。盟已經沒有，天亮之後的門同糧，要你自己排。"
    },
    liubei_lied_brother: {
      title: "兄弟唔認",
      epithet: "十萬人作餌，細佬最後一個知",
      body: "城是你的，帳裡卻空出一截。這筆已記入圖鑑。東吳在外，細佬在城，兩頭都要面對。"
    },
    liubei_wuxi_grudge: {
      title: "五溪記仇",
      epithet: "趁山洪搶倉，五溪過後記仇",
      body: "江陵你守住，武陵卻不再歸你。這筆已記入圖鑑。山界那一側未合，東吳又到了城外。"
    }
  };

  var ACHIEVEMENT_PAIRS = {
    "liubei_east_wind+liubei_city_fire": {
      title: "借東風火攻破曹",
      epithet: "借刀放火界KOL",
      epithetExtra: "城還在，江上照樣做借刀放火界KOL",
      body: "江上已破曹軍，新野的城門亦還在。圖鑑記下「借東風火攻破曹」，亦記下「帶城破曹」。華容那一截，還要你自己決定。"
    },
    "liubei_raid+liubei_city_raid": {
      title: "赤壁奇襲大勝",
      epithet: "正經仗唔打，專做偷米老鼠",
      epithetExtra: "個竇都未穿，半夜先去偷人飯盒",
      body: "夜襲收了這一仗，新野仍在。圖鑑記下「赤壁奇襲大勝」，亦記下「帶城夜襲」。華容小道還在前面。"
    }
  };

  function copyEndingRecord(ending) {
    var copy = {};
    var key;
    if (!ending) return copy;
    for (key in ending) {
      if (Object.prototype.hasOwnProperty.call(ending, key)) copy[key] = ending[key];
    }
    return copy;
  }

  function endingWithoutNames(ending, names) {
    var copy = copyEndingRecord(ending);
    var add = ending && ending.addRoster ? ending.addRoster : [];
    var next = [];
    var i;
    for (i = 0; i < add.length; i++) {
      if (names.indexOf(add[i]) === -1) next.push(add[i]);
    }
    copy.addRoster = next;
    return copy;
  }

  /* 續篇入場只解鎖圖鑑，唔完局，亦唔執行結局上的 setHere。回傳首次先解到嘅卡。 */
  function unlockWithoutFinish(endingId, descOverride) {
    var ending = findStoryEnding(endingId);
    if (!ending || !window.GameStorage || typeof window.GameStorage.unlockEnding !== "function") return null;
    var payload = ending;
    if (descOverride) {
      payload = copyEndingRecord(ending);
      payload.desc = descOverride;
    }
    var first = false;
    try {
      first = window.GameStorage.unlockEnding(state.factionId, payload, payload.category || payload.type || "path") === true;
    } catch (err) {
      return null;
    }
    if (!first) return null;
    return { id: endingId, ending: payload };
  }

  function pushFresh(list, endingId, descOverride) {
    var fresh = unlockWithoutFinish(endingId, descOverride);
    if (fresh) list.push(fresh);
  }

  function achievementNotice(fresh) {
    if (!fresh || !fresh.length) return null;
    var pairKey = fresh.length === 2 ? fresh[0].id + "+" + fresh[1].id : "";
    var pair = pairKey && ACHIEVEMENT_PAIRS[pairKey];
    if (pair) {
      return {
        kind: "achievement",
        kicker: "解鎖成就",
        title: pair.title,
        epithet: pair.epithet,
        epithetExtra: pair.epithetExtra || "",
        body: pair.body
      };
    }
    var one = fresh[0];
    var card = ACHIEVEMENT_POPUP[one.id];
    var ending = one.ending || {};
    if (!card) {
      card = {
        title: ending.title || "",
        epithet: ending.epithet || "",
        body: ending.desc || ""
      };
    }
    return {
      kind: "achievement",
      kicker: "解鎖成就",
      title: card.title,
      epithet: card.epithet || "",
      epithetExtra: "",
      body: card.body
    };
  }

  function unlockChibiCards(fire) {
    var fresh = [];
    var held = hasFlag("held_xinye");
    if (fire) {
      pushFresh(fresh, "liubei_east_wind");
      if (held) pushFresh(fresh, "liubei_city_fire");
    } else {
      pushFresh(fresh, "liubei_raid");
      if (held) pushFresh(fresh, "liubei_city_raid");
    }
    return achievementNotice(fresh);
  }

  function applyRosterAndMap(ending) {
    if (!ending) return;
    var remove = [];
    var rawRemove = ending.removeRoster || [];
    var i;
    for (i = 0; i < rawRemove.length; i++) remove.push(decoyName(rawRemove[i]));
    var rules = ending.removeIfFlags || [];
    for (i = 0; i < rules.length; i++) {
      if (!rules[i] || !hasAllFlags(rules[i].flags)) continue;
      var names = rules[i].names || [];
      var n;
      for (n = 0; n < names.length; n++) remove.push(decoyName(names[n]));
    }
    var add = [];
    var rawAdd = ending.addRoster || [];
    for (i = 0; i < rawAdd.length; i++) {
      var adding = decoyName(rawAdd[i]);
      if (remove.indexOf(adding) === -1) add.push(adding);
    }
    if (add.length || remove.length) changeRoster(add, remove);
    if (ending.setControl) applyControl(ending.setControl);
  }

  function rageAtFeiOrZhao() {
    var i;
    for (i = 0; i < state.flags.length; i++) {
      var name = state.flags[i];
      if (name.indexOf("rage_die_") !== 0) continue;
      if (name.slice(-4) === "_fei" || name.slice(-5) === "_zhao") return true;
    }
    return false;
  }

  function markFollowupOnce(key) {
    if (state.entryResolved[key]) return false;
    state.entryResolved[key] = "done";
    return true;
  }

  function onFollowupEntry(event) {
    if (!event) return null;
    var fresh = [];
    if (event.id === "p14_order" && markFollowupOnce("follow_p14_order")) {
      addFlags(["entered_huarong"]);
      if (hasFlag("claimed_fire")) {
        pushFresh(fresh, "liubei_east_wind");
        if (hasFlag("held_xinye")) pushFresh(fresh, "liubei_city_fire");
      } else if (hasFlag("claimed_raid")) {
        pushFresh(fresh, "liubei_raid");
        if (hasFlag("held_xinye")) pushFresh(fresh, "liubei_city_raid");
      }
    }
    if (event.id === "p15_ash" && markFollowupOnce("follow_p15_ash")) {
      addFlags(["entered_stalemate"]);
      state.here = "jiangxia";
      pushFresh(fresh, hasFlag("held_xinye") ? "liubei_city_true" : "liubei_true");
    }
    if (event.id === "p16_dawn" && markFollowupOnce("follow_p16_dawn")) {
      addFlags(["entered_jl_rift"]);
      if (hasFlag("robbed_tribe")) {
        pushFresh(fresh, "liubei_wuxi_grudge");
        var grudge = findStoryEnding("liubei_wuxi_grudge");
        if (grudge) applyRosterAndMap(grudge);
      } else if (!living("張飛")) {
        pushFresh(fresh, "liubei_warlord", DEAD_FEI_WARLORD_DESC);
        var deadWar = findStoryEnding("liubei_warlord");
        if (deadWar) applyRosterAndMap(endingWithoutNames(deadWar, ["張飛"]));
      } else {
        var prior = resolveEnding(findStoryEnding("liubei_warlord"));
        if (prior) {
          pushFresh(fresh, prior.id);
          applyRosterAndMap(prior);
        }
      }
      if (hasFlag("lied_to_people") && living("張飛")) addFlags(["fei_estranged"]);
    }
    return achievementNotice(fresh);
  }

  function unlockCatalog(key) {
    var ending = state.scenario && state.scenario.extremeEndings && state.scenario.extremeEndings[key];
    if (!ending || !window.GameStorage || typeof window.GameStorage.unlockEnding !== "function") return;
    try {
      window.GameStorage.unlockEnding(state.factionId, ending, ending.category || "glory");
    } catch (err) {
      return;
    }
  }

  function pressureOn(key) {
    return state.flags.indexOf("pressure_" + key) !== -1 && state.stats[key] >= 80;
  }

  function refreshHoldReady() {
    if (!state.scenario || state.scenario.id !== "liubei") return;
    if (state.flags.indexOf("xinye_hold_ready") !== -1) return;
    var keys = ["xinye_anmin", "xinye_qingxian", "xinye_beizhan", "xinye_zhengjun"];
    var n = 0;
    var i;
    for (i = 0; i < keys.length; i++) {
      if (state.flags.indexOf(keys[i]) !== -1) n += 1;
    }
    if (n === 4 || (n >= 3 && state.stats.people >= 60 && state.stats.food >= 45)) {
      addFlags(["xinye_hold_ready"]);
    }
  }

  function applyPolicy(choice) {
    if (!choice || !choice.policy || !state.scenario || state.scenario.id !== "liubei") return;
    var policy = choice.policy;
    if (policy.track === "anmin" && typeof policy.delta === "number") {
      state.anminPoints = Math.max(0, (state.anminPoints || 0) + policy.delta);
      if (state.anminPoints >= 2) addFlags(["xinye_anmin"]);
    }
    if (policy.track === "beizhan" && typeof policy.delta === "number") {
      state.beizhanPoints = Math.max(0, (state.beizhanPoints || 0) + policy.delta);
      if (state.beizhanPoints >= 2) addFlags(["xinye_beizhan"]);
    }
    if (policy.track === "qingxian" && policy.done) {
      addFlags(["xinye_qingxian"]);
      if (policy.declare) addFlags(["xinye_declare_hold"]);
    }
    if (policy.track === "zhengjun" && policy.done) addFlags(["xinye_zhengjun"]);
    refreshHoldReady();
  }

  function warnText(key) {
    if (key === "people") return "民心將滿。街坊越聚越多，糧會開始吃緊。";
    if (key === "food") return "糧草將滿。倉越滿，敵我都越會盯住你嘅米。";
    if (key === "prestige") return "威望將滿。個名越響，風就越大。";
    return "";
  }

  function peakNotice(key) {
    if (!state.scenario || state.scenario.id !== "liubei") {
      var ending = state.scenario && state.scenario.extremeEndings && state.scenario.extremeEndings[key + "_100"];
      return {
        kind: "peak",
        kicker: "滿檔",
        title: ending && ending.title ? ending.title : "",
        body: ending && ending.desc ? ending.desc : ""
      };
    }
    var book = {
      people: {
        title: "百姓擁你",
        body: "逃難嘅人都肯叫你一聲使君。未到赤壁，呢份人心已經係本錢。只係張口都要米，往後每行一步，糧都會更緊。"
      },
      food: {
        title: "糧足可戰",
        body: "倉已經滿到可以開船。聯軍會望住你嘅米，敵軍亦會。倉越滿，就越要守。"
      },
      prestige: {
        title: "威名過江",
        body: "個名已經過江。孫權肯見你，曹操亦會多派探子。樹大，風就大；再揀強硬，代價就更重。"
      }
    };
    var line = book[key] || { title: "", body: "" };
    return { kind: "peak", kicker: "滿檔", title: line.title, body: line.body };
  }

  function noteThresholds() {
    var keys = ["people", "food", "prestige"];
    var i;
    for (i = 0; i < keys.length; i++) {
      var key = keys[i];
      var value = state.stats[key];
      if (value < 80 && state.flags.indexOf("pressure_" + key) !== -1) {
        removeFlags(["pressure_" + key]);
      }
      if (state.scenario && state.scenario.id === "liubei" && value >= 80 && state.flags.indexOf("warn_" + key + "_80") === -1) {
        addFlags(["warn_" + key + "_80"]);
        pushToast(warnText(key));
      }
      if (value >= 100) {
        var seenPeak = state.flags.indexOf("peak_" + key) !== -1;
        var pressing = state.flags.indexOf("pressure_" + key) !== -1;
        var liubei = state.scenario && state.scenario.id === "liubei";
        var reopen = liubei && seenPeak && !pressing;
        if (!seenPeak || reopen) {
          addFlags(["peak_" + key]);
          if (liubei) {
            addFlags(["pressure_" + key]);
            if (key === "food" && state.flags.indexOf("peak_food_raid_done") === -1) addFlags(["peak_food_raid_pending"]);
            if (key === "prestige" && state.flags.indexOf("peak_prestige_pressure_done") === -1) addFlags(["peak_prestige_pressure_pending"]);
          }
          pushNotice(peakNotice(key));
          if (!seenPeak) unlockCatalog(key + "_100");
        }
      }
    }
    refreshHoldReady();
  }

  function eventDrawsFoodRisk(event) {
    if (!event || event.id === "crisis_pay") return false;
    if (event.insert) return true;
    return event.special === "attack";
  }

  function applyFoodRaid(choice) {
    if (!state.scenario || state.scenario.id !== "liubei") return;
    if (!pressureOn("food")) return;
    if (state.flags.indexOf("peak_food_raid_pending") === -1) return;
    if (state.flags.indexOf("peak_food_raid_done") !== -1) return;
    if (!eventDrawsFoodRisk(state.currentEvent)) return;
    removeFlags(["peak_food_raid_pending"]);
    addFlags(["peak_food_raid_done"]);
    if (choice && choice.guardGranary) return;
    state.stats.food -= 3;
  }

  function applyPrestigePressure(choice) {
    if (!state.scenario || state.scenario.id !== "liubei") return;
    if (!pressureOn("prestige")) return;
    if (state.flags.indexOf("peak_prestige_pressure_pending") === -1) return;
    if (state.flags.indexOf("peak_prestige_pressure_done") !== -1) return;
    var event = state.currentEvent;
    if (!event || (event.face !== "cao" && event.face !== "sun")) return;
    if (!choice || (choice.hardLine !== "people" && choice.hardLine !== "food")) return;
    state.stats[choice.hardLine] -= 2;
    removeFlags(["peak_prestige_pressure_pending"]);
    addFlags(["peak_prestige_pressure_done"]);
  }

  function shouldArmyCrisis() {
    if (!state.scenario || state.scenario.id !== "liubei") return false;
    if (state.stats.army < 80000) return false;
    if (state.flags.indexOf("army_crisis_resolved") !== -1) return false;
    if (state.currentEvent && state.currentEvent.id === "crisis_pay") return false;
    return true;
  }

  function chargeChapterFood() {
    if (!state.scenario || state.scenario.id !== "liubei") return false;
    var unpaid = state.flags.indexOf("army_unpaid_risk") !== -1;
    if (pressureOn("people")) state.stats.food -= 2;
    if (unpaid) {
      state.stats.food -= 8;
      removeFlags(["army_unpaid_risk"]);
      addFlags(["army_unpaid_risk_done"]);
    }
    if (unpaid && state.stats.food <= 0) {
      clampStats();
      var broke = (state.scenario.extremeEndings || {}).army_100;
      finishEnding(broke, (broke && broke.category) || "death");
      return true;
    }
    if (state.stats.food <= 0) {
      clampStats();
      var starved = (state.scenario.extremeEndings || {}).food_0;
      finishEnding(starved, (starved && starved.category) || "death");
      return true;
    }
    clampStats();
    return false;
  }

  function zhugeNearMiss() {
    var people = state.stats.people;
    var prestige = state.stats.prestige;
    if (people >= 55 && people <= 59 && prestige >= 55) return true;
    if (prestige >= 50 && prestige <= 54 && people >= 60) return true;
    return false;
  }

  function livingAdvisorName() {
    var order = ["龐統", "徐庶", "司馬徽", "法正", "李鐵", "胡三", "諸葛亮"];
    var i;
    for (i = 0; i < order.length; i++) {
      if (living(order[i])) return order[i];
    }
    return "";
  }

  function reopenZhuge() {
    if (state.entryResolved) delete state.entryResolved.p2_visits;
    removeFlags(["zhuge_refused"]);
  }

  function pushAfterLine(choice) {
    if (state.ending || !choice || !choice.afterLine || !choice.afterLine.text) return;
    var who = choice.afterLine.who || "";
    if (state.currentEvent && state.currentEvent.id === "p3_after" && living("諸葛亮")) who = "諸葛亮";
    pushNotice({
      kind: "line",
      kicker: who,
      title: who,
      body: choice.afterLine.text
    });
  }

  function pushHoldNote() {
    return;
  }

  function jiangdongNow() {
    if (state.period >= 8) return true;
    return state.here === "chaisang" || state.here === "chibi" || state.here === "jianye";
  }

  function copyControl(source) {
    var copy = {};
    if (!source) return copy;
    for (var key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) copy[key] = source[key];
    }
    return copy;
  }

  function initialControl(scenario) {
    var map = {};
    var regions = scenario && scenario.mapRegions ? scenario.mapRegions : [];
    for (var i = 0; i < regions.length; i++) {
      if (regions[i] && regions[i].id) map[regions[i].id] = regions[i].owner || "";
    }
    return map;
  }

  function applyControl(next) {
    if (!next) return;
    for (var key in next) {
      if (!Object.prototype.hasOwnProperty.call(next, key) || !next[key]) continue;
      if (key === "xinye" && next[key] === "cao" && state.control.xinye === "liubei") noteXinyeSacked();
      if (next[key] === "liubei" && state.control[key] !== "liubei") noteOccupied(key);
      state.control[key] = next[key];
    }
  }

  function regionName(id) {
    var regions = state.scenario && state.scenario.mapRegions ? state.scenario.mapRegions : [];
    var i;
    for (i = 0; i < regions.length; i++) {
      if (regions[i] && regions[i].id === id) return regions[i].name || id;
    }
    return id;
  }

  function noteOccupied(id) {
    var name = regionName(id);
    state.notices.push({
      kind: "occupy",
      kicker: "佔領地方",
      title: name,
      body: "劉備而家佔領咗" + name + "。"
    });
  }

  function rememberPeople(names) {
    if (!names || !names.length) return;
    if (!window.GameStorage || typeof window.GameStorage.unlockPeople !== "function") return;
    try {
      window.GameStorage.unlockPeople(names);
    } catch (err) {
      return;
    }
  }

  /* 主公徽章跟時期所在城；事件寫明 setHere 就以該城為準。 */
  function placeLord(event) {
    if (!event) return;
    var periods = state.scenario && state.scenario.periods ? state.scenario.periods : [];
    var spot = "";
    for (var i = 0; i < periods.length; i++) {
      if (periods[i] && periods[i].stage === event.stage && periods[i].here) spot = periods[i].here;
    }
    if (spot) state.here = spot;
    if (event.setHere) state.here = event.setHere;
  }

  function personUnavailable(name) {
    if (!name) return false;
    return state.roster.indexOf(name) !== -1 || state.fallen.indexOf(name) !== -1;
  }

  function living(name) {
    return !!name && state.roster.indexOf(name) !== -1;
  }

  /* 派出未歸帳：唔算戰死。只限正路第 5–10 章。 */
  function zhugeRearActive() {
    if (state.fallen.indexOf("諸葛亮") !== -1) return false;
    if (!hasFlag("zhuge_rear") || hasFlag("zhuge_returned")) return false;
    var stage = state.currentEvent && typeof state.currentEvent.stage === "number"
      ? state.currentEvent.stage
      : state.period;
    return stage >= 5 && stage <= 10;
  }

  function lockDispatched(choice) {
    var merged = copyChoice(choice);
    merged.text = "孔明已派出，呢招冇咗";
    merged.locked = true;
    merged.effect = {};
    merged.setFlags = [];
    merged.nextEventId = null;
    merged.addRoster = [];
    merged.removeRoster = [];
    merged.endingId = null;
    merged.hold = null;
    merged.setControl = null;
    merged.deathChance = 0;
    merged.deathTarget = "";
    merged.deathBattle = "";
    merged.deathNext = "";
    merged.deathHoldNext = "";
    merged.ifGone = null;
    merged.afterLine = null;
    return merged;
  }

  /* 歸帳唔走 addRoster，避免「諸葛亮 加入」同新班底卡。 */
  function rejoinSilent(name) {
    if (!name || state.fallen.indexOf(name) !== -1) return;
    if (state.roster.indexOf(name) === -1) state.roster.push(name);
  }

  /* 人唔喺班底，換成另一條選項。戰死唔會再顯示成「已喺營」。 */
  function overlayGone(choice, alt) {
    var merged = {};
    var key;
    for (key in choice) {
      if (Object.prototype.hasOwnProperty.call(choice, key) && key !== "fallback" && key !== "ifGone") {
        merged[key] = choice[key];
      }
    }
    merged.text = alt.text || choice.text;
    if (alt.effect) merged.effect = alt.effect;
    merged.setFlags = alt.setFlags || [];
    if (Object.prototype.hasOwnProperty.call(alt, "nextEventId")) merged.nextEventId = alt.nextEventId;
    merged.addRoster = alt.addRoster || [];
    merged.removeRoster = alt.removeRoster || [];
    merged.recruit = alt.recruit || null;
    merged.need = alt.need || "";
    merged.ifGone = alt.ifGone || null;
    merged.hold = alt.hold || null;
    merged.endingId = alt.endingId || null;
    if (alt.setControl) merged.setControl = alt.setControl;
    merged.deathChance = 0;
    merged.deathTarget = "";
    merged.deathBattle = "";
    merged.deathNext = "";
    merged.deathHoldNext = "";
    if (alt.death && alt.death.name) {
      merged.deathChance = typeof alt.death.chance === "number" ? alt.death.chance : 0.1;
      merged.deathTarget = alt.death.name;
      merged.deathBattle = alt.death.battle || "";
      merged.deathNext = alt.death.next || "";
      merged.deathHoldNext = alt.death.holdNext || "";
    }
    merged.policy = alt.policy || null;
    merged.policyLabel = alt.policyLabel || "";
    merged.afterLine = alt.afterLine || null;
    merged.crisis = alt.crisis || "";
    merged.guardGranary = !!alt.guardGranary;
    merged.hardLine = alt.hardLine || "";
    if (alt.lock) {
      merged.locked = true;
      merged.effect = {};
      merged.setFlags = [];
      merged.nextEventId = null;
      merged.addRoster = [];
      merged.removeRoster = [];
      merged.endingId = null;
      merged.hold = null;
      merged.setControl = null;
      merged.deathChance = 0;
      merged.deathTarget = "";
      merged.deathBattle = "";
      merged.deathNext = "";
      merged.deathHoldNext = "";
    }
    return merged;
  }

  function overlayFallback(choice) {
    var merged = {};
    var key;
    var alt = choice.fallback;
    for (key in choice) {
      if (Object.prototype.hasOwnProperty.call(choice, key) && key !== "fallback") merged[key] = choice[key];
    }
    for (key in alt) {
      if (!Object.prototype.hasOwnProperty.call(alt, key) || typeof alt[key] === "undefined") continue;
      merged[key] = alt[key];
    }
    if (!alt.nextEventId && choice.nextEventId) merged.nextEventId = choice.nextEventId;
    if (!alt.setFlags) merged.setFlags = choice.setFlags;
    merged.recruit = null;
    merged.addRoster = alt.addRoster || [];
    if (!alt.policy) merged.policy = null;
    if (!alt.policyLabel) merged.policyLabel = "";
    if (!alt.afterLine) merged.afterLine = null;
    return merged;
  }

  /* 人已經喺班底或者已經戰死，招募選項換成替代獎勵，唔會再收入同一個人。 */
  function resolveChoice(choice) {
    if (!choice) return choice;
    if (choice.need === "諸葛亮" && zhugeRearActive() && !living("諸葛亮")) return lockDispatched(choice);
    var guard = 0;
    while (choice.need && !living(choice.need) && choice.ifGone && guard < 8) {
      choice = overlayGone(choice, choice.ifGone);
      guard += 1;
    }
    if (choice.recruit && state.fallen.indexOf(choice.recruit) !== -1 && choice.ifGone) {
      return overlayGone(choice, choice.ifGone);
    }
    if (!choice.recruit || !choice.fallback || !personUnavailable(choice.recruit)) return choice;
    return overlayFallback(choice);
  }

  function copyNames(list) {
    var names = [];
    if (!list) return names;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && names.indexOf(list[i]) === -1) names.push(list[i]);
    }
    return names;
  }

  function queueBios(names, reason) {
    var bios = (state.scenario && state.scenario.bios) || {};
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      if (!name || state.seenBios.indexOf(name) !== -1) continue;
      state.seenBios.push(name);
      var info = bios[name] || {};
      state.pendingBios.push({
        name: info.name || name,
        birthplace: info.birthplace || "不詳",
        background: info.background || "暫時未有詳細背景。",
        personality: info.personality || "仲要你自己觀察。",
        role: info.role || "",
        portrait: info.portrait || "",
        reason: reason || "相遇"
      });
    }
  }

  /* 先加人，再送走。新加入嘅人會排隊彈出簡介。 */
  function changeRoster(addList, removeList) {
    var i;
    var added = [];
    var next = copyNames(addList);
    for (i = 0; i < next.length; i++) {
      if (state.fallen.indexOf(next[i]) !== -1) continue;
      if (state.roster.indexOf(next[i]) === -1) {
        state.roster.push(next[i]);
        added.push(next[i]);
      }
    }
    if (added.length) rememberPeople(added);
    var leaving = removeList || [];
    for (i = 0; i < leaving.length; i++) {
      var at = state.roster.indexOf(leaving[i]);
      if (at !== -1) state.roster.splice(at, 1);
    }
    if (added.length) queueBios(added, "加入");
  }

  function addFlags(list) {
    if (!list || !list.length) return;
    for (var i = 0; i < list.length; i++) {
      var flag = list[i];
      if (!flag || state.flags.indexOf(flag) !== -1) continue;
      state.flags.push(flag);
    }
  }

  function rememberEvent(eventId) {
    if (!eventId || state.historyIds.indexOf(eventId) !== -1) return;
    state.historyIds.push(eventId);
  }

  function entryPasses(check, event) {
    if (!check) return false;
    var tests = check.tests || [];
    var i;
    for (i = 0; i < tests.length; i++) {
      var test = tests[i];
      if (!test || !test.stat) return false;
      var value = state.stats[test.stat];
      if (test.stat === "prestige" && event && typeof event.stage === "number" && event.stage >= 6 &&
          state.flags.indexOf("pressure_people") !== -1) {
        value += 5;
      }
      if (typeof test.gte === "number" && value < test.gte) return false;
      if (typeof test.lte === "number" && value > test.lte) return false;
    }
    if (check.hasFlags && check.hasFlags.length && !hasAllFlags(check.hasFlags)) return false;
    if (!tests.length && !(check.hasFlags && check.hasFlags.length)) return false;
    return true;
  }

  function applyEntry(event) {
    if (!event || !event.entryCheck || state.entryResolved[event.id]) return;
    var check = event.entryCheck;
    var passed = entryPasses(check, event);
    var branch = passed ? check.pass : check.fail;
    state.entryResolved[event.id] = passed ? "pass" : "fail";
    if (!branch) return;
    if (branch.setFlags) addFlags(branch.setFlags);
    if (branch.addRoster) changeRoster(branch.addRoster, branch.removeRoster);
    if (branch.setControl) applyControl(branch.setControl);
    if (branch.setHere) state.here = branch.setHere;
    if (branch.showBios) queueBios(branch.showBios, branch.bioReason || "相遇");
    if (state.flags.indexOf("zhuge_accept") !== -1) addFlags(["xinye_qingxian"]);
    refreshHoldReady();
  }

  function allLiving(names) {
    for (var i = 0; i < names.length; i++) {
      if (!living(names[i])) return false;
    }
    return true;
  }

  function anyLiving(names) {
    for (var i = 0; i < names.length; i++) {
      if (living(names[i])) return true;
    }
    return false;
  }

  /* 按班底揀一句對白。先命中先用。 */
  function applyVoice(view, source) {
    var lines = source && source.voice;
    if (!lines || !lines.length) return;
    var i;
    for (i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line) continue;
      if (line.hasFlags && !hasAllFlags(line.hasFlags)) continue;
      if (line.has && !allLiving(line.has)) continue;
      if (line.lacks && anyLiving(line.lacks)) continue;
      if (line.character) view.character = line.character;
      if (line.title) view.title = line.title;
      if (line.dialogue) view.dialogue = line.dialogue;
      return true;
    }
    return false;
  }

  /* 主講人已經唔喺班底，換過對白，唔好再叫死人開口。 */
  function applyWhenGone(view, event) {
    var book = event && event.whenGone;
    var name = event && event.character;
    var alt = book && name && book[name];
    if (!alt || living(name)) return;
    /* 臨時離帳唔好套用戰死換詞。群儒呢場原句冇寫戰死，可以共用。 */
    if (name === "諸葛亮" && zhugeRearActive() && event.id !== "p7_debate") return;
    if (alt.character) view.character = alt.character;
    if (alt.title) view.title = alt.title;
    if (alt.dialogue) view.dialogue = alt.dialogue;
  }

  function griefDialogue(fallenCores) {
    var dead = [];
    var i;
    for (i = 0; i < CORE_GENERALS.length; i++) {
      if (state.fallen.indexOf(CORE_GENERALS[i]) !== -1) dead.push(CORE_GENERALS[i]);
    }
    var who = dead.join("、");
    var held = hasAllFlags(["held_xinye"]);
    if (fallenCores >= 2) {
      if (held) return who + "都倒咗。新野城牆仲喺你手，你把刀握到白。你可以照住守城同南下嘅令打，或者由怒火帶你衝出去。";
      return who + "都唔喺你身邊。你握刀握到白。可以咬實牙關照原計劃，或者由怒火帶住你。";
    }
    if (held) return "席上少咗" + who + "。新野仲係你嘅，你把聲低咗，令仲要下。";
    return "席上少咗" + who + "。你把聲低咗，但呢一步仲要行。";
  }

  /* 帳裡多過一個軍師，就由玩家揀用邊個嘅計。得一個就用佢嗰條。 */
  function applyPlans(view, event) {
    var source = event.planSource ? findEventById(event.planSource) : event;
    if (!source || !source.plans || !source.plans.length) return false;
    var plans = [];
    var i;
    for (i = 0; i < source.plans.length; i++) {
      if (source.plans[i] && living(source.plans[i].need)) plans.push(source.plans[i]);
    }
    if (event.planOffset) plans = plans.slice(event.planOffset);
    if (!plans.length) return false;
    var extras = event.planOffset ? (event.planExtras || []) : (event.planExtras || []);
    var choices = [];
    var many = plans.length > 1;
    if (!many) {
      choices.push(plans[0].choice);
      for (i = 0; i < extras.length && choices.length < 3; i++) choices.push(extras[i]);
      if (plans[0].character) view.character = plans[0].character;
      if (plans[0].title) view.title = plans[0].title;
      if (plans[0].dialogue) view.dialogue = plans[0].dialogue;
    } else {
      var room = plans.length > 2 ? 2 : plans.length;
      for (i = 0; i < room; i++) choices.push(plans[i].choice);
      if (plans.length > 2 && event.planMore) choices.push(event.planMore);
      else if (event.planTail) choices.push(event.planTail);
      else {
        for (i = 0; i < extras.length && choices.length < 3; i++) choices.push(extras[i]);
      }
      if (event.planDialogue) view.dialogue = event.planDialogue;
      if (event.planTitle) view.title = event.planTitle;
      view.character = event.planSpeaker || "劉備";
    }
    view.choices = choices;
    return true;
  }

  function copyOpt(choice) {
    var next = {};
    var key;
    for (key in choice) {
      if (Object.prototype.hasOwnProperty.call(choice, key)) next[key] = choice[key];
    }
    return next;
  }

  function hasFlag(name) {
    return state.flags.indexOf(name) !== -1;
  }

  function huarongDeath(kind) {
    var order = ["關羽", "張飛", "趙雲"];
    var i;
    for (i = 0; i < order.length; i++) {
      var name = order[i];
      if (name === "張飛" && hasFlag("fei_estranged")) continue;
      if (!living(name)) continue;
      return {
        name: name,
        chance: name === "趙雲" ? (kind === "capture" ? 0.2 : 0.1) : (kind === "capture" ? 0.2 : 0.15),
        next: name === "關羽" ? "die_huarong_guan" : (name === "張飛" ? "die_huarong_fei" : "die_huarong_zhao"),
        battle: "華容截殺"
      };
    }
    return null;
  }

  function jlDeath() {
    if (living("張飛") && !hasFlag("fei_estranged")) {
      return { name: "張飛", chance: 0.1, next: "die_jl_fei", battle: "江陵守城" };
    }
    if (living("沙摩柯") && hasFlag("shared_gates")) {
      return { name: "沙摩柯", chance: 0.1, next: "die_jl_shamoke", battle: "江陵守城" };
    }
    return null;
  }

  function withDeath(choice, pick) {
    var next = copyOpt(choice);
    if (!pick) return next;
    next.deathTarget = pick.name;
    next.deathChance = pick.chance;
    next.deathNext = pick.next;
    next.deathBattle = pick.battle;
    return next;
  }

  function jlEnding(kind) {
    var fall = kind === "raid" && hasFlag("strike_wuxi");
    if (kind === "through" && (hasFlag("strike_wuxi") || hasFlag("burned_granary"))) fall = true;
    if (fall) return "liubei_jl_fall";
    var ending = "liubei_jl_stand";
    if (kind === "rice" || kind === "later" || kind === "talk") ending = "liubei_jl_truce";
    else if (hasFlag("robbed_tribe")) {
      if (hasFlag("gift_wuxi")) ending = "liubei_jl_wuxi_ease";
      else ending = "liubei_jl_wuxi_still";
    }
    if (kind === "open" && hasFlag("ignored_fei")) return "liubei_jl_stand";
    if (hasFlag("ignored_fei") && kind !== "open" && ending !== "liubei_jl_fall") {
      if (!hasFlag("went_to_fei") && !hasFlag("gave_fei_gate")) return "liubei_jl_fei_leave";
    }
    return ending;
  }

  function guanAtPass() {
    return hasFlag("sent_guan_huarong") || (hasFlag("liu_at_huarong") && living("關羽"));
  }

  function scriptLine(event, key) {
    var book = event && event.scripts;
    return book && book[key] ? book[key] : "";
  }

  function applyFollowupView(view, event) {
    if (!event || !event.follow) return;
    var key = event.follow;
    if (key === "p14_order") {
      var zhuge = living("諸葛亮");
      var raid = hasFlag("claimed_raid") && !hasFlag("claimed_fire");
      view.character = zhuge ? "諸葛亮" : "劉備";
      view.dialogue = scriptLine(event, (zhuge ? "z" : "l") + (raid ? "r" : "f"));
    }
    if (key === "p14_pass") {
      var who = hasFlag("sent_guan_huarong") ? "關羽" : (hasFlag("sent_fei_huarong") ? "張飛" : (hasFlag("sent_yun_huarong") ? "趙雲" : "劉備"));
      view.character = who;
      view.dialogue = scriptLine(event, who) || view.dialogue;
      view.dialogue += hasFlag("claimed_raid") && !hasFlag("claimed_fire") ? scriptLine(event, "raid") : scriptLine(event, "fire");
      if (hasFlag("liu_at_huarong") && living("關羽")) view.dialogue += scriptLine(event, "follow");
    }
    if (key === "p14_meet") {
      var raidMeet = hasFlag("claimed_raid") && !hasFlag("claimed_fire");
      var meet = "liu";
      if (guanAtPass()) meet = "guan";
      else if (hasFlag("sent_fei_huarong")) meet = "fei";
      else if (hasFlag("sent_yun_huarong")) meet = "yun";
      view.character = meet === "guan" ? "關羽" : (meet === "fei" ? "張飛" : (meet === "yun" ? "趙雲" : "劉備"));
      view.dialogue = scriptLine(event, meet + (raidMeet ? "r" : "f"));
      if (meet === "guan" && hasFlag("met_guan")) view.dialogue += scriptLine(event, "met");
      if (meet === "guan" && hasFlag("held_xinye") && !hasFlag("met_guan")) view.dialogue += scriptLine(event, "held");
      if (meet === "guan" && (hasFlag("brothers_only") || hasFlag("brothers_ready"))) view.dialogue += scriptLine(event, "brothers");
      if (meet === "guan" && hasFlag("forced_cross") && living("張飛")) view.dialogue += scriptLine(event, "forced");
      if (meet === "guan") view.dialogue += scriptLine(event, "old");
      if (meet === "yun" && (hasFlag("saved_family") || hasFlag("sent_yun"))) view.dialogue += scriptLine(event, "scale");
      if (living("張遼")) view.dialogue += scriptLine(event, "liao");
      view.choices = (view.choices || []).filter(function (choice) { return choice && choice.meet === meet; });
      view.choices = view.choices.map(function (choice) {
        var next = copyOpt(choice);
        if (next.guanDecide) {
          next.afterLine = { who: "關羽", text: rageAtFeiOrZhao() ? scriptLine(event, "cut") : scriptLine(event, "let") };
        }
        return next;
      });
    }
    if (key === "p14_fight") {
      var leader = hasFlag("sent_guan_huarong") || guanAtPass() ? "關羽" : (hasFlag("sent_fei_huarong") ? "張飛" : (hasFlag("sent_yun_huarong") ? "趙雲" : "劉備"));
      if (!living(leader)) leader = "劉備";
      view.character = leader;
      view.dialogue = hasFlag("try_capture") ? scriptLine(event, "capture") : scriptLine(event, "slay");
      view.dialogue += hasFlag("claimed_raid") && !hasFlag("claimed_fire") ? scriptLine(event, "raid") : scriptLine(event, "fire");
      view.choices = (view.choices || []).map(function (choice) {
        if (choice.deathRoll === "slay") {
          if (!hasFlag("sealed_pass") && !hasFlag("blocked_north")) {
            var lockedKill = copyOpt(choice);
            lockedKill.text = "窄路未封死，斬殺呢招冇咗";
            lockedKill.locked = true;
            lockedKill.effect = {};
            lockedKill.setFlags = [];
            lockedKill.endingId = null;
            lockedKill.deathRoll = "";
            lockedKill.deathChance = 0;
            lockedKill.deathTarget = "";
            lockedKill.afterLine = null;
            return lockedKill;
          }
          return withDeath(choice, huarongDeath("slay"));
        }
        if (choice.deathRoll === "capture") return withDeath(choice, huarongDeath("capture"));
        return choice;
      });
    }
    if (key === "p15_ash") {
      view.character = living("諸葛亮") ? "諸葛亮" : "劉備";
      var ash = hasFlag("raid_ambushed") ? "raid" : (hasFlag("bitter_fight") ? "melee" : "fire");
      view.dialogue = scriptLine(event, living("諸葛亮") ? ash : ash + "solo");
      if (hasFlag("held_xinye")) view.dialogue += scriptLine(event, "held");
      if (hasFlag("held_jiangxia")) view.dialogue += scriptLine(event, "jx");
    }
    if (key === "p15_sun") {
      view.character = living("諸葛亮") ? "諸葛亮" : "劉備";
      if (hasFlag("asked_yu_next")) view.dialogue = scriptLine(event, living("諸葛亮") ? "asked" : "askedSolo");
      else view.dialogue = scriptLine(event, living("諸葛亮") ? "main" : "solo");
      if (hasFlag("broke_alliance")) view.dialogue += scriptLine(event, "broke");
      if (hasFlag("probed_north")) view.dialogue += scriptLine(event, "probed");
      if (hasFlag("yu_leads")) view.dialogue += scriptLine(event, "leads");
      if (hasFlag("argued_yu")) view.dialogue += scriptLine(event, "argued");
      if (hasFlag("solo_war")) view.dialogue += scriptLine(event, "soloWar");
    }
    if (key === "p15_city") {
      view.dialogue = scriptLine(event, hasFlag("held_xinye") ? "held" : "plain");
      if (hasFlag("camp_counted")) view.dialogue += scriptLine(event, "counted");
      if (hasFlag("pledged_second")) view.dialogue += scriptLine(event, "pledged");
      if (hasFlag("hold_first") || hasFlag("self_first")) view.dialogue += scriptLine(event, "hold");
    }
    if (key === "p15_fork") {
      view.character = living("諸葛亮") ? "諸葛亮" : "劉備";
      view.dialogue = scriptLine(event, living("諸葛亮") ? "main" : "solo");
      if (hasFlag("pledged_second")) view.dialogue += scriptLine(event, "pledged");
      else if (hasFlag("hold_first")) view.dialogue += scriptLine(event, "hold");
      else if (hasFlag("self_first")) view.dialogue += scriptLine(event, "self");
      else if (hasFlag("split_xinye")) view.dialogue += scriptLine(event, "split");
      else if (hasFlag("massed_again")) view.dialogue += scriptLine(event, "massed");
    }
    if (key === "p15_wave") {
      view.character = living("諸葛亮") ? "諸葛亮" : "劉備";
      view.dialogue = scriptLine(event, "main");
      if (hasFlag("fire_short")) view.dialogue += scriptLine(event, "fire");
      if (hasFlag("raid_ambushed")) view.dialogue += scriptLine(event, "raid");
      if (hasFlag("bitter_fight")) view.dialogue += scriptLine(event, "melee");
      if (hasFlag("split_xinye")) view.dialogue += scriptLine(event, "split");
      if (hasFlag("self_first")) view.dialogue += scriptLine(event, "self");
      view.choices = (view.choices || []).map(function (choice) {
        var next = copyOpt(choice);
        if (next.jlKind === "wave-wait") {
          next.endingId = hasFlag("self_first") ? "liubei_true_rift" : "liubei_true_press";
        }
        return next;
      });
    }
    if (key === "p16_dawn") {
      var dawn = "a";
      if (hasFlag("robbed_tribe") && !living("張飛")) dawn = "d";
      else if (hasFlag("robbed_tribe")) dawn = "c";
      else if (hasFlag("lied_to_people") || hasFlag("fei_estranged")) dawn = "b";
      if (dawn === "b" && !living("張飛")) dawn = "b2";
      else if (dawn === "a" && !living("張飛")) dawn = living("沙摩柯") ? "aDeadFei" : "aDeadBoth";
      else if (dawn === "a" && !living("沙摩柯")) dawn = "a2";
      view.dialogue = scriptLine(event, dawn);
      if (hasFlag("warned_zhou")) view.dialogue += scriptLine(event, "warned");
      if (hasFlag("looked_back") || hasFlag("abandoned_people")) view.dialogue += scriptLine(event, "people");
      if (hasFlag("chased_cao_rear")) view.dialogue += scriptLine(event, "chase");
      if (hasFlag("took_granary")) view.dialogue += scriptLine(event, "granary");
      if (hasFlag("burned_granary")) view.dialogue += scriptLine(event, "burned");
      if (hasFlag("scaled_wall")) view.dialogue += scriptLine(event, "scaled");
    }
    if (key === "p16_house") {
      var house = "a";
      if (hasFlag("robbed_tribe") && !living("張飛")) house = "d";
      else if (hasFlag("robbed_tribe")) house = "c";
      else if (hasFlag("fei_estranged")) house = "b";
      view.dialogue = scriptLine(event, house);
      if (house === "a" && !living("張飛")) {
        view.dialogue = scriptLine(event, living("沙摩柯") ? "aDeadFei" : "aDeadBoth");
      } else if (house === "a" && !living("沙摩柯")) {
        view.dialogue = scriptLine(event, "a2");
      }
      if (house === "a" && hasFlag("saw_own")) view.dialogue = scriptLine(event, "aSaw") + view.dialogue;
      if (house === "a" && hasFlag("man_vanguard")) view.dialogue += scriptLine(event, "vanguard");
      if (house === "a" && hasFlag("named_jiangling")) view.dialogue += scriptLine(event, "named");
      if (house === "b" && hasFlag("faced_fei")) view.dialogue += scriptLine(event, "faced");
      if (house === "b" && hasFlag("saw_own")) view.dialogue += scriptLine(event, "bSaw");
      if (house === "c" && hasFlag("toured_jl")) view.dialogue += scriptLine(event, "toured");
      view.choices = (view.choices || []).filter(function (choice) { return choice && choice.meet === house; });
      if (house === "a" && !living("沙摩柯")) {
        view.choices = view.choices.map(function (choice) {
          var next = copyOpt(choice);
          if (next.text.indexOf("先安五溪") === 0) next.text = "先安城裡蠻兵，免再生事";
          return next;
        });
      }
    }
    if (key === "p16_wu") {
      if (hasFlag("broke_alliance")) view.dialogue = hasFlag("wrote_wu") ? scriptLine(event, "wroteBroke") : scriptLine(event, "mainBroke");
      else view.dialogue = hasFlag("wrote_wu") ? scriptLine(event, "wrote") : scriptLine(event, "main");
      if (hasFlag("shared_gates") || hasFlag("man_settled")) view.dialogue += scriptLine(event, "shared");
      if (hasFlag("fei_core") || hasFlag("gave_fei_gate")) view.dialogue += scriptLine(event, "core");
      if (hasFlag("went_to_fei")) view.dialogue += scriptLine(event, "went");
      if (hasFlag("ignored_fei")) view.dialogue += scriptLine(event, "ignored");
      if (hasFlag("gift_wuxi")) view.dialogue += scriptLine(event, "gift");
      if (hasFlag("strike_wuxi")) view.dialogue += scriptLine(event, "strike");
    }
    if (key === "p16_gate") {
      var group = hasFlag("parley_wu") ? "parley" : (hasFlag("strike_wu") ? "strike" : "hold");
      view.dialogue = scriptLine(event, group);
      if (group === "parley" && hasFlag("broke_alliance")) view.dialogue = scriptLine(event, "parleyBroke");
      view.choices = (view.choices || []).filter(function (choice) {
        if (!choice || choice.gateGroup !== group) return false;
        if (choice.needFlags && !hasAllFlags(choice.needFlags)) return false;
        return true;
      });
      var seenGate = {};
      view.choices = view.choices.filter(function (choice) {
        if (seenGate[choice.text]) return false;
        seenGate[choice.text] = true;
        return true;
      });
      view.choices = view.choices.map(function (choice) {
        var next = copyOpt(choice);
        if (next.jlKind) next.endingId = jlEnding(next.jlKind);
        if (next.jlKind === "raid") {
          next.afterLine = { who: "劉備", text: next.endingId === "liubei_jl_fall" ? scriptLine(event, "raidFall") : scriptLine(event, "raidHold") };
        }
        if (next.jlKind === "through") {
          next.afterLine = { who: "劉備", text: next.endingId === "liubei_jl_fall" ? scriptLine(event, "throughFall") : scriptLine(event, "throughHold") };
        }
        if (next.deathRoll === "jl") return withDeath(next, jlDeath());
        return next;
      });
    }
    tuneBrokeHall(view, event);
  }

  function withBrokeEffect(choice, effect) {
    var next = copyOpt(choice);
    next.effect = effect;
    return next;
  }

  function withBrokeLine(choice, text, afterText, effect) {
    var next = copyOpt(choice);
    if (text) next.text = text;
    if (effect) next.effect = effect;
    if (afterText) next.afterLine = { who: "劉備", text: afterText };
    return next;
  }

  /* 食言之後廳堂更硬。無旗唔入呢度，原對白同原效果留喺劇本。 */
  function tuneBrokeHall(view, event) {
    if (!event || !hasFlag("broke_alliance")) return;
    var id = event.id;
    if (id === "p15_sun") {
      view.choices = (view.choices || []).map(function (choice) {
        if (!choice) return choice;
        if (choice.text === "答應再出江，等東吳一齊") return withBrokeEffect(choice, { food: -1 });
        if (choice.text === "先守，唔好再折兵") return withBrokeEffect(choice, { prestige: -1 });
        if (choice.text === "同東吳講清楚：我先顧自己座城") return withBrokeEffect(choice, { prestige: -2 });
        return choice;
      });
    }
    if (id === "p15_fork") {
      view.choices = (view.choices || []).map(function (choice) {
        if (!choice) return choice;
        if (choice.text === "再出江，打過第二場") return withBrokeEffect(choice, { army: -300 });
        if (choice.text === "收兵守城，呢一段先到此") return withBrokeEffect(choice, { people: 1, food: 1, prestige: -1 });
        if (choice.text === "同東吳各守各岸，不再強求一齊打") return withBrokeEffect(choice, { prestige: -2, people: 1 });
        return choice;
      });
    }
    if (id === "p16_wu") {
      view.choices = (view.choices || []).map(function (choice) {
        if (!choice) return choice;
        if (choice.text === "閉門死守，城不交") return withBrokeEffect(choice, { food: -2, prestige: 1 });
        if (choice.text === "出城談判，唔交城，先換雙方收兵") {
          return withBrokeLine(choice, "出城見使，唔交城，先聽收兵條件", "我出城見使。城不交。對方若肯收兵，開價只會更硬。", { prestige: 1, food: -1 });
        }
        return choice;
      });
    }
    if (id === "p16_gate" && hasFlag("parley_wu")) {
      view.choices = (view.choices || []).map(function (choice) {
        if (!choice) return choice;
        if (choice.text === "開倉分米，城不交，換雙方收兵") {
          return withBrokeLine(choice, "開倉再分一截米，城不交，換雙方收兵", "米我可以再分一截。城，仍然不寫在你的帳上。", { food: -4, people: 1, prestige: 1 });
        }
        if (choice.text === "米同城都不讓，談判到此為止") {
          return withBrokeLine(choice, "", "話我聽完。城同倉，我都不開。呢席到此為止。", {});
        }
        if (choice.text === "承認日後再議，先換對方退兵") {
          return withBrokeLine(choice, "", "城今日是我的。日後再議，我認這一句。盟，我不再同你提。你先退。");
        }
        return choice;
      });
    }
  }

  function cloneEffect(effect) {
    var next = {};
    var source = effect || {};
    var key;
    for (key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) next[key] = source[key];
    }
    return next;
  }

  function chainSpeaker(name) {
    return living(name) ? name : "周瑜";
  }

  /* 一計還一計：只改效果同 afterLine，唔改選項文，唔加第四條。 */
  function repayChoice(choice) {
    if (!choice || choice.locked) return choice;
    var flags = choice.setFlags || [];
    var fire = flags.indexOf("plan_fire") !== -1;
    var grain = flags.indexOf("plan_grain") !== -1;
    var fake = flags.indexOf("plan_fake") !== -1;
    var risk = hasFlag("pangtong_risk") || hasFlag("pang_xinye");
    var path = hasFlag("fazheng_path") || hasFlag("fa_xinye");
    var boostFire = fire && hasFlag("ambush_bowang");
    var boostGrain = grain && (hasFlag("xushu_grain") || hasFlag("xu_xinye"));
    var boostFake = fake && (risk || path);
    if (!boostFire && !boostGrain && !boostFake) return choice;
    var next = copyChoice(choice);
    next.effect = cloneEffect(choice.effect);
    if (boostFire) {
      var army = typeof next.effect.army === "number" ? next.effect.army : 0;
      next.effect.army = army + 100;
      next.afterLine = {
        who: chainSpeaker("諸葛亮"),
        text: "博望你放過火。船一貼近，火路你識行，人少折一截。"
      };
    } else if (boostGrain) {
      var food = typeof next.effect.food === "number" ? next.effect.food : 0;
      next.effect.food = food + 1;
      next.afterLine = {
        who: chainSpeaker("徐庶"),
        text: "搬糧呢條路，你跟過。烏林嗰倉，口更準，米多入一截。"
      };
    } else if (boostFake) {
      var prestige = typeof next.effect.prestige === "number" ? next.effect.prestige : 0;
      next.effect.prestige = prestige + 1;
      if (risk && path) {
        next.afterLine = {
          who: "周瑜",
          text: "險路同小路你都跟過。過江呢一步，先有人信。"
        };
      } else if (risk) {
        next.afterLine = {
          who: chainSpeaker("龐統"),
          text: "險路你行過。過江呢封信，先有人信。"
        };
      } else {
        next.afterLine = {
          who: chainSpeaker("法正"),
          text: "小路你抄過。詐降呢一步，口風先對得住。"
        };
      }
    }
    return next;
  }

  function applyChainRepay(view, event) {
    if (!event || event.id !== "p9_chain") return;
    view.choices = (view.choices || []).map(repayChoice);
  }

  function awayForHost(event) {
    if (!event || state.fallen.indexOf("諸葛亮") !== -1) return false;
    if (!hasFlag("zhuge_rear") || hasFlag("zhuge_returned")) return false;
    var stage = typeof event.stage === "number" ? event.stage : state.period;
    return stage >= 5 && stage <= 10;
  }

  /* 歸帳先，再收舊願，最後先係原場。 */
  function leadingBeat(event) {
    if (!event || event.beat || !event.id) return null;
    if (awayForHost(event)) {
      if (event.id === "p8_prep" && !hasFlag("held_xinye")) return findEventById("beat_zhuge_prep");
      if (event.id === "p8_two_cities" && hasFlag("held_xinye")) return findEventById("beat_zhuge_cities");
    }
    if (hasFlag("led_people") && !hasFlag("led_debt_done")) {
      if (event.id === "p6_qi") return findEventById("beat_led_qi");
      if (event.id === "p6_meet") return findEventById("beat_led_meet");
    }
    if (hasFlag("alliance_sun") && !hasFlag("alliance_debt_done")) {
      if (event.id === "p8_prep" && !hasFlag("held_xinye")) return findEventById("beat_ally_prep");
      if (event.id === "p8_two_cities" && hasFlag("held_xinye")) return findEventById("beat_ally_cities");
    }
    return null;
  }

  function applyBeatResolve(view, event) {
    if (!event || !event.beat || !event.beatResolve) return;
    var spec = event.beatResolve;
    view.choices = [{
      text: "知道",
      effect: spec.effect || {},
      setFlags: spec.flags ? spec.flags.slice() : [],
      addRoster: [],
      removeRoster: [],
      nextEventId: null,
      rejoin: spec.rejoin || "",
      locked: false
    }];
  }

  function resolveView(event) {
    if (!event) return null;
    var view = {
      id: event.id,
      stage: event.stage,
      year: event.year,
      title: event.title || "",
      character: event.character,
      dialogue: event.dialogue,
      special: event.special || "",
      insert: !!event.insert,
      beat: !!event.beat,
      choices: event.choices || []
    };
    var branchLocked = false;
    if (event.entryCheck && state.entryResolved[event.id]) {
      var branch = event.entryCheck[state.entryResolved[event.id]];
      if (branch) {
        if (branch.character) view.character = branch.character;
        if (branch.title) view.title = branch.title;
        if (branch.dialogue) view.dialogue = branch.dialogue;
        if (branch.special) view.special = branch.special;
        if (branch.choices) view.choices = branch.choices;
        applyVoice(view, branch);
        branchLocked = !!(branch.dialogue || branch.voice);
      }
    }
    if (!branchLocked) applyVoice(view, event);
    if (!branchLocked) applyPlans(view, event);
    applyEmptyPlanPage(view, event);
    applyWhenGone(view, event);
    var grief = event.grief;
    var fallenCores = coreDeadCount();
    if (grief && event.stage < 9 && fallenCores >= 1) {
      view.title = fallenCores >= 2 ? "怒火蓋過軍令" : "席上少咗人";
      view.dialogue = griefDialogue(fallenCores);
      if (fallenCores >= 2) {
        view.choices = (view.choices || []).concat([{
          text: "悲憤衝出去",
          effect: { army: -800, prestige: -2 },
          setFlags: ["grief_charge"],
          addRoster: [],
          removeRoster: [],
          nextEventId: null,
          endingId: "liubei_grief"
        }]);
      }
    } else if (grief && fallenCores >= 2 && grief.broken) {
      if (grief.broken.dialogue) view.dialogue = grief.broken.dialogue;
      if (grief.broken.title) view.title = grief.broken.title;
      if (grief.broken.choices) view.choices = grief.broken.choices;
    } else if (grief && fallenCores >= 1 && grief.mourning) {
      if (grief.mourning.dialogue) view.dialogue = grief.mourning.dialogue;
      if (grief.mourning.title) view.title = grief.mourning.title;
    }
    view.choices = (view.choices || []).map(resolveChoice);
    view.choices = hideSpentChoices(view.choices);
    applyStandIn(view, event);
    applyDecoyName(view, event);
    if (event.id === "ins2_market" && (state.anminPoints || 0) < 2) {
      view.dialogue = "市集有人話你請唔到臥龍，亦有人話新野嘅榜同稅仲未做齊。你可以出面講清楚，由得佢哋講，或者而家補一鋪安民。遲咗一拍，安民都仲補得返。";
    }
    if (event.id === "p2_visits" && state.entryResolved[event.id] === "fail") {
      var revisitOpen = zhugeNearMiss() && state.flags.indexOf("zhuge_revisit_used") === -1;
      if (!revisitOpen && view.dialogue.indexOf("帳裡有人出計，未必要呢一扇門。") === -1) {
        view.dialogue += "帳裡有人出計，未必要呢一扇門。";
      }
      if (revisitOpen) {
        view.choices = (view.choices || []).concat([{
          text: "留下糧，改日再訪",
          effect: { food: -3 },
          setFlags: ["zhuge_revisit_used"],
          addRoster: [],
          removeRoster: [],
          nextEventId: "p2_revisit",
          policyLabel: ""
        }]);
      }
    }
    if (event.id === "crisis_pay" && view.choices && view.choices[2]) {
      if (jiangdongNow()) {
        view.choices[2].text = "向江東求糧";
        view.choices[2].afterLine = { who: "劉備", text: "向江東開口借糧。糧可解一時，只係個名會薄一截。" };
      } else {
        view.choices[2].text = "向劉琦求糧";
        view.choices[2].afterLine = { who: "劉備", text: "向劉琦開口借糧。糧可解一時，只係個名會薄一截。" };
      }
    }
    appendDeclareHold(view, event);
    ensureStageHold(view, event);
    applyFollowupView(view, event);
    applyBannerSplit(view, event);
    relabelNightChild(view, event);
    applyDeathSubstitutes(view, event);
    applyHuarongDispatch(view, event);
    applyBeatResolve(view, event);
    applyChainRepay(view, event);
    refreshHoldReady();
    return view;
  }

  function livingPlans(source) {
    var plans = [];
    var i;
    if (!source || !source.plans) return plans;
    for (i = 0; i < source.plans.length; i++) {
      if (source.plans[i] && living(source.plans[i].need)) plans.push(source.plans[i]);
    }
    return plans;
  }

  /* 無剩餘軍師計時，唔好淨係剩一條。第二條用已經聽過嘅計，唔另開數值。 */
  function applyEmptyPlanPage(view, event) {
    var book = {
      p3_more: {
        dialogue: "帳裡暫時沒有另一個計。坡口要守，亦可以按已聽嘅計開打。",
        keep: "守住坡口，唔先出手",
        act: "按已聽嘅計開打，唔再等"
      },
      p4_more: {
        dialogue: "帳裡暫時沒有另一個計。你可以先送百姓，或者按已聽嘅計行事。",
        keep: "先送百姓出城",
        act: "按已聽嘅計行事，唔再等"
      },
      p4_more2: {
        dialogue: "沒有最後一個計要講。你可以先送百姓，或者按已聽嘅計行事。",
        keep: "先送百姓出城",
        act: "按已聽嘅計行事，唔再等"
      }
    };
    var spec = event && book[event.id];
    if (!spec) return;
    var source = findEventById(event.planSource);
    var plans = livingPlans(source);
    var offset = event.planOffset || 0;
    if (plans.slice(offset).length) return;
    var keep = null;
    var originals = event.choices || [];
    var i;
    for (i = 0; i < originals.length; i++) {
      if (originals[i] && originals[i].text === spec.keep) keep = originals[i];
    }
    var act = null;
    if (plans.length && plans[0].choice) act = copyOpt(plans[0].choice);
    else if (source && source.choices && source.choices.length) act = copyOpt(source.choices[0]);
    if (act) act.text = spec.act;
    view.dialogue = spec.dialogue;
    view.choices = [];
    if (keep) view.choices.push(keep);
    if (act && (!keep || act.text !== keep.text)) view.choices.push(act);
  }

  function openCount(choices) {
    var n = 0;
    var i;
    for (i = 0; i < (choices || []).length; i++) {
      if (choices[i] && !choices[i].locked) n += 1;
    }
    return n;
  }

  function firstOpenChoice(choices) {
    var i;
    for (i = 0; i < (choices || []).length; i++) {
      if (choices[i] && !choices[i].locked) return choices[i];
    }
    return null;
  }

  function cloneFlat(source) {
    var next = {};
    var key;
    if (!source) return next;
    for (key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) next[key] = source[key];
    }
    return next;
  }

  function substituteFromSibling(text, sibling, extra) {
    extra = extra || {};
    var choice = {
      text: text,
      effect: extra.effect ? cloneFlat(extra.effect) : cloneFlat(sibling && sibling.effect),
      setFlags: extra.flags ? extra.flags.slice() : [],
      addRoster: [],
      removeRoster: [],
      nextEventId: extra.next || (sibling && sibling.nextEventId) || null,
      locked: false
    };
    if (sibling && sibling.setControl && !extra.skipControl) choice.setControl = cloneFlat(sibling.setControl);
    if (typeof extra.setArmy === "number") choice.setArmy = extra.setArmy;
    return choice;
  }

  /* 張飛已倒又冇武將頂替：原三條收成一條灰，另出而家三條旗隊功能。 */
  function applyBannerSplit(view, event) {
    if (!event || event.id !== "p11_split" || living("張飛")) return;
    var stood = false;
    var i;
    for (i = 0; i < (view.choices || []).length; i++) {
      if (view.choices[i] && view.choices[i].decoyLeader) stood = true;
    }
    if (stood) return;
    view.dialogue = "孔明要你只留精騎三千，熄燈沿漢水西去。其餘兵同糧，同十萬百姓一齊交俾旗隊，旌旗打到最響，向東南江夏行。曹操要追，就會追嗰邊。你把印交出去嗰下，手係震嘅。";
    var subs = [];
    var originals = event.choices || [];
    for (i = 0; i < originals.length; i++) {
      var alt = originals[i] && originals[i].ifGone;
      if (!alt) continue;
      subs.push({
        text: alt.text,
        effect: cloneFlat(alt.effect),
        setFlags: (alt.setFlags || []).slice(),
        addRoster: [],
        removeRoster: [],
        nextEventId: alt.nextEventId || "p11_night",
        setArmy: alt.setArmy,
        locked: false
      });
    }
    view.choices = [{
      text: "張飛已倒，呢招冇咗",
      locked: true,
      effect: {},
      setFlags: [],
      addRoster: [],
      removeRoster: [],
      nextEventId: null
    }].concat(subs);
  }

  function relabelNightChild(view, event) {
    if (!event || event.id !== "p11_night") return;
    if (living("張飛")) return;
    if (state.decoyLeader && state.decoyLeader !== "張飛") return;
    view.choices = (view.choices || []).map(function (choice) {
      if (!choice || choice.text !== "叫細路返去張飛嗰隊") return choice;
      var next = copyChoice(choice);
      next.text = "叫細路返去打響旗嗰隊";
      return next;
    });
  }

  function retitle(choices, from, to) {
    var next = [];
    var i;
    for (i = 0; i < choices.length; i++) {
      var choice = choices[i];
      if (choice && choice.text === from) {
        var copy = copyChoice(choice);
        copy.text = to;
        next.push(copy);
      } else {
        next.push(choice);
      }
    }
    return next;
  }

  /* 灰完可揀少過兩條先補。數值沿用同場仲可揀嗰條，唔另開未批數。 */
  function applyDeathSubstitutes(view, event) {
    if (!event || !view) return;
    var choices = view.choices || [];
    if (event.id === "p3_charge" && !living("張飛")) {
      choices = retitle(choices, "叫佢收，留力畀新野", "收兵，留力畀新野");
      view.choices = choices;
    }
    if (event.id === "p5_zhao" && !living("趙雲")) {
      choices = retitle(choices, "大隊先走，趙雲自己追", "大隊先走，殘隊自己跟上");
      view.choices = choices;
    }
    var book = {
      p3_ambush: { text: "派殘隊趕一截，大隊收兵", whenDead: "張飛" },
      p3_liti: { text: "鳴金收兵，唔趁亂追", whenDead: "張飛" },
      p3_pangtong: { text: "收兵列陣，唔再分隊做餌", whenDead: "張飛" },
      p4_stand: { text: "命殘兵斷後，大隊突圍", whenDead: "張飛" },
      p4_flee: { text: "拆渡口擋路，再走", whenDead: "關羽" },
      p4_people: { text: "命殘隊斷後，大隊先走", whenDead: "趙雲" },
      p5_fei: { text: "棄橋就走，唔再拆", whenDead: "張飛" },
      p5_self: { text: "分兵掩護，大隊再開路", whenDead: "關羽" },
      p5_zhao: { text: "收埋殘隊再走", whenDead: "趙雲", effect: { army: -100, people: 1 } },
      p12_arrive: {
        text: "先唔入寨，派人上高處睇水勢",
        both: ["關羽", "趙雲"],
        effect: { army: -100 },
        flags: ["watched_water"],
        next: "p12_flood"
      }
    };
    var spec = book[event.id];
    if (!spec) return;
    if (spec.both) {
      if (living(spec.both[0]) || living(spec.both[1])) return;
    } else if (living(spec.whenDead)) return;
    if (openCount(choices) >= 2) return;
    var i;
    for (i = 0; i < choices.length; i++) {
      if (choices[i] && choices[i].text === spec.text) return;
    }
    choices.push(substituteFromSibling(spec.text, firstOpenChoice(choices), spec));
    view.choices = choices;
  }

  /* 華容派將：死人隱藏，唔變灰。三人齊就收起「自己去」。 */
  function applyHuarongDispatch(view, event) {
    if (!event || event.id !== "p14_order") return;
    var allThree = living("關羽") && living("張飛") && living("趙雲");
    var selfChoice = null;
    var rest = [];
    var i;
    var choices = view.choices || [];
    for (i = 0; i < choices.length; i++) {
      var choice = choices[i];
      if (!choice) continue;
      if (choice.hideWhenDead && choice.locked) continue;
      if (choice.text === "自己帶人去華容") {
        if (!allThree) selfChoice = choice;
        continue;
      }
      rest.push(choice);
    }
    view.choices = selfChoice ? [selfChoice].concat(rest) : rest;
  }

  function choiceListHasHold(list) {
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && list[i].hold) return true;
    }
    return false;
  }

  function authoredHoldChoice(event) {
    var pools = [];
    if (event.choices) pools.push(event.choices);
    if (event.planExtras) pools.push(event.planExtras);
    if (event.entryCheck && event.entryCheck.pass && event.entryCheck.pass.choices) {
      pools.push(event.entryCheck.pass.choices);
    }
    var p;
    var i;
    for (p = 0; p < pools.length; p++) {
      for (i = 0; i < pools[p].length; i++) {
        if (pools[p][i] && pools[p][i].hold) return pools[p][i];
      }
    }
    return null;
  }

  /* 第 4 章無論帳裡幾個軍師，硬守都要留喺選項裡。 */
  function ensureStageHold(view, event) {
    if (!event || event.id !== "p4_fazheng" || !view) return;
    var choices = view.choices || [];
    if (choiceListHasHold(choices)) return;
    var authored = authoredHoldChoice(event);
    if (!authored) return;
    view.choices = choices.concat([resolveChoice(authored)]);
  }

  function appendDeclareHold(view, event) {
    var allowed = { p2_ready: 1, p2_other: 1, p3_recruit: 1, p3_more: 1 };
    if (!event || !allowed[event.id]) return;
    if (!state.scenario || state.scenario.id !== "liubei") return;
    if (state.flags.indexOf("xinye_qingxian") !== -1) return;
    var who = livingAdvisorName();
    if (!who) return;
    var nextId = null;
    if (event.id === "p2_other" || event.id === "p3_more") nextId = event.id === "p2_other" ? "p2_ready" : "p3_bowang";
    if (event.id === "p3_recruit") nextId = "p3_bowang";
    view.choices = (view.choices || []).concat([{
      text: "同軍師講明：先把新野安頓好",
      effect: {},
      setFlags: [],
      addRoster: [],
      removeRoster: [],
      nextEventId: nextId,
      policy: { track: "qingxian", done: true, declare: true },
      policyLabel: "準備・請賢完成",
      afterLine: {
        who: who,
        text: "你講明要先安頓新野。請賢唔一定係草廬嗰一扇門。請賢呢一格，我認。"
      }
    }]);
  }

  /* 張飛已經唔喺，暗渡漢水改由玩家手上另一個武將帶百姓。 */
  function applyStandIn(view, event) {
    var spec = event && event.standIn;
    if (!spec || !spec.insteadOf || living(spec.insteadOf)) return;
    var who = livingWarriorExcept(spec.insteadOf);
    if (!who) return;
    view.dialogue = "孔明要你只留精騎三千，熄燈沿漢水西去。其餘兵同糧，同十萬百姓一齊交俾" + who +
      "，旌旗打到最響，向東南江夏行。曹操要追，就會追嗰邊。你把印交出去嗰下，手係震嘅。";
    var texts = [
      "同" + who + "講明：你去引曹操",
      "唔同" + who + "講穿，只話去江夏就有糧",
      "對住" + who + "，好耐先交得出印"
    ];
    view.choices = (view.choices || []).map(function (choice, index) {
      var next = copyChoice(choice);
      if (texts[index]) next.text = texts[index];
      next.need = who;
      next.removeRoster = [who];
      next.ifGone = null;
      next.locked = false;
      next.decoyLeader = who;
      return next;
    });
  }

  function applyDecoyName(view, event) {
    if (!state.decoyLeader || state.decoyLeader === "張飛") return;
    if (!event || typeof event.stage !== "number" || event.stage < 11) return;
    if (view.dialogue) view.dialogue = renameDecoy(view.dialogue);
    view.choices = (view.choices || []).map(function (choice) {
      var next = copyChoice(choice);
      next.text = renameDecoy(choice.text);
      return next;
    });
  }

  /* 用過一次嘅入口唔好再出現，避免開仗前添人同軍師點兵兜圈。 */
  function hideSpentChoices(choices) {
    var next = [];
    var i;
    for (i = 0; i < choices.length; i++) {
      var choice = choices[i];
      if (choice && choice.need === "張飛" && state.flags.indexOf("fei_estranged") !== -1 && !choice.allowEstranged) continue;
      if (choice && choice.skipIfFlags && hasAllFlags(choice.skipIfFlags)) continue;
      if (choice && choice.needFlags && !hasAllFlags(choice.needFlags)) continue;
      if (choice && choice.hideFlags && hasAnyFlag(choice.hideFlags)) continue;
      if (choice && typeof choice.anminBelow === "number" && (state.anminPoints || 0) >= choice.anminBelow) continue;
      next.push(choice);
    }
    if (next.length) return next;
    var gated = false;
    for (i = 0; i < choices.length; i++) {
      var item = choices[i];
      if (item && (item.needFlags || item.hideFlags || typeof item.anminBelow === "number")) gated = true;
    }
    return gated ? [] : choices;
  }

  function noteXinyeHeld() {
    if (state.xinyeHeld) return;
    state.xinyeHeld = true;
    state.notices.push({
      kind: "hold",
      kicker: "守護城池",
      title: "新野",
      body: "劉備成功守護住咗新野。"
    });
  }

  function noteXinyeSacked() {
    if (state.xinyeSacked) return;
    state.xinyeSacked = true;
    if (state.control.xinye === "liubei") state.control.xinye = "cao";
    state.notices.push({
      kind: "loss",
      kicker: "城池失守",
      title: "曹操掠奪新野",
      body: "新野守唔住。曹操入城，糧、屋、街都搶掠一空。"
    });
  }

  function noteChapter(event) {
    if (!event || event.insert || typeof event.stage !== "number") return;
    if (state.seenStages.indexOf(event.stage) !== -1) return;
    if (chargeChapterFood()) return;
    state.seenStages.push(event.stage);
    state.notices.unshift({
      kind: "chapter",
      kicker: "進入章節",
      title: chapterWords(state.seenStages.length),
      body: periodName()
    });
  }

  function presentEvent(event) {
    var lead = event && !event.beat ? leadingBeat(event) : null;
    var hostId = "";
    var previousId = state.currentEvent && state.currentEvent.id ? state.currentEvent.id : "";
    var previousBeat = !!(state.currentEvent && state.currentEvent.beat);
    if (lead) {
      hostId = event.id;
      event = lead;
    }
    state.currentEvent = event || null;
    if (hostId) {
      state.beatHostId = hostId;
      state.sceneAtId = hostId;
    } else if (event && event.id === "crisis_pay") {
      state.beatHostId = "";
    } else if (event && event.id === "p2_ready") {
      state.beatHostId = "";
      /* 曹軍探子沿用入嚟之前嗰場。再播同一場，或者由 crisis_pay 返回，都唔好改寫已記住嘅地點。 */
      if (!previousBeat && previousId && previousId !== "p2_ready" && previousId !== "crisis_pay") {
        state.sceneAtId = previousId;
      }
    } else if (!(event && event.beat)) {
      state.sceneAtId = "";
      state.beatHostId = "";
    }
    if (!event) return;
    if (typeof event.stage === "number" && !event.insert) state.period = event.stage;
    placeLord(event);
    var achievementNote = onFollowupEntry(event);
    noteChapter(event);
    if (achievementNote) state.notices.unshift(achievementNote);
    if (state.ending) {
      state.currentEvent = null;
      return;
    }
    if (event.id === "p4_hold_win") noteXinyeHeld();
    if (event.id === "p4_stand") noteXinyeSacked();
    if (event.setControl) applyControl(event.setControl);
    applyEntry(event);
    if (event.introduce && event.introduce.length) queueBios(event.introduce, "相遇");
  }

  /* 選項結算若中途失敗，整步退回，避免數值被重複結算。 */
  function checkpoint() {
    return {
      factionId: state.factionId,
      scenario: state.scenario,
      stats: copyStats(state.stats),
      flags: state.flags.slice(),
      roster: state.roster.slice(),
      historyIds: state.historyIds.slice(),
      turnCount: state.turnCount,
      currentEvent: state.currentEvent,
      ending: state.ending,
      period: state.period,
      entryResolved: copyMap(state.entryResolved),
      pendingBios: copyBios(state.pendingBios),
      seenBios: state.seenBios.slice(),
      fallen: state.fallen.slice(),
      resumeEventId: state.resumeEventId || "",
      sceneAtId: state.sceneAtId || "",
      insertUsed: copyMap(state.insertUsed),
      control: copyControl(state.control),
      here: state.here || "",
      mood: typeof state.mood === "number" ? state.mood : null,
      notices: state.notices ? state.notices.slice() : [],
      seenStages: state.seenStages ? state.seenStages.slice() : [],
      xinyeSacked: !!state.xinyeSacked,
      xinyeHeld: !!state.xinyeHeld,
      decoyLeader: state.decoyLeader || "",
      lordName: state.lordName || "",
      anminPoints: state.anminPoints || 0,
      beizhanPoints: state.beizhanPoints || 0,
      pendingToasts: state.pendingToasts ? state.pendingToasts.slice() : [],
      pendingEndingId: state.pendingEndingId || "",
      deferEndingId: state.deferEndingId || "",
      beatHostId: state.beatHostId || "",
      saveSeq: saveSeq
    };
  }

  function restore(saved) {
    state.factionId = saved.factionId;
    state.scenario = saved.scenario;
    state.stats = saved.stats;
    state.flags = saved.flags;
    state.roster = saved.roster;
    state.historyIds = saved.historyIds;
    state.turnCount = saved.turnCount;
    state.currentEvent = saved.currentEvent;
    state.ending = saved.ending;
    state.period = saved.period || 0;
    state.entryResolved = saved.entryResolved || {};
    state.pendingBios = saved.pendingBios || [];
    state.seenBios = saved.seenBios || [];
    state.fallen = saved.fallen ? saved.fallen.slice() : [];
    state.resumeEventId = saved.resumeEventId || "";
    state.sceneAtId = saved.sceneAtId || "";
    state.insertUsed = saved.insertUsed || {};
    state.control = saved.control || {};
    state.here = saved.here || "";
    state.mood = typeof saved.mood === "number" ? saved.mood : null;
    state.notices = saved.notices ? saved.notices.slice() : [];
    state.seenStages = saved.seenStages ? saved.seenStages.slice() : [];
    state.xinyeSacked = !!saved.xinyeSacked;
    state.xinyeHeld = !!saved.xinyeHeld;
    state.decoyLeader = saved.decoyLeader || "";
    state.lordName = saved.lordName || "";
    state.anminPoints = saved.anminPoints || 0;
    state.beizhanPoints = saved.beizhanPoints || 0;
    state.pendingToasts = saved.pendingToasts ? saved.pendingToasts.slice() : [];
    state.pendingEndingId = saved.pendingEndingId || "";
    state.deferEndingId = saved.deferEndingId || "";
    state.beatHostId = saved.beatHostId || "";
    saveSeq = saved.saveSeq || 0;
    saveCommit = false;
  }

  function resolveEnding(ending) {
    var guard = 0;
    var current = ending;
    while (current && current.alts && guard < 6) {
      var jumped = false;
      var i;
      for (i = 0; i < current.alts.length; i++) {
        var alt = current.alts[i];
        if (!alt || !hasAllFlags(alt.flags)) continue;
        var next = findStoryEnding(alt.id);
        if (!next || next === current) continue;
        current = next;
        jumped = true;
        break;
      }
      if (!jumped) break;
      guard += 1;
    }
    return current;
  }

  function applyEndingState(ending) {
    if (!ending) return;
    var remove = [];
    var rawRemove = ending.removeRoster || [];
    var i;
    for (i = 0; i < rawRemove.length; i++) remove.push(decoyName(rawRemove[i]));
    var rules = ending.removeIfFlags || [];
    for (i = 0; i < rules.length; i++) {
      if (!rules[i] || !hasAllFlags(rules[i].flags)) continue;
      var names = rules[i].names || [];
      var n;
      for (n = 0; n < names.length; n++) remove.push(decoyName(names[n]));
    }
    var add = [];
    var rawAdd = ending.addRoster || [];
    for (i = 0; i < rawAdd.length; i++) {
      var adding = decoyName(rawAdd[i]);
      if (remove.indexOf(adding) === -1) add.push(adding);
    }
    if (add.length || remove.length) changeRoster(add, remove);
    if (ending.setControl) applyControl(ending.setControl);
    if (ending.setHere) state.here = ending.setHere;
  }

  function finishEnding(endingObj, type) {
    if (!endingObj || !endingObj.id) {
      throw new Error(type === "extreme" ? "找不到對應的極端結局。" : "找不到本局結局。");
    }
    if (state.decoyLeader && state.decoyLeader !== "張飛") {
      endingObj = {
        id: endingObj.id,
        title: endingObj.title,
        epithet: endingObj.epithet || "",
        desc: endingObj.desc ? String(endingObj.desc).split("張飛").join(state.decoyLeader) : "",
        category: endingObj.category,
        type: endingObj.type
      };
    }
    var unlockType = endingObj.category || type || "extreme";
    var isNewUnlock = false;
    try {
      if (window.GameStorage && typeof window.GameStorage.unlockEnding === "function") {
        isNewUnlock = window.GameStorage.unlockEnding(state.factionId, endingObj, unlockType) === true;
      }
    } catch (err) {
      isNewUnlock = false;
    }
    state.ending = {
      endingId: endingObj.id,
      title: endingObj.title || "",
      epithet: endingObj.epithet || "",
      desc: endingObj.desc || "",
      type: unlockType,
      isNewUnlock: isNewUnlock
    };
    completedRun = captureCompletedRun();
    state.currentEvent = null;
    state.pendingEndingId = "";
    state.deferEndingId = "";
    saveCommit = false;
    if (completedRun && window.GameStorage && typeof window.GameStorage.saveActiveRun === "function") {
      try { window.GameStorage.saveActiveRun(completedRun); } catch (err) { return; }
    }
  }

  /* 收科當刻寫低成個局，序號高過任何中途快照，舊檔唔可以再蓋過。 */
  function captureCompletedRun() {
    if (!state.factionId || !state.scenario || !state.ending || !state.currentEvent || !state.currentEvent.id) {
      return null;
    }
    var data = {
      version: 1,
      factionId: state.factionId,
      lordName: state.lordName || "",
      stats: copyStats(state.stats),
      flags: state.flags.slice(),
      roster: state.roster.slice(),
      historyIds: state.historyIds.slice(),
      turnCount: state.turnCount,
      currentEventId: state.currentEvent.id,
      period: state.period,
      entryResolved: copyMap(state.entryResolved),
      pendingBios: [],
      seenBios: state.seenBios.slice(),
      fallen: state.fallen.slice(),
      resumeEventId: "",
      insertUsed: copyMap(state.insertUsed),
      control: copyControl(state.control),
      here: state.here || "",
      mood: typeof state.mood === "number" ? state.mood : null,
      notices: [],
      seenStages: state.seenStages ? state.seenStages.slice() : [],
      xinyeSacked: !!state.xinyeSacked,
      xinyeHeld: !!state.xinyeHeld,
      decoyLeader: state.decoyLeader || "",
      chapterLabel: chapterWords(chapterIndex()),
      periodName: periodName(),
      anminPoints: state.anminPoints || 0,
      beizhanPoints: state.beizhanPoints || 0,
      completed: true,
      ending: {
        endingId: state.ending.endingId,
        title: state.ending.title || "",
        epithet: state.ending.epithet || "",
        desc: state.ending.desc || "",
        type: state.ending.type || ""
      },
      saveSeq: bumpSaveSeq()
    };
    return data;
  }

  function bumpSaveSeq() {
    if (window.GameStorage && typeof window.GameStorage.nextSaveSeq === "function") {
      try {
        saveSeq = window.GameStorage.nextSaveSeq();
        return saveSeq;
      } catch (err) {
        saveSeq += 1;
        return saveSeq;
      }
    }
    saveSeq += 1;
    return saveSeq;
  }

  function findStoryEnding(id) {
    var scenario = state.scenario || {};
    var lists = [];
    if (scenario.finalEndings) lists = lists.concat(scenario.finalEndings);
    if (scenario.endingCatalog) lists = lists.concat(scenario.endingCatalog);
    if (scenario.trueEnding) lists.push(scenario.trueEnding);
    if (scenario.hiddenEnding) lists.push(scenario.hiddenEnding);
    var extremes = scenario.extremeEndings || {};
    for (var key in extremes) {
      if (Object.prototype.hasOwnProperty.call(extremes, key) && extremes[key]) lists.push(extremes[key]);
    }
    for (var i = 0; i < lists.length; i++) {
      if (lists[i] && lists[i].id === id) return lists[i];
    }
    return null;
  }

  /* 有結局清單就先對旗標；否則維持隱藏結局，再落到正史。 */
  function settleFinalEnding() {
    var list = state.scenario.finalEndings || [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (item && hasAllFlags(item.requireFlags)) {
        var resolved = resolveEnding(item);
        applyEndingState(resolved);
        finishEnding(resolved, resolved.category || resolved.type || "true");
        return;
      }
    }
    var hidden = state.scenario.hiddenEnding;
    if (hidden && hasAllFlags(hidden.requireFlags)) {
      finishEnding(hidden, hidden.category || "hidden");
      return;
    }
    var truth = state.scenario.trueEnding;
    finishEnding(truth, (truth && (truth.category || truth.type)) || "true");
  }

  function resolveNextEvent(choice, nextOverride) {
    var nextId = nextOverride || choice.nextEventId;
    if (nextId) {
      var linked = findEventById(nextId);
      if (linked && hasAllFlags(linked.requireFlags)) {
        state.resumeEventId = "";
        return linked;
      }
    }
    if (state.resumeEventId) {
      var resumeId = state.resumeEventId;
      state.resumeEventId = "";
      var resume = findEventById(resumeId);
      if (resume && hasAllFlags(resume.requireFlags)) return resume;
    }
    if (state.scenario.periods && state.scenario.periods.length) return nextPeriodStart();
    return pickFallbackEvent();
  }

  function isPeriodOpener(event) {
    if (!event || event.insert) return false;
    var periods = state.scenario && state.scenario.periods ? state.scenario.periods : [];
    for (var i = 0; i < periods.length; i++) {
      if (periods[i] && periods[i].startEventId === event.id) return true;
    }
    return false;
  }

  function insertChance(stage) {
    return stage === 10 ? 0.35 : 0.55;
  }

  /* 招募人選若已入營或已戰死，又冇替代選項，呢條特別事件就唔抽。 */
  function insertEligible(event) {
    if (event && event.character && state.fallen.indexOf(event.character) !== -1) return false;
    var choices = event && event.choices ? event.choices : [];
    if (!choices.length) return false;
    for (var i = 0; i < choices.length; i++) {
      var choice = choices[i];
      if (!choice || !choice.recruit) return true;
      if (!personUnavailable(choice.recruit) || choice.fallback) return true;
    }
    return false;
  }

  function pickInsert(stage) {
    var pool = state.scenario.insertEvents || [];
    var ready = [];
    for (var i = 0; i < pool.length; i++) {
      var event = pool[i];
      if (!event || event.stage !== stage || !event.id) continue;
      if (state.historyIds.indexOf(event.id) !== -1) continue;
      if (!hasAllFlags(event.requireFlags)) continue;
      if (!insertEligible(event)) continue;
      ready.push(event);
    }
    if (!ready.length) return null;
    return ready[Math.floor(Math.random() * ready.length)];
  }

  function isCoreGeneral(name) {
    return CORE_GENERALS.indexOf(name) !== -1;
  }

  /* 守新城野只認一條故事線。數值堆得再高都唔會另開一條。 */
  function holdSucceeds(hold) {
    if (!hold) return false;
    var needed = hold.needFlags || [];
    if (!needed.length) return false;
    if (!living("法正")) return false;
    return hasAllFlags(needed);
  }

  function clearHoldLine() {
    state.flags = state.flags.filter(function (flag) {
      return flag.indexOf("hold_") !== 0 && flag !== "xinye_hold_ready";
    });
  }

  function holdLineQuiet(event) {
    if (!event) return false;
    if (event.insert) return true;
    return !!(event.id && event.id.indexOf("die_") === 0);
  }

  /* 正路一步步蓋印。第三期之內揀咗正路以外嘅選擇，條線就斷。 */
  function applyHoldLine(choice) {
    if (holdLineQuiet(state.currentEvent)) return;
    if (choice && choice.holdStep) {
      var ready = choice.holdStep === 1 || state.flags.indexOf("hold_" + (choice.holdStep - 1)) !== -1;
      clearHoldLine();
      if (ready) addFlags([choice.holdDone ? "xinye_hold_ready" : "hold_" + choice.holdStep]);
      return;
    }
    if (state.currentEvent && state.currentEvent.stage <= 3) clearHoldLine();
  }

  function finishStory(id) {
    var picked = findStoryEnding(id);
    if (!picked) throw new Error("找不到本局結局。");
    picked = resolveEnding(picked);
    applyEndingState(picked);
    finishEnding(picked, picked.category || picked.type || "death");
  }

  /* 只對仲喺班底嘅人擲戰死。機率由選項自己寫。擲中就移出班底、記低、跌情緒。 */
  function applyDeath(choice, nextOverride) {
    if (!choice || !choice.deathTarget || typeof choice.deathChance !== "number") return null;
    var name = choice.deathTarget;
    if (name === "張飛" && state.flags.indexOf("fei_estranged") !== -1) return null;
    if (name === "諸葛亮" && zhugeRearActive()) return null;
    if (state.fallen.indexOf(name) !== -1) return null;
    if (state.roster.indexOf(name) === -1) return null;
    if (Math.random() >= choice.deathChance) return null;
    changeRoster([], [name]);
    state.fallen.push(name);
    applyEffect({ people: -1, prestige: -2 });
    var moodDrop = 0;
    if (typeof state.mood === "number") {
      moodDrop = isCoreGeneral(name) ? 28 : 12;
      state.mood -= moodDrop;
    }
    var bios = (state.scenario && state.scenario.bios) || {};
    var info = bios[name] || {};
    var battle = choice.deathBattle || "戰場";
    var moodLine = moodDrop ? "劉備情緒 -" + moodDrop + "，而家剩 " + Math.max(0, state.mood) + "。" : "";
    var coreLine = isCoreGeneral(name) ? "呢一下係剜心。關張趙再倒，佢會頂唔住。" : "帳裡少一個能出計嘅人。";
    state.pendingBios.unshift({
      name: info.name || name,
      birthplace: info.birthplace || "不詳",
      background: (info.name || name) + "喺" + battle + "戰死，再冇返到營。",
      personality: "民心 -1、威望 -2。" + moodLine + coreLine,
      role: info.role || "",
      portrait: info.portrait || "",
      reason: "戰死"
    });
    if (typeof state.mood === "number" && (state.mood <= 0 || coreDeadCount() >= 3)) return "__mood__";
    if (choice.hold && nextOverride === choice.hold.success && choice.deathHoldNext) return choice.deathHoldNext;
    return choice.deathNext || "";
  }

  /* 對外只交快照，避免畫面直接改到局內狀態。 */
  function snapshot() {
    return {
      factionId: state.factionId,
      scenario: state.scenario,
      stats: copyStats(state.stats),
      flags: state.flags.slice(),
      roster: state.roster.slice(),
      currentEvent: state.currentEvent,
      view: resolveView(state.currentEvent),
      turnCount: state.turnCount,
      ending: state.ending ? {
        endingId: state.ending.endingId,
        title: state.ending.title,
        epithet: state.ending.epithet || "",
        desc: state.ending.desc,
        type: state.ending.type,
        isNewUnlock: state.ending.isNewUnlock
      } : null,
      period: state.period,
      periodName: periodName(),
      chapter: chapterIndex(),
      chapterLabel: chapterWords(chapterIndex()),
      notices: state.notices ? state.notices.slice() : [],
      pendingBios: copyBios(state.pendingBios),
      fallen: state.fallen.slice(),
      control: copyControl(state.control),
      here: state.here || "",
      sceneAtId: state.sceneAtId || "",
      resumeEventId: state.resumeEventId || "",
      mood: typeof state.mood === "number" ? state.mood : null,
      lordName: state.lordName || "",
      anminPoints: state.anminPoints || 0,
      beizhanPoints: state.beizhanPoints || 0,
      saveSeq: commitSaveSeq(),
      toasts: takeToasts(),
      peaks: peakLabels()
    };
  }

  function commitSaveSeq() {
    if (!saveCommit || state.ending) {
      saveCommit = false;
      return saveSeq;
    }
    saveCommit = false;
    if (window.GameStorage && typeof window.GameStorage.nextSaveSeq === "function") {
      try {
        saveSeq = window.GameStorage.nextSaveSeq();
        return saveSeq;
      } catch (err) {
        saveSeq += 1;
        return saveSeq;
      }
    }
    saveSeq += 1;
    return saveSeq;
  }

  function takeToasts() {
    var list = state.pendingToasts ? state.pendingToasts.slice() : [];
    state.pendingToasts = [];
    return list;
  }

  function peakLabels() {
    var labels = [];
    if (pressureOn("people")) labels.push("百姓擁你");
    if (pressureOn("food")) labels.push("糧足可戰");
    if (pressureOn("prestige")) labels.push("威名過江");
    return labels;
  }

  function cleanLordName(name) {
    var cleaned = String(name || "").replace(/[\s\u0000-\u001f]/g, "");
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);
    return cleaned || "劉備";
  }

  function startGame(factionId, lordName) {
    if (!window.SCENARIOS) {
      throw new Error("劇本資料尚未載入。");
    }
    if (typeof factionId !== "string" || !factionId) {
      throw new Error("請先選擇主公。");
    }
    var scenario = window.SCENARIOS[factionId];
    if (!scenario || typeof scenario !== "object") {
      throw new Error("找不到這位主公的劇本。");
    }
    var events = scenario.events;
    if (!events || !events.length) {
      throw new Error("此主公劇本尚未設定事件。");
    }

    var saved = checkpoint();
    state = createEmptyState();
    completedRun = null;
    state.factionId = factionId;
    state.lordName = cleanLordName(lordName || (scenario && scenario.name));
    state.scenario = scenario;
    state.stats = createStats(scenario.initialStats);
    state.roster = copyNames(scenario.initialRoster);
    rememberPeople(state.roster);
    state.mood = typeof scenario.initialMood === "number" ? scenario.initialMood : null;
    state.control = initialControl(scenario);
    if (scenario.periods && scenario.periods.length && scenario.periods[0].startEventId) {
      state.currentEvent = findEventById(scenario.periods[0].startEventId);
    }
    if (!state.currentEvent) state.currentEvent = pickStartEvent(events);
    if (!state.currentEvent) {
      restore(saved);
      throw new Error("此主公劇本尚未設定事件。");
    }
    saveCommit = true;
    presentEvent(state.currentEvent);
    return snapshot();
  }

  function chooseOption(choiceIndex) {
    if (!state.factionId || !state.scenario) {
      throw new Error("對局尚未開始，請先選擇主公。");
    }
    if (state.ending) {
      throw new Error("本局已經結束。");
    }
    if (!state.currentEvent) {
      throw new Error("目前沒有進行中的事件。");
    }

    var view = resolveView(state.currentEvent);
    var choices = view && view.choices ? view.choices : [];
    var indexInvalid = typeof choiceIndex !== "number" ||
      !isFinite(choiceIndex) ||
      Math.floor(choiceIndex) !== choiceIndex ||
      choiceIndex < 0 ||
      choiceIndex >= choices.length;
    if (indexInvalid || !choices[choiceIndex]) {
      throw new Error("沒有這個選項。");
    }

    var choice = choices[choiceIndex];
    if (choice.locked) {
      throw new Error("呢個選擇而家鎖住。");
    }
    var saved = checkpoint();
    saveCommit = true;
    try {
      if (state.currentEvent && state.currentEvent.beat) {
        applyEffect(choice.effect);
        if (typeof choice.setArmy === "number" && isFinite(choice.setArmy)) state.stats.army = choice.setArmy;
        var beatBurst = findBurstStat();
        if (beatBurst) {
          var beatExtreme = (state.scenario.extremeEndings || {})[beatBurst];
          if (!beatExtreme) throw new Error("找不到對應的極端結局。");
          clampStats();
          finishEnding(beatExtreme, beatExtreme.category || "extreme");
          return snapshot();
        }
        clampStats();
        noteThresholds();
        addFlags(choice.setFlags);
        if (choice.rejoin) rejoinSilent(choice.rejoin);
        state.turnCount += 1;
        var beatAnswered = state.currentEvent;
        rememberEvent(beatAnswered && beatAnswered.id);
        var hostId = state.beatHostId || (beatAnswered && beatAnswered.returnTo) || "";
        var host = findEventById(hostId);
        pushAfterLine(choice);
        if (!host) {
          settleFinalEnding();
          return snapshot();
        }
        presentEvent(host);
        return snapshot();
      }

      var nextOverride = null;
      var holdOk = false;
      refreshHoldReady();
      if (choice.hold) {
        if (holdSucceeds(choice.hold)) {
          nextOverride = choice.hold.success;
          addFlags(choice.hold.setFlags || ["held_xinye"]);
          holdOk = true;
        } else if (choice.hold.fail) {
          nextOverride = choice.hold.fail;
        }
      }

      applyEffect(choice.effect);
      if (typeof choice.setArmy === "number" && isFinite(choice.setArmy)) state.stats.army = choice.setArmy;
      applyFoodRaid(choice);
      applyPrestigePressure(choice);

      var burstKey = findBurstStat();
      if (burstKey) {
        var extremeEnding = (state.scenario.extremeEndings || {})[burstKey];
        if (!extremeEnding) throw new Error("找不到對應的極端結局。");
        clampStats();
        finishEnding(extremeEnding, extremeEnding.category || "extreme");
        return snapshot();
      }

      clampStats();
      noteThresholds();
      addFlags(choice.setFlags);
      if (choice.reopenZhuge) reopenZhuge();
      if (choice.decoyLeader) state.decoyLeader = choice.decoyLeader;
      applyPolicy(choice);
      changeRoster(choice.addRoster, choice.removeRoster);
      applyControl(choice.setControl);
      if (choice.setHere) state.here = choice.setHere;

      if (state.currentEvent && state.currentEvent.id === "crisis_pay") {
        removeFlags(["army_crisis_pending"]);
        addFlags(["army_crisis_resolved"]);
        if (choice.crisis === "granary") addFlags(["army_unpaid_risk"]);
        unlockCatalog("army_100");
        state.turnCount += 1;
        rememberEvent("crisis_pay");
        var resumed = resolveNextEvent(choice, null);
        if (!resumed) {
          settleFinalEnding();
          return snapshot();
        }
        if (resumed.needsAdvisor && advisorCount() === 0) {
          finishStory("liubei_no_advisor");
          return snapshot();
        }
        pushAfterLine(choice);
        presentEvent(resumed);
        return snapshot();
      }

      var deathNextId = applyDeath(choice, nextOverride);
      if (deathNextId === "__mood__") {
        finishStory("liubei_mood_break");
        return snapshot();
      }
      if (deathNextId !== null) {
        var burstAfter = findBurstStat();
        if (burstAfter) {
          var deathExtreme = (state.scenario.extremeEndings || {})[burstAfter];
          if (!deathExtreme) throw new Error("找不到對應的極端結局。");
          clampStats();
          finishEnding(deathExtreme, deathExtreme.category || "extreme");
          return snapshot();
        }
        clampStats();
        noteThresholds();
      }

      state.turnCount += 1;
      var answered = state.currentEvent;
      rememberEvent(answered && answered.id);

      if (choice.guanDecide) {
        addFlags(["left_to_guan"]);
        if (rageAtFeiOrZhao()) {
          applyEffect({ prestige: 1 });
          var rageBurst = findBurstStat();
          if (rageBurst) {
            var rageExtreme = (state.scenario.extremeEndings || {})[rageBurst];
            if (!rageExtreme) throw new Error("找不到對應的極端結局。");
            clampStats();
            finishEnding(rageExtreme, rageExtreme.category || "extreme");
            return snapshot();
          }
          clampStats();
          pushAfterLine(choice);
          presentEvent(findEventById("p14_fight"));
          return snapshot();
        }
        applyEffect({ prestige: 1, people: 1 });
        addFlags(["cao_released"]);
        var releaseBurst = findBurstStat();
        if (releaseBurst) {
          var releaseExtreme = (state.scenario.extremeEndings || {})[releaseBurst];
          if (!releaseExtreme) throw new Error("找不到對應的極端結局。");
          clampStats();
          finishEnding(releaseExtreme, releaseExtreme.category || "extreme");
          return snapshot();
        }
        clampStats();
        pushAfterLine(choice);
        finishStory("liubei_huarong_release");
        return snapshot();
      }

      if (choice.endingId && deathNextId) state.pendingEndingId = choice.endingId;
      else if (choice.endingId && choice.unlockCard) {
        var card = choice.endingId === "liubei_raid" ? unlockChibiCards(false) : unlockChibiCards(true);
        if (card) {
          state.deferEndingId = choice.endingId;
          state.notices.push(card);
          return snapshot();
        }
        var direct = findStoryEnding(choice.endingId);
        if (!direct) throw new Error("找不到本局結局。");
        direct = resolveEnding(direct);
        applyEndingState(direct);
        finishEnding(direct, direct.category || direct.type || "glory");
        return snapshot();
      }
      else if (choice.endingId) {
        var picked = findStoryEnding(choice.endingId);
        if (!picked) throw new Error("找不到本局結局。");
        picked = resolveEnding(picked);
        applyEndingState(picked);
        finishEnding(picked, picked.category || picked.type || "glory");
        return snapshot();
      }

      if (answered && answered.id && answered.id.indexOf("die_") === 0 && state.pendingEndingId) {
        var pendingId = state.pendingEndingId;
        state.pendingEndingId = "";
        pushAfterLine(choice);
        finishStory(pendingId);
        return snapshot();
      }

      var forcedDeath = deathNextId ? findEventById(deathNextId) : null;
      if (forcedDeath) state.resumeEventId = "";
      var nextEvent = forcedDeath || resolveNextEvent(choice, nextOverride);
      if (!nextEvent) {
        settleFinalEnding();
        return snapshot();
      }

      if (nextEvent.needsAdvisor && advisorCount() === 0) {
        finishStory("liubei_no_advisor");
        return snapshot();
      }

      if (shouldArmyCrisis()) {
        state.resumeEventId = nextEvent.id;
        /* 軍餉插播沿用剛才嗰場嘅地點圖，唔另備一張。 */
        state.sceneAtId = answered && answered.id ? answered.id : "";
        addFlags(["army_crisis_pending"]);
        pushAfterLine(choice);
        pushHoldNote(choice, holdOk);
        presentEvent(findEventById("crisis_pay"));
        return snapshot();
      }

      /* 插入只放喺兩期之間，唔好插喺「人殺到」同打法中間。危機場唔再抽插入。 */
      var betweenPeriods = nextEvent && isPeriodOpener(nextEvent) &&
        answered && answered.id !== "crisis_pay" &&
        typeof answered.stage === "number" && answered.stage !== nextEvent.stage;
      var followEntry = nextEvent && (nextEvent.id === "p14_order" || nextEvent.id === "p15_ash" || nextEvent.id === "p16_dawn");
      if (!forcedDeath && betweenPeriods && !followEntry && !state.insertUsed[answered.stage]) {
        if (Math.random() < insertChance(answered.stage)) {
          var insert = pickInsert(answered.stage);
          if (insert) {
            state.insertUsed[answered.stage] = true;
            state.resumeEventId = nextEvent.id;
            pushAfterLine(choice);
            pushHoldNote(choice, holdOk);
            presentEvent(insert);
            return snapshot();
          }
        }
      }

      pushAfterLine(choice);
      pushHoldNote(choice, holdOk);
      presentEvent(nextEvent);
      return snapshot();
    } catch (err) {
      saveCommit = false;
      restore(saved);
      throw err;
    }
  }

  function dismissBio() {
    if (state.pendingBios.length) state.pendingBios.shift();
    return snapshot();
  }

  function dismissNotice() {
    if (state.notices && state.notices.length) state.notices.shift();
    if ((!state.notices || !state.notices.length) && state.deferEndingId && !state.ending) {
      finishStory(state.deferEndingId);
      state.deferEndingId = "";
    }
    return snapshot();
  }

  function getState() {
    return snapshot();
  }

  function stringList(list) {
    var copy = [];
    if (!Array.isArray(list)) return copy;
    var i;
    for (i = 0; i < list.length; i++) {
      if (typeof list[i] === "string" && list[i]) copy.push(list[i]);
    }
    return copy;
  }

  function numberList(list) {
    var copy = [];
    if (!Array.isArray(list)) return copy;
    var i;
    for (i = 0; i < list.length; i++) {
      if (typeof list[i] === "number" && isFinite(list[i])) copy.push(list[i]);
    }
    return copy;
  }

  function copyNotices(list) {
    var copy = [];
    if (!list) return copy;
    var i;
    for (i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item) continue;
      copy.push({
        kind: item.kind || "",
        kicker: item.kicker || "",
        title: item.title || "",
        epithet: item.epithet || "",
        epithetExtra: item.epithetExtra || "",
        body: item.body || ""
      });
    }
    return copy;
  }

  function copySavedBios(list) {
    var copy = [];
    if (!Array.isArray(list)) return copy;
    var i;
    for (i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item || !item.name) continue;
      copy.push({
        name: item.name,
        birthplace: item.birthplace || "",
        background: item.background || "",
        personality: item.personality || "",
        role: item.role || "",
        portrait: item.portrait || "",
        reason: item.reason || ""
      });
    }
    return copy;
  }

  /* 打到一半可以閂頁。劇本本身唔存，返嚟用事件 id 揾返。 */
  function exportRun() {
    if (state.ending && completedRun) return completedRun;
    if (!state.factionId || !state.scenario || state.ending || !state.currentEvent || !state.currentEvent.id) {
      return null;
    }
    return {
      version: 1,
      factionId: state.factionId,
      lordName: state.lordName || "",
      stats: copyStats(state.stats),
      flags: state.flags.slice(),
      roster: state.roster.slice(),
      historyIds: state.historyIds.slice(),
      turnCount: state.turnCount,
      currentEventId: state.currentEvent.id,
      period: state.period,
      entryResolved: copyMap(state.entryResolved),
      pendingBios: copySavedBios(state.pendingBios),
      seenBios: state.seenBios.slice(),
      fallen: state.fallen.slice(),
      resumeEventId: state.resumeEventId || "",
      sceneAtId: state.sceneAtId || "",
      insertUsed: copyMap(state.insertUsed),
      control: copyControl(state.control),
      here: state.here || "",
      mood: typeof state.mood === "number" ? state.mood : null,
      notices: copyNotices(state.notices),
      seenStages: state.seenStages ? state.seenStages.slice() : [],
      xinyeSacked: !!state.xinyeSacked,
      xinyeHeld: !!state.xinyeHeld,
      decoyLeader: state.decoyLeader || "",
      chapterLabel: chapterWords(chapterIndex()),
      periodName: periodName(),
      anminPoints: state.anminPoints || 0,
      beizhanPoints: state.beizhanPoints || 0,
      pendingEndingId: state.pendingEndingId || "",
      deferEndingId: state.deferEndingId || "",
      beatHostId: state.beatHostId || "",
      saveSeq: saveSeq
    };
  }

  function resumeRun(data) {
    if (!data || data.version !== 1 || !data.factionId || !data.currentEventId) {
      throw new Error("搵唔到上一鋪。");
    }
    if (!window.SCENARIOS || !window.SCENARIOS[data.factionId]) {
      throw new Error("搵唔到上一鋪。");
    }
    var saved = checkpoint();
    state = createEmptyState();
    state.factionId = data.factionId;
    state.scenario = window.SCENARIOS[data.factionId];
    state.lordName = cleanLordName(data.lordName);
    state.stats = createStats(data.stats);
    state.flags = stringList(data.flags);
    state.roster = stringList(data.roster);
    state.historyIds = stringList(data.historyIds);
    state.turnCount = typeof data.turnCount === "number" && isFinite(data.turnCount) ? data.turnCount : 0;
    state.period = typeof data.period === "number" ? data.period : 0;
    state.entryResolved = copyMap(data.entryResolved);
    state.pendingBios = copySavedBios(data.pendingBios);
    state.seenBios = stringList(data.seenBios);
    state.fallen = stringList(data.fallen);
    state.resumeEventId = typeof data.resumeEventId === "string" ? data.resumeEventId : "";
    state.sceneAtId = typeof data.sceneAtId === "string" ? data.sceneAtId : "";
    state.insertUsed = copyMap(data.insertUsed);
    state.control = copyControl(data.control);
    state.here = typeof data.here === "string" ? data.here : "";
    state.mood = typeof data.mood === "number" && isFinite(data.mood) ? data.mood : null;
    state.notices = copyNotices(data.notices);
    state.seenStages = numberList(data.seenStages);
    state.xinyeSacked = !!data.xinyeSacked;
    state.xinyeHeld = !!data.xinyeHeld;
    state.decoyLeader = typeof data.decoyLeader === "string" ? data.decoyLeader : "";
    state.anminPoints = typeof data.anminPoints === "number" && isFinite(data.anminPoints) ? data.anminPoints : 0;
    state.beizhanPoints = typeof data.beizhanPoints === "number" && isFinite(data.beizhanPoints) ? data.beizhanPoints : 0;
    state.pendingEndingId = typeof data.pendingEndingId === "string" ? data.pendingEndingId : "";
    state.deferEndingId = typeof data.deferEndingId === "string" ? data.deferEndingId : "";
    state.beatHostId = typeof data.beatHostId === "string" ? data.beatHostId : "";
    saveSeq = typeof data.saveSeq === "number" && isFinite(data.saveSeq) ? data.saveSeq : 0;
    saveCommit = false;
    state.pendingToasts = [];
    if (data.completed && data.ending && data.ending.endingId) {
      state.ending = {
        endingId: data.ending.endingId,
        title: data.ending.title || "",
        epithet: data.ending.epithet || "",
        desc: data.ending.desc || "",
        type: data.ending.type || "true",
        isNewUnlock: false
      };
      completedRun = data;
      state.currentEvent = data.currentEventId ? findEventById(data.currentEventId) : null;
      return snapshot();
    }
    completedRun = null;
    state.currentEvent = findEventById(data.currentEventId);
    if (!state.currentEvent) {
      restore(saved);
      throw new Error("上一鋪嘅劇情對唔上，要由頭再嚟。");
    }
    return snapshot();
  }

  window.GameEngine = {
    startGame: startGame,
    chooseOption: chooseOption,
    dismissBio: dismissBio,
    dismissNotice: dismissNotice,
    getState: getState,
    exportRun: exportRun,
    resumeRun: resumeRun
  };
})();
