/* 存檔同讀檔：已解鎖結局、打到一半嘅一鋪、上一鋪稱號 */
(function () {
  var STORAGE_KEY = "sanguo_unlocked_endings";
  var PEOPLE_KEY = "sanguo_unlocked_people";
  var RUN_KEY = "sanguo_active_run";
  var MARK_KEY = "sanguo_last_mark";
  var FEEDBACK_KEY = "sanguo_feedback";
  var memoryStore = {};
  var storageDisabled = false;
  var saveFloor = 0;

  function getLocalStorage() {
    try {
      if (!window.localStorage) return null;
      return window.localStorage;
    } catch (err) {
      return null;
    }
  }

  /* 結局 id 若已是「角色id_結局id」，就直接當存檔 key，避免變成 caocao_caocao_army_0。 */
  function toStorageKey(factionId, endingId) {
    var id = String(endingId);
    var prefix = String(factionId) + "_";
    if (id.indexOf(prefix) === 0) return id;
    return prefix + id;
  }

  function readKey(key) {
    if (storageDisabled) return memoryStore[key] || {};
    try {
      var storage = getLocalStorage();
      if (!storage) {
        storageDisabled = true;
        return memoryStore[key] || {};
      }
      var raw = storage.getItem(key);
      if (!raw) return {};
      var data;
      try {
        data = JSON.parse(raw);
      } catch (parseErr) {
        return {};
      }
      if (!data || typeof data !== "object" || Array.isArray(data)) return {};
      return data;
    } catch (err) {
      storageDisabled = true;
      return memoryStore[key] || {};
    }
  }

  function writeKey(key, data) {
    memoryStore[key] = data;
    if (storageDisabled) return;
    try {
      var storage = getLocalStorage();
      if (!storage) {
        storageDisabled = true;
        return;
      }
      storage.setItem(key, JSON.stringify(data));
    } catch (err) {
      storageDisabled = true;
    }
  }

  function removeKey(key) {
    delete memoryStore[key];
    if (storageDisabled) return;
    try {
      var storage = getLocalStorage();
      if (!storage) {
        storageDisabled = true;
        return;
      }
      storage.removeItem(key);
    } catch (err) {
      storageDisabled = true;
    }
  }

  function readAll() {
    return readKey(STORAGE_KEY);
  }

  function writeAll(data) {
    writeKey(STORAGE_KEY, data);
  }

  function copyRecord(record) {
    return {
      factionId: record.factionId,
      endingId: record.endingId,
      title: record.title,
      desc: record.desc,
      type: record.type,
      unlockedAt: record.unlockedAt
    };
  }

  function collectEndingIds(scenario) {
    if (scenario && scenario.endingCatalog && scenario.endingCatalog.length) {
      var catalogIds = [];
      for (var n = 0; n < scenario.endingCatalog.length; n++) {
        var item = scenario.endingCatalog[n];
        if (item && item.id && catalogIds.indexOf(item.id) === -1) catalogIds.push(item.id);
      }
      return catalogIds;
    }
    var ids = [];
    var extremes = scenario && scenario.extremeEndings;
    if (extremes) {
      for (var key in extremes) {
        if (Object.prototype.hasOwnProperty.call(extremes, key) && extremes[key] && extremes[key].id) {
          ids.push(extremes[key].id);
        }
      }
    }
    if (scenario && scenario.trueEnding && scenario.trueEnding.id) ids.push(scenario.trueEnding.id);
    if (scenario && scenario.hiddenEnding && scenario.hiddenEnding.id) ids.push(scenario.hiddenEnding.id);
    return ids;
  }

  function unlockEnding(factionId, endingObj, type) {
    try {
      if (!factionId || !endingObj || !endingObj.id) return false;
      var all = readAll();
      var key = toStorageKey(factionId, endingObj.id);
      var existing = all[key];
      var isFirst = !existing;
      all[key] = {
        factionId: factionId,
        endingId: endingObj.id,
        title: endingObj.title || "",
        desc: endingObj.desc || "",
        type: type,
        unlockedAt: existing && existing.unlockedAt ? existing.unlockedAt : new Date().toISOString()
      };
      writeAll(all);
      return isFirst;
    } catch (err) {
      return false;
    }
  }

  function getUnlockedEndings() {
    try {
      var all = readAll();
      var copy = {};
      for (var key in all) {
        if (!Object.prototype.hasOwnProperty.call(all, key) || !all[key]) continue;
        copy[key] = copyRecord(all[key]);
      }
      return copy;
    } catch (err) {
      return {};
    }
  }

  function isUnlocked(factionId, endingId) {
    try {
      if (!factionId || !endingId) return false;
      var all = readAll();
      return !!all[toStorageKey(factionId, endingId)];
    } catch (err) {
      return false;
    }
  }

  function getUnlockStats(scenarios) {
    var stats = { overall: { unlocked: 0, total: 0 } };
    try {
      scenarios = scenarios || {};
      for (var key in scenarios) {
        if (!Object.prototype.hasOwnProperty.call(scenarios, key)) continue;
        var scenario = scenarios[key];
        var factionId = scenario && scenario.id ? scenario.id : key;
        var ids = collectEndingIds(scenario);
        var unlocked = 0;
        for (var i = 0; i < ids.length; i++) {
          if (isUnlocked(factionId, ids[i])) unlocked += 1;
        }
        stats[factionId] = { unlocked: unlocked, total: ids.length };
        stats.overall.unlocked += unlocked;
        stats.overall.total += ids.length;
      }
      return stats;
    } catch (err) {
      return stats;
    }
  }

  function unlockPeople(names) {
    try {
      if (!names || !names.length) return [];
      var all = readKey(PEOPLE_KEY);
      var fresh = [];
      var i;
      for (i = 0; i < names.length; i++) {
        var name = names[i];
        if (!name || all[name]) continue;
        all[name] = { name: name, unlockedAt: new Date().toISOString() };
        fresh.push(name);
      }
      if (fresh.length) writeKey(PEOPLE_KEY, all);
      return fresh;
    } catch (err) {
      return [];
    }
  }

  function getUnlockedPeople() {
    try {
      var all = readKey(PEOPLE_KEY);
      var copy = {};
      for (var key in all) {
        if (!Object.prototype.hasOwnProperty.call(all, key) || !all[key]) continue;
        copy[key] = { name: all[key].name || key, unlockedAt: all[key].unlockedAt || "" };
      }
      return copy;
    } catch (err) {
      return {};
    }
  }

  function isPersonUnlocked(name) {
    try {
      if (!name) return false;
      return !!readKey(PEOPLE_KEY)[name];
    } catch (err) {
      return false;
    }
  }

  function rememberSaveSeq(seq) {
    if (typeof seq === "number" && isFinite(seq) && seq > saveFloor) saveFloor = seq;
  }

  function nextSaveSeq() {
    saveFloor += 1;
    return saveFloor;
  }

  function saveActiveRun(data) {
    try {
      if (!data || !data.factionId || !data.currentEventId) return;
      var seq = typeof data.saveSeq === "number" && isFinite(data.saveSeq) ? data.saveSeq : 0;
      var existing = readKey(RUN_KEY);
      var existingSeq = existing && typeof existing.saveSeq === "number" && isFinite(existing.saveSeq) ? existing.saveSeq : 0;
      if (seq < saveFloor || seq < existingSeq) return;
      rememberSaveSeq(seq);
      writeKey(RUN_KEY, data);
    } catch (err) {
      return;
    }
  }

  function loadActiveRun() {
    try {
      var data = readKey(RUN_KEY);
      if (!data.factionId || !data.currentEventId) return null;
      rememberSaveSeq(data.saveSeq);
      return data;
    } catch (err) {
      return null;
    }
  }

  function clearActiveRun() {
    try {
      saveFloor += 1;
      removeKey(RUN_KEY);
    } catch (err) {
      return;
    }
  }

  function saveLastMark(mark) {
    try {
      var epithet = mark && mark.epithet ? String(mark.epithet) : "";
      var title = mark && mark.title ? String(mark.title) : "";
      if (!epithet && !title) return;
      writeKey(MARK_KEY, { epithet: epithet, title: title });
    } catch (err) {
      return;
    }
  }

  function loadLastMark() {
    try {
      var data = readKey(MARK_KEY);
      if (!data.epithet && !data.title) return null;
      return { epithet: data.epithet || "", title: data.title || "" };
    } catch (err) {
      return null;
    }
  }

  function saveFeedback(entry) {
    try {
      if (!entry) return false;
      var all = readKey(FEEDBACK_KEY);
      var items = Array.isArray(all.items) ? all.items.slice() : [];
      var options = [];
      var source = Array.isArray(entry.options) ? entry.options : [];
      var i;
      for (i = 0; i < source.length && options.length < 8; i++) {
        if (typeof source[i] === "string" && source[i]) options.push(source[i].slice(0, 40));
      }
      var text = entry.text ? String(entry.text).replace(/[\u0000-\u001f]/g, "").slice(0, 400) : "";
      if (!options.length && !text) return false;
      items.push({
        options: options,
        text: text,
        lang: "zh-Hant",
        at: new Date().toISOString()
      });
      if (items.length > 40) items = items.slice(items.length - 40);
      writeKey(FEEDBACK_KEY, { items: items });
      return true;
    } catch (err) {
      return false;
    }
  }

  function clearAll() {
    try {
      memoryStore = {};
      if (storageDisabled) return;
      var storage = getLocalStorage();
      if (!storage) {
        storageDisabled = true;
        return;
      }
      storage.removeItem(STORAGE_KEY);
      storage.removeItem(PEOPLE_KEY);
    } catch (err) {
      storageDisabled = true;
      memoryStore = {};
    }
  }

  window.GameStorage = {
    unlockEnding: unlockEnding,
    getUnlockedEndings: getUnlockedEndings,
    isUnlocked: isUnlocked,
    getUnlockStats: getUnlockStats,
    unlockPeople: unlockPeople,
    getUnlockedPeople: getUnlockedPeople,
    isPersonUnlocked: isPersonUnlocked,
    clearAll: clearAll,
    saveActiveRun: saveActiveRun,
    loadActiveRun: loadActiveRun,
    clearActiveRun: clearActiveRun,
    nextSaveSeq: nextSaveSeq,
    saveLastMark: saveLastMark,
    loadLastMark: loadLastMark,
    saveFeedback: saveFeedback
  };
})();
