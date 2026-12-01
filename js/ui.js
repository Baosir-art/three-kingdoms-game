/* 畫面顯示：選主公、推進事件、結局與圖鑑 */
(function () {
  var STATS = [
    { key: "army", label: "兵力" },
    { key: "people", label: "民心" },
    { key: "food", label: "糧草" },
    { key: "prestige", label: "威望" }
  ];

  var ENDING_TYPES = {
    extreme: "極端數值",
    true: "正史",
    hidden: "隱藏改寫",
    death: "死亡敗亡",
    emperor: "登基稱帝",
    glory: "豐功偉績",
    path: "自立門戶"
  };

  var EXTREME_SLOTS = [
    ["army_0", "兵力歸零"],
    ["army_100", "兵力極盛"],
    ["people_0", "民心盡失"],
    ["people_100", "民心歸附"],
    ["food_0", "糧草斷絕"],
    ["food_100", "糧草充盈"],
    ["prestige_0", "威望墜地"],
    ["prestige_100", "威望極盛"]
  ];

  var EVENT_TITLES = {
    wuchao_raid: "官渡襲烏巢",
    wuhuan_campaign: "北伐烏桓",
    guojia_illness: "郭嘉病重",
    chibi_chain: "赤壁連環",
    chibi_fire: "火攻赤壁",
    imperial_title: "稱帝之議",
    unify_push: "一統南北",
    three_visits: "三顧草廬",
    pick_advisor: "另搵軍師",
    brother_oath: "兄弟拍板",
    sima_plan: "水鏡出計",
    meet_pangtong: "遇上龐統",
    meet_fazheng: "截住法正",
    rescue_tianfeng: "劫獄救田豐",
    grass_army: "草莽起兵",
    zhao_walkout: "趙雲翻臉",
    chibi_chaos: "赤壁趁亂",
    poach_liao: "挖張遼",
    poach_xunyou: "荀攸笑你",
    poach_xuhuang: "請徐晃飲酒",
    camp_split: "班底散檔",
    final_banner: "自己收科",
    cao_south: "曹操南下",
    red_cliffs_wu: "赤壁破曹",
    zhouyu_chaisang: "柴桑養傷",
    jianye_move: "遷都建業",
    hefei_battle: "合肥之戰",
    jingzhou_scheme: "荊州抉擇",
    wu_empire: "稱帝立吳"
  };

  var currentFaction = null;
  var nameReady = false;
  var lastDelta = "";
  var toastTimer = null;
  var busy = false;
  var manualBio = null;
  var galleryTab = "endings";
  var mapPin = null;
  var debugOverride = null;
  var shownPortrait = "";
  var portraitToken = 0;
  var endingHoldUntil = 0;
  var chapterToken = 0;
  var chapterArmed = false;
  var sceneKeyShown = "";
  var sceneFront = 0;

  function byId(id) {
    return document.getElementById(id);
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function showScreen(name) {
    ["select", "play", "ending"].forEach(function (key) {
      byId("screen-" + key).hidden = key !== name;
    });
    document.body.classList.toggle("is-front", name === "select");
    document.body.classList.toggle("is-playing", name === "play");
    if (name !== "play") hideScene();
  }

  function debugEnabled() {
    if (debugOverride !== null) return debugOverride;
    try {
      if (/[?&]debug=1(?:&|$)/.test(window.location.search)) return true;
      if (window.localStorage && window.localStorage.getItem("tk.debug") === "1") return true;
    } catch (err) {
      return false;
    }
    return false;
  }

  function applyDebug() {
    var node = byId("play-debug");
    if (node) node.hidden = !debugEnabled();
  }

  function toggleDebug() {
    debugOverride = !debugEnabled();
    try {
      window.localStorage.setItem("tk.debug", debugOverride ? "1" : "0");
    } catch (err) {
      return;
    }
    applyDebug();
  }

  function endingSoonText(endingId) {
    var chibi = [
      "liubei_east_wind", "liubei_raid", "liubei_retreat", "liubei_death_battle",
      "liubei_true", "liubei_city_fire", "liubei_city_raid", "liubei_city_retreat"
    ];
    var west = [
      "liubei_warlord", "liubei_lied_brother", "liubei_wuxi_grudge", "liubei_empty_hands"
    ];
    var huarongD = ["liubei_huarong_release", "liubei_huarong_fled", "liubei_city_huarong_release", "liubei_city_huarong_fled"];
    var huarongE = ["liubei_huarong_slay", "liubei_huarong_capture", "liubei_city_huarong_slay", "liubei_city_huarong_capture"];
    var stalemateF = ["liubei_true_hold", "liubei_true_rift", "liubei_true_press", "liubei_true_press_gain", "liubei_city_true_hold", "liubei_city_true_rift", "liubei_city_true_press", "liubei_city_true_press_gain"];
    var jianglingG = ["liubei_jl_stand", "liubei_jl_truce", "liubei_jl_fei_leave", "liubei_jl_wuxi_still", "liubei_jl_wuxi_ease", "liubei_jl_fall"];
    if (huarongD.indexOf(endingId) !== -1) return "華容呢一段收到呢度。南郡尚未寫入。";
    if (huarongE.indexOf(endingId) !== -1) return "華容呢一段收到呢度。曹操已唔再係北軍之主，往後尚未寫入。";
    if (stalemateF.indexOf(endingId) !== -1) return "江上未分勝負呢一段，收到呢度。南郡尚未寫入。";
    if (jianglingG.indexOf(endingId) !== -1) return "江陵斷盟呢一段，收到呢度。往後尚未寫入。";
    if (chibi.indexOf(endingId) !== -1) return "江上呢一段收到呢度。華容同南郡，尚未寫入。";
    if (west.indexOf(endingId) !== -1) return "你冇行赤壁江上，而係由漢水入武陵、取江陵。呢條路到呢度收科。";
    if (endingId) return "呢一鋪到此為止。";
    return "";
  }

  function armyFillMax(value, scenario) {
    var segments = scenario && scenario.armyScale && scenario.armyScale.segments;
    if (!segments || !segments.length) return statMax(scenario, "army");
    var i;
    for (i = 0; i < segments.length; i++) {
      if (value <= segments[i]) return segments[i];
    }
    return segments[segments.length - 1];
  }

  function statMax(scenario, key) {
    if (key === "army" && scenario && scenario.armyScale && typeof scenario.armyScale.max === "number") {
      return scenario.armyScale.max;
    }
    return 100;
  }

  function formatStat(value, max, key) {
    var rounded = Math.round(value);
    if (key === "army" && max > 100) return rounded.toLocaleString("zh-Hant") + " 人";
    return String(rounded);
  }

  function activeEvent(state) {
    return (state && state.view) || (state && state.currentEvent) || null;
  }

  function formatDelta(effect) {
    var parts = [];
    STATS.forEach(function (stat) {
      var value = effect && effect[stat.key];
      if (typeof value !== "number" || !isFinite(value) || value === 0) return;
      parts.push(stat.label + " " + (value > 0 ? "+" : "") + value);
    });
    return parts.length ? parts.join("、") : "四維沒有變動";
  }

  function formatChoiceDelta(effect) {
    var parts = [];
    STATS.forEach(function (stat) {
      var value = effect && effect[stat.key];
      if (typeof value !== "number" || !isFinite(value) || value === 0) return;
      parts.push((value > 0 ? "+" : "") + value + " " + stat.label);
    });
    return parts.join("、");
  }

  var SPECIAL_LABELS = {
    recruit: "特別事件 · 招募",
    attack: "特別事件 · 攻打",
    fork: "特別事件 · 抉擇"
  };

  function showToast(text) {
    var toast = byId("toast");
    toast.textContent = text;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2200);
  }

  function setDelta(text) {
    lastDelta = text || "";
    ["play-delta", "ending-delta"].forEach(function (id) {
      var node = byId(id);
      node.textContent = lastDelta ? "上次變動：" + lastDelta : "";
      node.hidden = !lastDelta;
    });
  }

  function paintMeter(meter, value, fillMax, label) {
    var valueNode = meter.querySelector(".meter-value");
    var fill = meter.querySelector(".meter-fill");
    if (!valueNode || !fill) return;
    if (typeof value !== "number" || !isFinite(value)) {
      valueNode.textContent = "—";
      fill.style.width = "0%";
      fill.classList.remove("is-low", "is-high");
      return;
    }
    var shown = Math.max(0, Math.min(fillMax, value));
    var ratio = fillMax ? shown / fillMax : 0;
    valueNode.textContent = label;
    fill.style.width = (ratio * 100) + "%";
    fill.classList.toggle("is-low", ratio <= 0.2);
    fill.classList.toggle("is-high", ratio >= 0.8);
  }

  function renderMeters(stats, scenario, mood) {
    var wrap = byId("meters");
    STATS.forEach(function (stat) {
      var meter = document.querySelector('.meter[data-stat="' + stat.key + '"]');
      if (!meter) return;
      if (!stats) {
        paintMeter(meter, null, 1, "—");
        return;
      }
      var scaleMax = statMax(scenario, stat.key);
      var value = stats[stat.key];
      var fillMax = stat.key === "army" ? armyFillMax(value, scenario) : scaleMax;
      paintMeter(meter, value, fillMax, formatStat(Math.max(0, value), scaleMax, stat.key));
      if (stat.key === "army") {
        var caption = meter.querySelector(".meter-caption");
        if (caption) caption.textContent = scenario && scenario.armyScale && scenario.armyScale.max > 100 ? "糧餉線 八萬" : "";
      }
    });
    var moodMeter = document.querySelector('.meter[data-stat="mood"]');
    var showMood = typeof mood === "number" && isFinite(mood);
    if (moodMeter) {
      moodMeter.hidden = !showMood;
      paintMeter(moodMeter, showMood ? Math.max(0, mood) : null, 100, showMood ? String(Math.max(0, Math.round(mood))) : "—");
    }
    if (wrap) wrap.classList.toggle("has-mood", showMood);
  }

  function renderPolicy(state) {
    var bar = byId("policy-bar");
    if (!bar) return;
    var show = state && state.scenario && state.scenario.id === "liubei" && state.period >= 1 && state.period <= 4 && !state.ending;
    bar.hidden = !show;
    if (!show) return;
    clearNode(bar);
    var name = document.createElement("span");
    name.className = "policy-name";
    name.textContent = "新野方針";
    bar.appendChild(name);
    var flags = state.flags || [];
    [
      ["xinye_anmin", "安民", state.anminPoints || 0],
      ["xinye_qingxian", "請賢", 0],
      ["xinye_beizhan", "備戰", state.beizhanPoints || 0],
      ["xinye_zhengjun", "整軍", 0]
    ].forEach(function (cell) {
      var done = flags.indexOf(cell[0]) !== -1;
      var started = !done && cell[2] > 0;
      var item = document.createElement("span");
      item.className = "policy-cell" + (done ? " is-done" : (started ? " is-on" : ""));
      var mark = document.createElement("i");
      mark.setAttribute("aria-hidden", "true");
      if (done) mark.textContent = "✓";
      item.appendChild(mark);
      item.appendChild(document.createTextNode(cell[1]));
      bar.appendChild(item);
    });
  }

  function renderRunLabel(state) {
    var label = byId("run-label");
    var period = byId("period-label");
    if (!state || !state.scenario) {
      label.textContent = "尚未出征";
      if (period) {
        period.hidden = true;
        period.textContent = "";
      }
      return;
    }
    label.textContent = state.scenario.faction + " · " + (state.lordName || state.scenario.name);
    if (!period) return;
    if (state.periodName) {
      period.hidden = false;
      var periodText = (state.chapterLabel || ("第 " + state.period + " 章")) + "：" + state.periodName;
      if (state.peaks && state.peaks.length) periodText += " · " + state.peaks.join(" · ");
      period.textContent = periodText;
    } else {
      period.hidden = true;
      period.textContent = "";
    }
  }

  function chanceWords(pct) {
    if (pct === 10) return "一成";
    if (pct === 15) return "一成半";
    if (pct === 20) return "兩成";
    if (pct === 25) return "兩成半";
    if (pct === 30) return "三成";
    if (pct === 35) return "三成半";
    if (pct === 40) return "四成";
    return pct + "%";
  }

  function renderPlay(state) {
    var event = activeEvent(state);
    byId("play-year").textContent = event && event.year ? "公元" + event.year + "年" : "";
    byId("play-who").textContent = event && event.character ? event.character : "";
    var title = byId("play-title");
    var titled = event && (event.title || EVENT_TITLES[event.id]);
    title.textContent = titled || (event ? event.character : "");
    var special = byId("play-special");
    if (special) {
      var specialText = event && SPECIAL_LABELS[event.special];
      special.hidden = !specialText;
      special.textContent = specialText || "";
    }
    byId("play-dialogue").textContent = event && event.dialogue ? event.dialogue : "";
    renderThreshold(event, state);
    renderStagePortrait(event, state);

    byId("play-debug").textContent = "回合 " + state.turnCount +
      " · 階段 " + (event && event.stage ? event.stage : "—") +
      " · " + (event && event.id ? event.id : "—");
    applyDebug();

    var choices = byId("play-choices");
    clearNode(choices);
    (event && event.choices ? event.choices : []).forEach(function (choice, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = choice.locked ? "choice-btn is-locked" : "choice-btn";
      if (choice.locked) {
        button.setAttribute("aria-disabled", "true");
        button.setAttribute("data-action", "locked-choice");
      } else {
        button.setAttribute("data-action", "choose");
        button.setAttribute("data-index", String(index));
      }
      var label = document.createElement("span");
      label.className = "choice-label";
      if (choice.locked) {
        var lock = document.createElement("span");
        lock.className = "choice-lock";
        lock.setAttribute("aria-hidden", "true");
        lock.innerHTML = "<svg viewBox=\"0 0 28 16\" width=\"28\" height=\"16\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"1.2\" y=\"3\" width=\"11\" height=\"10\" rx=\"5\"></rect><rect x=\"11.2\" y=\"3\" width=\"11\" height=\"10\" rx=\"5\"></rect></g><path d=\"M6 1.2 L22 14.8 M22 1.2 L6 14.8\" stroke=\"#6e241c\" stroke-width=\"1.8\"></path></svg>";
        label.appendChild(lock);
      }
      label.appendChild(document.createTextNode(choice.text));
      button.appendChild(label);
      if (choice.locked) {
        choices.appendChild(button);
        return;
      }
      var deltaText = formatChoiceDelta(choice.effect);
      var rosterNote = [];
      if (typeof choice.setArmy === "number") rosterNote.push("兵力改為 " + choice.setArmy.toLocaleString());
      if (choice.addRoster && choice.addRoster.length) rosterNote.push(choice.addRoster.join("、") + " 加入");
      if (choice.removeRoster && choice.removeRoster.length) rosterNote.push(choice.removeRoster.join("、") + " 離開");
      var aside = [deltaText].concat(rosterNote).filter(Boolean).join("、");
      if (aside) {
        var delta = document.createElement("span");
        delta.className = "choice-delta";
        delta.textContent = aside;
        button.appendChild(delta);
      }
      if (choice.policyLabel) {
        var policy = document.createElement("span");
        policy.className = "choice-policy";
        policy.textContent = choice.policyLabel;
        button.appendChild(policy);
      }
      if (choice.deathChance && choice.deathTarget && state.roster && state.roster.indexOf(choice.deathTarget) !== -1) {
        var risk = document.createElement("span");
        risk.className = "choice-delta choice-risk";
        var pct = Math.round(choice.deathChance * 100);
        risk.textContent = chanceWords(pct) + "機會戰死：" + choice.deathTarget;
        button.appendChild(risk);
      }
      choices.appendChild(button);
    });

    setDelta(lastDelta);
    showScreen("play");
    title.focus();
  }

  function renderEnding(state) {
    var ending = state.ending;
    byId("ending-type").textContent = ending ? (ENDING_TYPES[ending.type] || ending.type) : "";
    byId("ending-new").hidden = !(ending && ending.isNewUnlock);
    var lord = byId("ending-lord");
    if (lord) {
      lord.textContent = state && state.lordName ? state.lordName : "";
      lord.hidden = !(state && state.lordName);
    }
    var title = byId("ending-title");
    title.textContent = ending ? ending.title : "";
    var epithet = byId("ending-epithet");
    var epithetLine = ending && ending.epithet ? ending.epithet : "";
    if (epithet) {
      epithet.textContent = epithetLine;
      epithet.hidden = !epithetLine;
    }
    byId("ending-desc").textContent = ending ? ending.desc : "";

    var list = byId("ending-stats");
    clearNode(list);
    STATS.forEach(function (stat) {
      var wrap = document.createElement("div");
      var term = document.createElement("span");
      var desc = document.createElement("span");
      term.className = "final-label";
      desc.className = "final-num";
      term.textContent = stat.label;
      desc.textContent = formatStat(state.stats[stat.key], statMax(state.scenario, stat.key), stat.key);
      wrap.appendChild(term);
      wrap.appendChild(desc);
      list.appendChild(wrap);
    });

    var soon = byId("ending-soon");
    if (soon) soon.textContent = endingSoonText(ending && ending.endingId);
    setDelta(lastDelta);
    var notice = byId("notice-modal");
    if (notice) notice.hidden = true;
    var bio = byId("bio-modal");
    if (bio && !manualBio) bio.hidden = true;
    chapterToken += 1;
    chapterArmed = false;
    showScreen("ending");
    endingHoldUntil = Date.now() + 800;
    var actions = document.querySelector("#screen-ending .ending-actions");
    if (actions) actions.style.pointerEvents = "none";
    setTimeout(function () {
      if (Date.now() + 50 < endingHoldUntil) return;
      if (actions) actions.style.pointerEvents = "";
    }, 800);
    title.focus();
  }

  function renderThreshold(event, state) {
    var node = byId("play-threshold");
    if (!node) return;
    var ids = { p1_xinye: 1, p1_gate: 1, p2_visits: 1 };
    if (!event || !ids[event.id] || !state || !state.stats) {
      node.hidden = true;
      node.textContent = "";
      return;
    }
    node.hidden = false;
    node.textContent = "民心 " + Math.round(state.stats.people) + "／60　威望 " + Math.round(state.stats.prestige) + "／55";
  }

  function stageUrls(name) {
    return {
      webp: encodeURI("assets/portraits/" + name + ".webp"),
      jpg: encodeURI("assets/portraits/" + name + ".jpg")
    };
  }

  function renderStagePortrait(event, state) {
    var figure = byId("play-portrait");
    if (!figure) return;
    var name = event && event.character ? event.character : "";
    if (!name) {
      figure.hidden = true;
      shownPortrait = "";
      return;
    }
      figure.hidden = false;
      figure.classList.toggle("is-empty", !(state && state.scenario && state.scenario.bios && state.scenario.bios[name] && state.scenario.bios[name].portrait));
      if (name === shownPortrait) return;
    var bios = state && state.scenario && state.scenario.bios ? state.scenario.bios : {};
    var info = bios[name] || {};
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var hadPortrait = !!shownPortrait;
    shownPortrait = name;
    portraitToken += 1;
    function paint() {
      var img = byId("play-portrait-img");
      var seal = byId("play-portrait-seal");
      var caption = byId("play-portrait-name");
      if (caption) caption.textContent = name;
      if (info.portrait) {
        var urls = stageUrls(name);
        if (seal) seal.hidden = true;
        if (img) {
          img.hidden = false;
          img.alt = name;
          img.dataset.fallback = "";
          img.onerror = function () {
            if (img.dataset.fallback === "jpg") {
              img.hidden = true;
              if (seal) {
                seal.hidden = false;
                seal.textContent = "";
                var mark = document.createElement("span");
                mark.textContent = name;
                seal.appendChild(mark);
              }
              return;
            }
            img.dataset.fallback = "jpg";
            img.src = urls.jpg;
          };
          img.src = urls.webp;
        }
      } else {
        if (img) {
          img.hidden = true;
          img.removeAttribute("src");
          img.alt = "";
        }
        if (seal) {
          seal.hidden = false;
          seal.textContent = "";
          var mark = document.createElement("span");
          mark.textContent = name;
          seal.appendChild(mark);
        }
      }
      figure.classList.remove("is-fading");
    }
    paint();
    if (!reduce && hadPortrait) {
      figure.classList.add("is-fading");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          figure.classList.remove("is-fading");
        });
      });
    }
  }

  function endingEntries(scenario) {
    if (scenario.endingCatalog && scenario.endingCatalog.length) {
      return scenario.endingCatalog.map(function (item) {
        return {
          ending: item,
          type: item.category || item.type || "extreme",
          slot: item.slot || ""
        };
      });
    }
    var entries = [];
    var extremes = scenario.extremeEndings || {};
    EXTREME_SLOTS.forEach(function (slot) {
      if (extremes[slot[0]]) entries.push({ ending: extremes[slot[0]], type: "extreme", slot: slot[1] });
    });
    if (scenario.trueEnding) entries.push({ ending: scenario.trueEnding, type: "true", slot: "正史結局" });
    if (scenario.hiddenEnding) entries.push({ ending: scenario.hiddenEnding, type: "hidden", slot: "隱藏結局" });
    return entries;
  }

  function renderGallery() {
    var body = byId("gallery-body");
    clearNode(body);
    var title = byId("gallery-title");
    if (title) title.textContent = galleryTab === "people" ? "人物圖鑑" : "成就圖鑑";
    document.querySelectorAll("[data-action='gallery-tab']").forEach(function (button) {
      button.classList.toggle("is-on", button.getAttribute("data-tab") === galleryTab);
    });
    if (galleryTab === "people") {
      renderPeopleGallery(body);
      return;
    }
    var scenarios = window.SCENARIOS || {};
    var stats = window.GameStorage.getUnlockStats(scenarios);
    var overall = stats.overall || { unlocked: 0, total: 0 };
    byId("gallery-overall").textContent = "成就 " + overall.unlocked + " / " + overall.total;

    Object.keys(scenarios).forEach(function (key) {
      var scenario = scenarios[key];
      if (!scenario || !scenario.id) return;
      var block = document.createElement("section");
      block.className = "faction-block";
      var count = stats[scenario.id] || { unlocked: 0, total: 0 };
      var heading = document.createElement("h3");
      heading.textContent = scenario.name + " · " + scenario.faction + "　" + count.unlocked + " / " + count.total;
      block.appendChild(heading);

      var list = document.createElement("ul");
      list.className = "ending-list";
      endingEntries(scenario).forEach(function (entry) {
        var unlocked = window.GameStorage.isUnlocked(scenario.id, entry.ending.id);
        var row = document.createElement("li");
        row.className = "ending-row " + (unlocked ? "is-unlocked" : "is-locked");
        var slot = document.createElement("span");
        slot.className = "ending-slot";
        slot.textContent = entry.slot;
        var kind = document.createElement("span");
        kind.className = "ending-kind";
        kind.textContent = ENDING_TYPES[entry.type];
        var name = document.createElement("strong");
        name.className = "ending-name";
        name.textContent = unlocked ? entry.ending.title : "未解鎖";
        row.appendChild(slot);
        row.appendChild(kind);
        row.appendChild(name);
        if (unlocked && entry.ending.epithet) {
          var epithetLine = document.createElement("p");
          epithetLine.className = "ending-epithet";
          epithetLine.textContent = entry.ending.epithet;
          row.appendChild(epithetLine);
        }
        if (unlocked && entry.ending.desc) {
          var brief = document.createElement("p");
          brief.className = "ending-brief";
          brief.textContent = entry.ending.desc;
          row.appendChild(brief);
        }
        list.appendChild(row);
      });
      block.appendChild(list);
      body.appendChild(block);
    });
  }

  function portraitNode(info, unlocked) {
    var frame = document.createElement("div");
    frame.className = "portrait" + (unlocked ? "" : " is-empty") + (unlocked && info.portrait ? " has-photo" : "");
    if (unlocked && info.portrait && info.name) {
      var img = document.createElement("img");
      img.src = encodeURI("assets/portraits/thumbs/" + info.name + ".webp");
      img.alt = info.name || "";
      img.addEventListener("error", function () {
        frame.classList.remove("has-photo");
        img.remove();
        var mark = document.createElement("span");
        mark.className = "portrait-mark";
        mark.textContent = info.role === "軍師" ? "師" : "將";
        var wait = document.createElement("span");
        wait.className = "portrait-wait";
        wait.textContent = "畫像未補";
        frame.appendChild(mark);
        frame.appendChild(wait);
      });
      frame.appendChild(img);
      return frame;
    }
    var mark = document.createElement("span");
    mark.className = "portrait-mark";
    mark.textContent = unlocked ? (info.role === "軍師" ? "師" : "將") : "？";
    var wait = document.createElement("span");
    wait.className = "portrait-wait";
    wait.textContent = unlocked ? "畫像未補" : "未收集";
    frame.appendChild(mark);
    frame.appendChild(wait);
    return frame;
  }

  function renderPeopleGallery(body) {
    var scenarios = window.SCENARIOS || {};
    var bios = {};
    Object.keys(scenarios).forEach(function (key) {
      var scenario = scenarios[key];
      var book = scenario && scenario.bios ? scenario.bios : {};
      Object.keys(book).forEach(function (name) {
        if (!bios[name]) bios[name] = book[name];
      });
    });
    var names = Object.keys(bios).filter(function (name) {
      return !(bios[name] && bios[name].role === "主公");
    });
    var unlockedCount = names.filter(function (name) {
      return window.GameStorage.isPersonUnlocked(name);
    }).length;
    byId("gallery-overall").textContent = "人物 " + unlockedCount + " / " + names.length;
    ["武將", "軍師"].forEach(function (role) {
      var group = names.filter(function (name) {
        return bios[name] && bios[name].role === role;
      });
      if (!group.length) return;
      var block = document.createElement("section");
      block.className = "faction-block";
      var heading = document.createElement("h3");
      heading.textContent = role;
      block.appendChild(heading);
      var list = document.createElement("ul");
      list.className = "people-grid";
      group.forEach(function (name) {
        var info = bios[name] || {};
        var unlocked = window.GameStorage.isPersonUnlocked(name);
        var row = document.createElement("li");
        row.className = "person-card " + (unlocked ? "is-unlocked" : "is-locked");
        row.appendChild(portraitNode(info, unlocked));
        var who = document.createElement("strong");
        who.textContent = unlocked ? (info.name || name) : "未收集";
        row.appendChild(who);
        if (unlocked) {
          var place = document.createElement("span");
          place.textContent = (info.role || "") + (info.birthplace ? " · " + info.birthplace : "");
          var brief = document.createElement("p");
          brief.textContent = info.background || "";
          row.appendChild(place);
          row.appendChild(brief);
        }
        list.appendChild(row);
      });
      block.appendChild(list);
      body.appendChild(block);
    });
  }

  function openGallery() {
    renderGallery();
    byId("gallery").hidden = false;
    document.body.classList.add("modal-open");
  }

  function closeGallery() {
    byId("gallery").hidden = true;
    document.body.classList.remove("modal-open");
  }

  function changeText(choice) {
    var parts = [];
    var delta = formatDelta(choice.effect);
    if (delta && delta !== "四維沒有變動") parts.push(delta);
    if (choice.addRoster && choice.addRoster.length) parts.push(choice.addRoster.join("、") + " 加入");
    if (choice.removeRoster && choice.removeRoster.length) parts.push(choice.removeRoster.join("、") + " 離開");
    return parts.length ? parts.join("、") : "局面沒有大變";
  }

  function closeRoster() {
    var modal = byId("roster-modal");
    if (modal) modal.hidden = true;
  }

  function closeMap() {
    var modal = byId("map-modal");
    if (modal) modal.hidden = true;
    mapPin = null;
  }

  function mapOwnerId(state, region) {
    if (state.control && state.control[region.id]) return state.control[region.id];
    return region.owner || "";
  }

  function factionClass(ownerId) {
    if (ownerId === "cao" || ownerId === "sun" || ownerId === "liubei" || ownerId === "allied" || ownerId === "man") return ownerId;
    return "other";
  }

  var FACTION_MARK = {
    cao: "魏",
    sun: "吳",
    liubei: "蜀",
    allied: "聯",
    liubiao: "荊",
    liuqi: "夏",
    liuzhang: "益",
    zhanglu: "漢",
    contested: "爭",
    man: "蠻"
  };

  function zoneMark(cities, state, regions) {
    var tally = {};
    var best = "";
    var bestN = 0;
    for (var i = 0; i < cities.length; i++) {
      var owner = "";
      var id = cities[i];
      if (state.control && state.control[id]) owner = state.control[id];
      else {
        for (var r = 0; r < regions.length; r++) {
          if (regions[r].id === id) owner = regions[r].owner || "";
        }
      }
      var mark = FACTION_MARK[owner] || "？";
      tally[mark] = (tally[mark] || 0) + 1;
      if (tally[mark] > bestN) {
        best = mark;
        bestN = tally[mark];
      }
    }
    return best;
  }

  function showMapCard(id) {
    var card = byId("map-card");
    var state = window.GameEngine.getState();
    var scenario = state.scenario;
    var regions = scenario && scenario.mapRegions ? scenario.mapRegions : [];
    var region = null;
    for (var i = 0; i < regions.length; i++) {
      if (regions[i].id === id) region = regions[i];
    }
    if (!card || !region) return;
    var names = scenario.ownerNames || {};
    var ownerId = mapOwnerId(state, region);
    card.hidden = false;
    card.className = "map-card owner-" + factionClass(ownerId);
    byId("map-card-name").textContent = region.name;
    byId("map-card-owner").textContent = "而家歸：" + (names[ownerId] || "未明");
    byId("map-card-blurb").textContent = region.blurb || region.area || "";
  }

  function renderMap() {
    var body = byId("map-body");
    var state = window.GameEngine.getState();
    clearNode(body);
    var scenario = state.scenario;
    var regions = scenario && scenario.mapRegions ? scenario.mapRegions : [];
    if (!regions.length) {
      var empty = document.createElement("p");
      empty.className = "roster-empty";
      empty.textContent = "呢條線暫時未有地圖。";
      body.appendChild(empty);
      return;
    }

    var scroll = document.createElement("div");
    scroll.className = "map-scroll";
    var stage = document.createElement("div");
    stage.className = "map-stage";
    stage.innerHTML = mapSvgMarkup(state, regions);
    scroll.appendChild(stage);
    var card = document.createElement("div");
    card.id = "map-card";
    card.className = "map-card";
    card.hidden = true;
    card.innerHTML = "<strong id=\"map-card-name\"></strong><span id=\"map-card-owner\"></span><p id=\"map-card-blurb\"></p>";
    var frame = document.createElement("div");
    frame.className = "map-frame";
    frame.appendChild(scroll);
    frame.appendChild(card);
    body.appendChild(frame);
    var hereNode = stage.querySelector(".is-here");
    var svgNode = stage.querySelector(".map-svg");
    if (hereNode && svgNode && svgNode.viewBox && svgNode.viewBox.baseVal) {
      var match = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(hereNode.getAttribute("transform") || "");
      var box = svgNode.getBoundingClientRect();
      var view = scroll.getBoundingClientRect();
      var vb = svgNode.viewBox.baseVal;
      if (match && box.width && vb.width) {
        var scaleX = box.width / vb.width;
        var scaleY = box.height / vb.height;
        var cx = box.left + Number(match[1]) * scaleX;
        var cy = box.top + Number(match[2]) * scaleY;
        scroll.scrollLeft += cx - view.left - view.width / 2;
        scroll.scrollTop += cy - view.top - view.height / 2;
      }
    }

    var legend = document.createElement("div");
    legend.className = "map-legend";
    legend.innerHTML = "" +
      "<span><i class=\"swatch owner-cao\"></i>曹操</span>" +
      "<span><i class=\"swatch owner-sun\"></i>孫權</span>" +
      "<span><i class=\"swatch owner-liubei\"></i>劉備</span>" +
      "<span><i class=\"swatch owner-allied\"></i>聯軍</span>" +
      "<span><i class=\"swatch owner-man\"></i>五溪蠻</span>" +
      "<span><i class=\"swatch owner-other\"></i>其他</span>" +
      "<span><i class=\"swatch here-mark\"></i>主公所在</span>";
    body.appendChild(legend);

    var note = document.createElement("p");
    note.className = "map-note";
    note.textContent = "點城池睇歸邊個。金色「主」字就係你而家行到嘅城。手機可以拖動地圖。";
    body.appendChild(note);

    var cities = stage.querySelectorAll("[data-city]");
    for (var c = 0; c < cities.length; c++) {
      (function (node) {
        node.addEventListener("mouseenter", function () {
          showMapCard(node.getAttribute("data-city"));
        });
        node.addEventListener("mouseleave", function () {
          if (mapPin) return;
          var card = byId("map-card");
          if (card) card.hidden = true;
        });
        node.addEventListener("focus", function () {
          showMapCard(node.getAttribute("data-city"));
        });
      })(cities[c]);
    }
    stage.addEventListener("click", function (event) {
      var node = event.target;
      if (node && node.closest && node.closest("[data-city]")) return;
      mapPin = null;
      var card = byId("map-card");
      if (card) card.hidden = true;
    });
    if (mapPin) showMapCard(mapPin);
  }

  function castleMarkup(here) {
    var badge = here
      ? "<g class=\"map-here\"><path d=\"M0 -48 l7 7 -7 7 -7 -7 z\"></path><text y=\"-44\">主</text></g>"
      : "";
    return "" +
      "<ellipse class=\"castle-shadow\" cx=\"0\" cy=\"12\" rx=\"18\" ry=\"5\"></ellipse>" +
      "<path class=\"castle-left\" d=\"M-15 7 L0 15 L0 -8 L-15 -16 Z\"></path>" +
      "<path class=\"castle-right\" d=\"M15 7 L0 15 L0 -8 L15 -16 Z\"></path>" +
      "<path class=\"castle-roof\" d=\"M-17 -14 L0 -24 L17 -14 L0 -6 Z\"></path>" +
      "<path class=\"castle-left\" d=\"M-17 -10 L-17 -20 L-9 -16 L-9 -6 Z\"></path>" +
      "<path class=\"castle-roof\" d=\"M-20 -20 L-13 -27 L-6 -20 L-13 -15 Z\"></path>" +
      "<path class=\"castle-right\" d=\"M17 -10 L17 -20 L9 -16 L9 -6 Z\"></path>" +
      "<path class=\"castle-roof\" d=\"M20 -20 L13 -27 L6 -20 L13 -15 Z\"></path>" +
      "<path class=\"castle-door\" d=\"M-4 11 L0 13 L0 3 L-4 1 Z\"></path>" +
      "<line class=\"map-pole\" x1=\"0\" y1=\"-24\" x2=\"0\" y2=\"-36\"></line>" +
      "<path class=\"map-flag\" d=\"M0 -36 l12 4 -12 4 z\"></path>" +
      badge;
  }

  function mapSvgMarkup(state, regions) {
    var zones = [
      { d: "M790 96 L990 68 L1055 140 L1002 206 L868 190 L824 168 Z", fill: "#8eae72", mark: "遼東", x: 930, y: 148, size: 34 },
      { d: "M292 100 L640 62 L790 96 L824 168 L748 228 L520 252 L302 236 L268 172 Z", fill: "#8fba6e", cities: ["luoyang", "guandu", "xuchang", "wancheng"], x: 575, y: 168, size: 78 },
      { d: "M70 170 L200 96 L292 100 L268 172 L302 236 L148 252 L68 214 Z", fill: "#9dc47a", cities: ["changan"], x: 118, y: 224, size: 36 },
      { d: "M68 214 L148 252 L302 236 L268 348 L226 478 L92 508 L46 360 Z", fill: "#6ea25d", cities: ["hanzhong", "chengdu", "bajun", "linjiang"], x: 175, y: 400, size: 64 },
      { d: "M302 236 L520 252 L648 312 L592 428 L392 496 L226 478 L268 348 Z", fill: "#7eb368", cities: ["xinye", "fancheng", "xiangyang", "changban", "jiangling", "jiangxia", "hanshui", "jingshan"], x: 430, y: 390, size: 72 },
      { d: "M648 312 L748 228 L824 168 L868 190 L1002 206 L1048 310 L972 418 L748 478 L592 428 Z", fill: "#62a878", cities: ["wulin", "chibi", "chaisang", "jianye", "wujun"], x: 860, y: 330, size: 76 },
      { d: "M92 508 L226 478 L392 496 L592 428 L748 478 L820 555 L500 620 L170 598 L70 540 Z", fill: "#5c9458", cities: ["wuling"], x: 470, y: 575, size: 40 }
    ];

    var fills = "";
    var marks = "";
    var borders = "";
    for (var z = 0; z < zones.length; z++) {
      var zone = zones[z];
      var glyph = zone.cities ? zoneMark(zone.cities, state, regions) : zone.mark;
      fills += "<path class=\"map-region\" d=\"" + zone.d + "\" fill=\"" + zone.fill + "\"></path>";
      borders += "<path class=\"map-border\" d=\"" + zone.d + "\"></path>";
      marks += "<text class=\"map-power\" x=\"" + zone.x + "\" y=\"" + zone.y + "\" font-size=\"" + zone.size + "\">" + glyph + "</text>";
    }

    var peaks = "" +
      "<path class=\"map-peak\" d=\"M120 228 l-9 16 h18 z M155 220 l-10 18 h20 z M188 230 l-8 15 h16 z M230 224 l-9 16 h18 z\"></path>" +
      "<path class=\"map-peak\" d=\"M250 300 l-8 14 h16 z M290 292 l-9 16 h18 z M330 308 l-7 13 h14 z\"></path>" +
      "<path class=\"map-peak\" d=\"M360 530 l-8 14 h16 z M410 548 l-10 16 h20 z M470 536 l-8 14 h16 z M250 545 l-7 12 h14 z\"></path>";

    var cities = "";
    for (var i = 0; i < regions.length; i++) {
      var region = regions[i];
      if (typeof region.x !== "number" || typeof region.y !== "number") continue;
      var ownerId = mapOwnerId(state, region);
      var faction = factionClass(ownerId);
      var here = state.here === region.id;
      var plate = 16 + region.name.length * 16;
      cities += "" +
        "<g class=\"map-city owner-" + faction + (here ? " is-here" : "") + "\" transform=\"translate(" + region.x + " " + region.y + ")\" data-city=\"" + region.id + "\" data-action=\"map-city\" data-id=\"" + region.id + "\" tabindex=\"0\" role=\"button\" aria-label=\"" + region.name + "\">" +
          "<rect class=\"map-hit\" x=\"-26\" y=\"-52\" width=\"52\" height=\"88\"></rect>" +
          castleMarkup(here) +
          "<rect class=\"map-plate\" x=\"" + (-plate / 2) + "\" y=\"18\" width=\"" + plate + "\" height=\"20\" rx=\"2\"></rect>" +
          "<text class=\"map-label\" x=\"0\" y=\"33\">" + region.name + "</text>" +
        "</g>";
    }

    return "" +
      "<svg class=\"map-svg\" viewBox=\"0 0 1080 660\" role=\"img\" aria-label=\"建安年間郡縣版圖\">" +
        "<defs>" +
          "<linearGradient id=\"sea-fill\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">" +
            "<stop offset=\"0\" stop-color=\"#4eafc4\"></stop>" +
            "<stop offset=\"0.45\" stop-color=\"#1d7390\"></stop>" +
            "<stop offset=\"1\" stop-color=\"#0d3c50\"></stop>" +
          "</linearGradient>" +
        "</defs>" +
        "<rect class=\"map-sea\" width=\"1080\" height=\"660\" fill=\"url(#sea-fill)\"></rect>" +
        "<path class=\"map-wave\" d=\"M860 470 q28 -10 56 0 t56 0 M900 520 q26 -8 52 0 t52 0 M820 575 q30 -9 60 0 t60 0 M70 80 q24 8 48 0\"></path>" +
        fills +
        peaks +
        "<path class=\"map-river map-yellow\" d=\"M150 158 C280 126 440 156 590 126 C730 102 870 142 1030 168\"></path>" +
        "<path class=\"map-river map-yangtze\" d=\"M70 405 C165 442 270 412 380 458 C490 494 620 448 770 426 C890 400 980 358 1055 318\"></path>" +
        "<path class=\"map-river map-han\" d=\"M175 328 C275 370 390 408 520 440\"></path>" +
        "<path class=\"map-river map-han\" d=\"M240 360 C320 410 400 455 468 498 C420 540 385 558 348 568\"></path>" +
        "<text class=\"map-water\" x=\"700\" y=\"118\">黃河</text>" +
        "<text class=\"map-water\" x=\"560\" y=\"478\">長江</text>" +
        "<text class=\"map-water\" x=\"150\" y=\"318\">漢水</text>" +
        "<text class=\"map-water\" x=\"455\" y=\"612\">五溪</text>" +
        borders +
        marks +
        "<g class=\"map-places\">" + cities + "</g>" +
      "</svg>";
  }

  function openMap() {
    byId("map-modal").hidden = false;
    renderMap();
  }

  function renderNotice(state) {
    var modal = byId("notice-modal");
    if (!modal) return;
    if (state && state.ending) {
      modal.hidden = true;
      return;
    }
    var note = state && state.notices && state.notices[0];
    if (!note) {
      modal.hidden = true;
      return;
    }
    modal.hidden = false;
    var card = modal.querySelector(".notice-card");
    var chapter = note.kind === "chapter";
    if (card) {
      card.classList.toggle("is-loss", note.kind === "loss");
      card.classList.toggle("is-occupy", note.kind === "occupy" || note.kind === "hold");
      card.classList.toggle("is-chapter", chapter);
    }
    modal.classList.toggle("is-chapter-open", chapter);
    byId("notice-kicker").textContent = note.kicker || "";
    byId("notice-title").textContent = note.title || "";
    byId("notice-body").textContent = note.body || "";
    var button = byId("dismiss-notice");
    if (chapter) {
      if (!chapterArmed) {
        chapterArmed = true;
        armChapterCard();
      }
    } else {
      chapterArmed = false;
      chapterToken += 1;
      if (button) button.disabled = false;
    }
  }

  function armChapterCard() {
    var token = ++chapterToken;
    var button = byId("dismiss-notice");
    if (button) button.disabled = true;
    setTimeout(function () {
      if (token !== chapterToken) return;
      var live = byId("dismiss-notice");
      if (live) live.disabled = false;
    }, 1000);
    setTimeout(function () {
      if (token !== chapterToken) return;
      var endingScreen = byId("screen-ending");
      if (endingScreen && !endingScreen.hidden) return;
      var modal = byId("notice-modal");
      if (!modal || modal.hidden) return;
      var live = byId("dismiss-notice");
      if (live) live.disabled = false;
      dismissNotice();
    }, 3500);
  }

  function renderBio(state) {
    var modal = byId("bio-modal");
    if (!modal) return;
    if (state && state.ending && !manualBio) {
      modal.hidden = true;
      return;
    }
    if (state && state.notices && state.notices.length) {
      modal.hidden = true;
      return;
    }
    var queued = state && state.pendingBios && state.pendingBios[0];
    var bio = queued || manualBio;
    if (!bio) {
      modal.hidden = true;
      return;
    }
    modal.hidden = false;
    var dead = bio.reason === "戰死";
    var card = modal.querySelector(".bio-card");
    if (card) card.classList.toggle("is-death", dead);
    var kicker = byId("bio-kicker");
    kicker.classList.toggle("is-death", dead);
    kicker.textContent = dead ? "戰死噩耗" : (bio.reason === "加入" ? "新加入班底" : "人物簡介");
    byId("bio-name").textContent = bio.name || "";
    var photo = byId("bio-portrait");
    if (photo) {
      photo.hidden = true;
      photo.removeAttribute("src");
      photo.alt = "";
    }
    byId("bio-place").textContent = (bio.role ? bio.role + " · " : "") + "出生地：" + (bio.birthplace || "不詳");
    byId("bio-bg").textContent = bio.background || "";
    byId("bio-trait").textContent = dead ? (bio.personality || "") : ("性格：" + (bio.personality || ""));
    var dismiss = byId("dismiss-bio");
    if (dismiss) dismiss.textContent = dead ? "收殮" : "知道";
  }

  function renderRoster() {
    var body = byId("roster-body");
    var state = window.GameEngine.getState();
    clearNode(body);
    var roster = state.roster || [];
    var fallen = state.fallen || [];
    var bios = state.scenario && state.scenario.bios ? state.scenario.bios : {};
    if (!roster.length) {
      var empty = document.createElement("p");
      empty.className = "roster-empty";
      empty.textContent = "暫時未有人跟住你。";
      body.appendChild(empty);
    } else {
      ["武將", "軍師"].forEach(function (role) {
        var names = roster.filter(function (name) {
          return bios[name] && bios[name].role === role;
        });
        if (!names.length) return;
        var head = document.createElement("h3");
        head.className = "roster-role";
        head.textContent = role;
        body.appendChild(head);
        var list = document.createElement("div");
        list.className = "roster-list";
        names.forEach(function (name) {
          var button = document.createElement("button");
          button.type = "button";
          button.className = "choice-btn roster-person";
          button.setAttribute("data-action", "show-bio");
          button.setAttribute("data-name", name);
          button.textContent = name;
          if (name === "張飛" && state.flags && state.flags.indexOf("fei_estranged") !== -1) {
            button.appendChild(document.createTextNode(" "));
            var aside = document.createElement("span");
            aside.textContent = "唔入帳";
            button.appendChild(aside);
          }
          list.appendChild(button);
        });
        body.appendChild(list);
      });
      var leftover = roster.filter(function (name) {
        return !bios[name] || (bios[name].role !== "武將" && bios[name].role !== "軍師");
      });
      leftover.forEach(function (name) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "choice-btn roster-person";
        button.setAttribute("data-action", "show-bio");
        button.setAttribute("data-name", name);
        button.textContent = name;
        body.appendChild(button);
      });
    }
    if (fallen.length) {
      var note = document.createElement("p");
      note.className = "roster-fallen";
      note.textContent = "已戰死：" + fallen.join("、");
      body.appendChild(note);
    }
  }

  function openRoster() {
    renderRoster();
    byId("roster-modal").hidden = false;
  }

  function showManualBio(name) {
    var state = window.GameEngine.getState();
    var bios = state.scenario && state.scenario.bios ? state.scenario.bios : {};
    var info = bios[name] || {};
    manualBio = {
      name: info.name || name,
      birthplace: info.birthplace || "不詳",
      background: info.background || "暫時未有詳細背景。",
      personality: info.personality || "仲要你自己觀察。",
      role: info.role || "",
      portrait: info.portrait || "",
      reason: "班底"
    };
    renderBio(state);
  }

  function dismissBio() {
    var state = window.GameEngine.getState();
    if (state.pendingBios && state.pendingBios.length) {
      manualBio = null;
      state = window.GameEngine.dismissBio();
      persistRun(state);
      renderAll(state);
      return;
    }
    manualBio = null;
    renderBio(state);
  }

  function dismissNotice() {
    var button = byId("dismiss-notice");
    if (button && button.disabled) return;
    var previous = window.GameEngine.getState();
    var wasChapter = previous && previous.notices && previous.notices[0] && previous.notices[0].kind === "chapter";
    var state = window.GameEngine.dismissNotice();
    persistRun(state);
    renderAll(state);
    if (wasChapter && state.notices && state.notices[0] && window.GameSound) {
      var kind = state.notices[0].kind;
      if (kind === "loss") window.GameSound.play("loss");
      else if (kind === "occupy" || kind === "hold") window.GameSound.play("success");
    }
  }

  function persistRun(state) {
    if (!window.GameStorage || !state) return;
    if (state.ending) {
      var done = window.GameEngine.exportRun();
      if (done) window.GameStorage.saveActiveRun(done);
      window.GameStorage.saveLastMark({
        epithet: state.ending.epithet || "",
        title: state.ending.title || ""
      });
      return;
    }
    var data = window.GameEngine.exportRun();
    if (data) window.GameStorage.saveActiveRun(data);
  }

  function paintLastMark(show) {
    var node = byId("last-epithet");
    if (!node) return;
    if (show === false) {
      node.hidden = true;
      return;
    }
    var mark = window.GameStorage && window.GameStorage.loadLastMark();
    var text = mark && (mark.epithet || mark.title);
    if (!text) {
      node.hidden = true;
      node.textContent = "";
      return;
    }
    node.hidden = false;
    node.textContent = "上一鋪：" + text;
  }

  function hideScene() {
    var root = byId("scene-bg");
    if (root) root.hidden = true;
    document.body.classList.remove("has-scene");
    sceneKeyShown = "";
  }

  /* 今次只鋪新野、南陽西山、樊城。其餘章節保持原來深色底。 */
  function sceneFor(state) {
    var event = activeEvent(state);
    var id = event && event.id ? event.id : "";
    if (id === "p1_fan") return "fancheng";
    if (id === "p2_wild") return "nanyang";
    var stage = state && typeof state.period === "number" ? state.period : 0;
    var here = state && state.here ? state.here : "";
    if ((stage === 1 || stage === 4) && here === "xinye") return "xinye";
    return "";
  }

  function renderScene(state) {
    var root = byId("scene-bg");
    if (!root) return;
    var playing = document.body.classList.contains("is-playing") && state && !state.ending;
    var key = playing ? sceneFor(state) : "";
    if (!key) {
      hideScene();
      return;
    }
    root.hidden = false;
    document.body.classList.add("has-scene");
    if (key === sceneKeyShown) return;
    var first = !sceneKeyShown;
    sceneKeyShown = key;
    var layers = root.querySelectorAll(".scene-bg-layer");
    if (!layers.length) return;
    var next = first ? sceneFront : (sceneFront ? 0 : 1);
    var img = layers[next];
    var urls = {
      webp: encodeURI("assets/backgrounds/bg-" + key + ".webp"),
      jpg: encodeURI("assets/backgrounds/bg-" + key + ".jpg")
    };
    function show() {
      var i;
      for (i = 0; i < layers.length; i++) layers[i].classList.toggle("is-on", layers[i] === img);
      sceneFront = next;
    }
    img.dataset.fallback = "";
    img.alt = "";
    img.onerror = function () {
      if (img.dataset.fallback === "jpg") return;
      img.dataset.fallback = "jpg";
      img.src = urls.jpg;
    };
    if (img.getAttribute("src") === urls.webp && img.complete && img.naturalWidth) show();
    else {
      img.onload = show;
      img.src = urls.webp;
    }
  }

  function renderAll(state) {
    renderRunLabel(state);
    renderPolicy(state);
    renderMeters(state && state.stats, state && state.scenario, state && state.mood);
    if (state && state.toasts && state.toasts.length) showToast(state.toasts.join("　"));
    if (state && state.ending) renderEnding(state);
    else if (state && activeEvent(state)) renderPlay(state);
    renderBio(state);
    renderNotice(state);
    renderScene(state);
    var mapModal = byId("map-modal");
    if (mapModal && !mapModal.hidden) renderMap();
    if (state && state.notices && state.notices.length) {
      var noticeBtn = byId("dismiss-notice");
      if (noticeBtn) noticeBtn.focus();
    } else if (state && state.pendingBios && state.pendingBios.length) {
      var dismiss = byId("dismiss-bio");
      if (dismiss) dismiss.focus();
    }
  }

  function readLordName() {
    var input = byId("lord-name");
    return input ? input.value : "";
  }

  function syncLordPreview() {
    var cardName = document.querySelector(".lord-card.lord-shu .lord-name");
    if (!cardName) return;
    var cleaned = String(readLordName() || "").replace(/[\s\u0000-\u001f]/g, "");
    var given = cleaned ? cleaned.slice(0, 8) : "劉備";
    cardName.textContent = "";
    cardName.appendChild(document.createTextNode(given));
    var role = document.createElement("span");
    role.className = "lord-role";
    role.textContent = "（劉備）";
    cardName.appendChild(role);
  }

  function closeLangMenu() {
    var menu = byId("lang-menu");
    var button = document.querySelector("[data-action='toggle-lang']");
    if (menu) menu.hidden = true;
    if (button) button.setAttribute("aria-expanded", "false");
  }

  function toggleLangMenu() {
    var menu = byId("lang-menu");
    var button = document.querySelector("[data-action='toggle-lang']");
    if (!menu) return;
    var open = menu.hidden;
    menu.hidden = !open;
    if (button) button.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function paintGateResume() {
    var box = byId("gate-resume");
    var where = byId("gate-resume-where");
    var saved = window.GameStorage.loadActiveRun();
    if (!box) return;
    if (!saved) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    var chapter = saved.chapterLabel || "";
    var period = saved.periodName || "";
    var lord = saved.lordName || "劉備";
    var place = chapter && period ? chapter + " · " + period : "打到一半";
    if (where) where.textContent = lord + " · " + place;
  }

  function resetFeedbackForm() {
    var chips = document.querySelectorAll("[data-action='feedback-option']");
    var i;
    for (i = 0; i < chips.length; i++) chips[i].setAttribute("aria-pressed", "false");
    var text = byId("feedback-text");
    if (text) text.value = "";
    var error = byId("feedback-error");
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    var body = byId("feedback-body");
    var done = byId("feedback-done");
    var back = byId("feedback-back");
    if (body) body.hidden = false;
    if (done) done.hidden = true;
    if (back) back.hidden = false;
  }

  var FEEDBACK_URL = "https://script.google.com/macros/s/AKfycbxzv7RAuQlzKKtzSiPWKoMAn4_W3EpKGVrTbz9i3ptXM5iOLuzCF4otEZHZpiozNyUA/exec";
  var feedbackSending = false;

  function loadPlayCount() {
    var el = byId("play-count");
    if (!el) return;
    var cb = "sanguoPlayCount";
    var script = document.createElement("script");
    var done = false;
    function finish(count) {
      if (done) return;
      done = true;
      try { delete window[cb]; } catch (err) { window[cb] = undefined; }
      if (script.parentNode) script.parentNode.removeChild(script);
      if (typeof count !== "number" || !isFinite(count) || count < 0) {
        if (!el.textContent) el.hidden = true;
        return;
      }
      el.textContent = "已有 " + Math.floor(count) + " 人玩過";
      el.hidden = false;
    }
    window[cb] = function (data) {
      finish(data && typeof data.count === "number" ? data.count : NaN);
    };
    script.onerror = function () { finish(NaN); };
    script.src = FEEDBACK_URL + "?callback=" + cb + "&t=" + Date.now();
    document.head.appendChild(script);
    window.setTimeout(function () { finish(NaN); }, 8000);
  }

  function countPlay() {
    fetch(FEEDBACK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ kind: "play" })
    });
  }

  function finishFeedback() {
    var body = byId("feedback-body");
    var done = byId("feedback-done");
    var back = byId("feedback-back");
    if (body) body.hidden = true;
    if (done) done.hidden = false;
    if (back) back.hidden = true;
    var again = done && done.querySelector("[data-action='close-feedback']");
    if (again) again.focus();
  }

  function sendFeedback() {
    if (feedbackSending) return;
    var chips = document.querySelectorAll("[data-action='feedback-option']");
    var options = [];
    var i;
    for (i = 0; i < chips.length; i++) {
      if (chips[i].getAttribute("aria-pressed") === "true") options.push(chips[i].getAttribute("data-option"));
    }
    var textNode = byId("feedback-text");
    var text = textNode ? textNode.value.trim() : "";
    var error = byId("feedback-error");
    if (!options.length && !text) {
      if (error) {
        error.hidden = false;
        error.textContent = "請揀一項，或者寫低你想講嘅。";
      }
      return;
    }
    window.GameStorage.saveFeedback({ options: options, text: text });
    feedbackSending = true;
    fetch(FEEDBACK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ options: options, text: text })
    }).then(function () {
      feedbackSending = false;
      finishFeedback();
    }).catch(function () {
      feedbackSending = false;
      if (error) {
        error.hidden = false;
        error.textContent = "而家送唔到，遲啲再試。";
      }
    });
  }

  function loadPoster() {
    var files = ["poster.webp", "poster.jpg", "assets/poster.jpg", "assets/poster.png", "assets/poster.webp"];
    var img = byId("gate-poster");
    var fallback = byId("poster-fallback");
    if (!img) return;
    var index = 0;
    function fail() {
      index += 1;
      if (index >= files.length) {
        img.hidden = true;
        if (fallback) fallback.hidden = false;
        return;
      }
      img.src = files[index];
    }
    img.onload = function () {
      img.hidden = false;
      if (fallback) fallback.hidden = true;
    };
    img.onerror = fail;
    img.alt = "三國 : 問鼎";
    img.src = files[0];
  }

  function showOpening(step) {
    var brand = byId("brand-bar");
    var gate = byId("gate-step");
    var feedback = byId("feedback-step");
    var form = byId("name-form");
    var lords = byId("lord-step");
    var resume = byId("resume-step");
    var onCover = step === "gate" || step === "feedback";
    if (brand) brand.hidden = !onCover;
    if (gate) gate.hidden = step !== "gate";
    if (feedback) feedback.hidden = step !== "feedback";
    if (form) form.hidden = step !== "name";
    if (lords) lords.hidden = step !== "lord";
    if (resume) resume.hidden = step !== "resume";
    closeLangMenu();
    paintLastMark(step === "name");
    if (step === "gate") {
      paintGateResume();
      loadPlayCount();
      var start = document.querySelector("[data-action='open-name']");
      if (start) start.focus();
      return;
    }
    if (step === "feedback") {
      resetFeedbackForm();
      var firstChip = document.querySelector("[data-action='feedback-option']");
      if (firstChip) firstChip.focus();
      return;
    }
    if (step === "resume") {
      var saved = window.GameStorage.loadActiveRun();
      var lord = byId("resume-lord");
      var where = byId("resume-where");
      if (lord) lord.textContent = saved && saved.lordName ? saved.lordName : "劉備";
      if (where) {
        var chapter = saved && saved.chapterLabel ? saved.chapterLabel : "";
        var period = saved && saved.periodName ? saved.periodName : "";
        where.textContent = chapter && period ? chapter + " · " + period : (chapter || period || "打到一半");
      }
      var resumeBtn = resume && resume.querySelector("[data-action='resume-run']");
      if (resumeBtn) resumeBtn.focus();
      return;
    }
    if (step === "name") {
      var input = byId("lord-name");
      if (input) input.focus();
      return;
    }
    syncLordPreview();
    var card = document.querySelector(".lord-card");
    if (card) card.focus();
  }

  function resumeSavedRun() {
    try {
      var data = window.GameStorage.loadActiveRun();
      if (!data) {
        showOpening("name");
        return;
      }
      manualBio = null;
      closeRoster();
      closeMap();
      var state = window.GameEngine.resumeRun(data);
      var input = byId("lord-name");
      if (input) input.value = state.lordName || "";
      nameReady = true;
      syncLordPreview();
      currentFaction = state.factionId;
      lastDelta = "";
      setDelta("");
      renderAll(state);
    } catch (err) {
      window.GameStorage.clearActiveRun();
      showToast(err && err.message ? err.message : "續唔到上一鋪。");
      showScreen("select");
      showOpening("gate");
    }
  }

  function discardSavedRun() {
    window.GameStorage.clearActiveRun();
    showOpening("gate");
  }

  function freshNotices(before, after) {
    var oldNotes = before && before.notices ? before.notices : [];
    var now = after && after.notices ? after.notices : [];
    var fresh = [];
    var i;
    for (i = 0; i < now.length; i++) {
      if (oldNotes.indexOf(now[i]) === -1) fresh.push(now[i]);
    }
    return fresh;
  }

  function cueSounds(before, after, fallback) {
    if (!window.GameSound || typeof window.GameSound.play !== "function" || !after) return;
    if (after.ending && (!before || !before.ending)) {
      window.GameSound.play(after.ending.type === "death" ? "loss" : "success");
      return;
    }
    var beforeFallen = before && before.fallen ? before.fallen : [];
    var afterFallen = after.fallen || [];
    var died = false;
    var i;
    for (i = 0; i < afterFallen.length; i++) {
      if (beforeFallen.indexOf(afterFallen[i]) === -1) died = true;
    }
    var fresh = freshNotices(before, after);
    var kinds = {};
    for (i = 0; i < fresh.length; i++) kinds[fresh[i].kind] = true;
    if (kinds.chapter) {
      window.GameSound.play("chapter");
      return;
    }
    if (died || kinds.loss) {
      window.GameSound.play("loss");
      return;
    }
    if (kinds.occupy || kinds.hold) {
      window.GameSound.play("success");
      return;
    }
    if (fallback) window.GameSound.play(fallback);
  }

  function confirmLordName() {
    nameReady = true;
    showOpening("lord");
  }

  function startFaction(factionId) {
    try {
      manualBio = null;
      closeRoster();
      closeMap();
      var before = window.GameEngine.getState();
      var state = window.GameEngine.startGame(factionId, readLordName());
      cueSounds(before, state);
      currentFaction = factionId;
      lastDelta = "";
      setDelta("");
      renderAll(state);
      persistRun(state);
    } catch (err) {
      showToast(err && err.message ? err.message : "未能開始對局。");
    }
  }

  function choose(index) {
    if (busy) return;
    var before = window.GameEngine.getState();
    var event = activeEvent(before);
    var choice = event && event.choices ? event.choices[index] : null;
    if (!choice) {
      showToast("沒有這個選項。");
      return;
    }
    busy = true;
    try {
      var delta = changeText(choice);
      var state = window.GameEngine.chooseOption(index);
      cueSounds(before, state, "choose");
    if (choice.deathTarget && state.fallen && state.fallen.indexOf(choice.deathTarget) !== -1 &&
        (!before.fallen || before.fallen.indexOf(choice.deathTarget) === -1)) {
      delta = (delta ? delta + "、" : "") + "民心 -1、威望 -2、" + choice.deathTarget + " 戰死";
      if (typeof before.mood === "number" && typeof state.mood === "number" && state.mood < before.mood) {
        delta += "、情緒 -" + (before.mood - state.mood);
      }
    }
      setDelta(delta);
      renderAll(state);
      persistRun(state);
    } catch (err) {
      showToast(err && err.message ? err.message : "未能推進劇情。");
    } finally {
      busy = false;
    }
  }

  function backToSelect() {
    currentFaction = null;
    manualBio = null;
    lastDelta = "";
    setDelta("");
    closeRoster();
    closeMap();
    var bio = byId("bio-modal");
    if (bio) bio.hidden = true;
    var notice = byId("notice-modal");
    if (notice) notice.hidden = true;
    renderRunLabel(null);
    renderMeters(null);
    showScreen("select");
    showOpening("gate");
  }

  function galleryOpen() {
    var gallery = byId("gallery");
    return gallery && !gallery.hidden;
  }

  function bioOpen() {
    var bio = byId("bio-modal");
    return bio && !bio.hidden;
  }

  function onClick(event) {
    var node = event.target;
    if (node && node.nodeType !== 1) node = node.parentElement;
    var target = node && node.closest ? node.closest("[data-action]") : null;
    if (!target || !target.closest(".lang")) closeLangMenu();
    if (!target || !byId("app").contains(target)) return;
    var action = target.getAttribute("data-action");
    if ((action === "again" || action === "back") && Date.now() < endingHoldUntil) return;
    if (galleryOpen() && !node.closest("#gallery .modal-card")) return;
    if (bioOpen() && action === "choose") {
      manualBio = null;
      var liveBio = window.GameEngine.getState();
      if (liveBio.pendingBios && liveBio.pendingBios.length) window.GameEngine.dismissBio();
    }
    if (action === "toggle-lang") toggleLangMenu();
    else if (action === "pick-lang") closeLangMenu();
    else if (action === "open-name") {
      countPlay();
      showOpening("name");
    }
    else if (action === "open-gate" || action === "close-feedback") showOpening("gate");
    else if (action === "open-feedback") showOpening("feedback");
    else if (action === "feedback-option") {
      var pressed = target.getAttribute("aria-pressed") === "true";
      target.setAttribute("aria-pressed", pressed ? "false" : "true");
    }
    else if (action === "resume-run") resumeSavedRun();
    else if (action === "discard-run") discardSavedRun();
    else if (action === "start") startFaction(target.getAttribute("data-faction"));
    else if (action === "locked-choice" || action === "locked-lord") {
      if (window.GameSound) window.GameSound.play("locked");
      if (action === "locked-lord") showToast("呢條線未開放。");
    }
    else if (action === "revise-name") {
      nameReady = false;
      showOpening("name");
    }
    else if (action === "choose") choose(Number(target.getAttribute("data-index")));
    else if (action === "again" && currentFaction) startFaction(currentFaction);
    else if (action === "back") backToSelect();
    else if (action === "open-gallery") openGallery();
    else if (action === "gallery-tab") {
      galleryTab = target.getAttribute("data-tab") === "people" ? "people" : "endings";
      renderGallery();
    }
    else if (action === "close-gallery") closeGallery();
    else if (action === "open-roster") openRoster();
    else if (action === "close-roster") closeRoster();
    else if (action === "open-map") openMap();
    else if (action === "close-map") closeMap();
    else if (action === "map-city") {
      mapPin = target.getAttribute("data-id");
      showMapCard(mapPin);
    }
    else if (action === "show-bio") showManualBio(target.getAttribute("data-name"));
    else if (action === "dismiss-bio") dismissBio();
    else if (action === "dismiss-notice") dismissNotice();
    else if (action === "clear-gallery") {
      if (!window.confirm("確定清除全部成就解鎖紀錄？")) return;
      window.GameStorage.clearAll();
      renderGallery();
      showToast("已清除成就紀錄");
    }
  }

  function init() {
    if (!window.GameEngine || !window.GameStorage || !window.SCENARIOS) {
      byId("run-label").textContent = "遊戲程式尚未載入完成。";
      return;
    }
    byId("app").addEventListener("click", onClick);
    var lordPortrait = byId("lord-shu-portrait");
    if (lordPortrait) {
      lordPortrait.alt = "劉備";
      lordPortrait.dataset.fallback = "";
      lordPortrait.onerror = function () {
        if (lordPortrait.dataset.fallback === "jpg") return;
        lordPortrait.dataset.fallback = "jpg";
        lordPortrait.src = encodeURI("assets/portraits/thumbs/劉備.jpg");
      };
      lordPortrait.src = encodeURI("assets/portraits/thumbs/劉備.webp");
    }
    var nameForm = byId("name-form");
    if (nameForm) {
      nameForm.addEventListener("submit", function (event) {
        event.preventDefault();
        confirmLordName();
      });
    }
    var nameInput = byId("lord-name");
    if (nameInput) nameInput.addEventListener("input", syncLordPreview);
    var feedbackForm = byId("feedback-step");
    if (feedbackForm) {
      feedbackForm.addEventListener("submit", function (event) {
        event.preventDefault();
        sendFeedback();
      });
    }
    byId("gallery").addEventListener("click", function (event) {
      if (event.target === byId("gallery")) event.stopPropagation();
    });
    byId("roster-modal").addEventListener("click", function (event) {
      if (event.target === byId("roster-modal")) closeRoster();
    });
    byId("map-modal").addEventListener("click", function (event) {
      if (event.target === byId("map-modal")) closeMap();
    });
    byId("bio-modal").addEventListener("click", function (event) {
      if (event.target === byId("bio-modal")) event.stopPropagation();
    });
    byId("notice-modal").addEventListener("click", function (event) {
      if (event.target === byId("notice-modal")) dismissNotice();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (!byId("notice-modal").hidden) dismissNotice();
      else if (!byId("bio-modal").hidden) dismissBio();
      else if (!byId("map-modal").hidden) closeMap();
      else if (!byId("roster-modal").hidden) closeRoster();
      else if (!byId("gallery").hidden) closeGallery();
      else if (byId("lang-menu") && !byId("lang-menu").hidden) closeLangMenu();
      else if (byId("feedback-step") && !byId("feedback-step").hidden) showOpening("gate");
    });
    var period = byId("period-label");
    if (period) {
      var taps = 0;
      var tappedAt = 0;
      period.addEventListener("click", function () {
        var now = Date.now();
        taps = now - tappedAt > 1600 ? 1 : taps + 1;
        tappedAt = now;
        if (taps >= 5) {
          taps = 0;
          toggleDebug();
        }
      });
    }
    applyDebug();
    renderMeters(null);
    showScreen("select");
    loadPoster();
    showOpening("gate");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
