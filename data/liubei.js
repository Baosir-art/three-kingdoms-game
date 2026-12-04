/* 劉備劇本：由新野起家，到赤壁之戰收科。 */
(function () {
  function opt(text, effect, next, extra) {
    extra = extra || {};
    var choice = {
      text: text,
      effect: effect || {},
      setFlags: extra.flags || [],
      addRoster: extra.add || [],
      removeRoster: extra.remove || [],
      nextEventId: next || null
    };
    if (extra.ending) choice.endingId = extra.ending;
    if (extra.recruit) choice.recruit = extra.recruit;
    if (extra.map) choice.setControl = extra.map;
    if (extra.here) choice.setHere = extra.here;
    if (extra.fallback) choice.fallback = extra.fallback;
    if (extra.hold) choice.hold = extra.hold;
    if (extra.need) choice.need = extra.need;
    if (extra.ifGone) choice.ifGone = extra.ifGone;
    if (extra.holdStep) choice.holdStep = extra.holdStep;
    if (extra.holdDone) choice.holdDone = true;
    if (typeof extra.setArmy === "number") choice.setArmy = extra.setArmy;
    if (extra.skipIfFlags) choice.skipIfFlags = extra.skipIfFlags;
    if (extra.needFlags) choice.needFlags = extra.needFlags;
    if (extra.hideFlags) choice.hideFlags = extra.hideFlags;
    if (typeof extra.anminBelow === "number") choice.anminBelow = extra.anminBelow;
    if (extra.policy) choice.policy = extra.policy;
    if (extra.policyLabel) choice.policyLabel = extra.policyLabel;
    if (extra.afterLine) choice.afterLine = extra.afterLine;
    if (extra.guardGranary) choice.guardGranary = true;
    if (extra.hardLine) choice.hardLine = extra.hardLine;
    if (extra.crisis) choice.crisis = extra.crisis;
    if (extra.reopenZhuge) choice.reopenZhuge = true;
    if (extra.gateGroup) choice.gateGroup = extra.gateGroup;
    if (extra.jlKind) choice.jlKind = extra.jlKind;
    if (extra.deathRoll) choice.deathRoll = extra.deathRoll;
    if (extra.guanDecide) choice.guanDecide = true;
    if (extra.meet) choice.meet = extra.meet;
    if (extra.hideWhenDead) choice.hideWhenDead = true;
    if (extra.unlockCard) choice.unlockCard = true;
    if (extra.death && extra.death.name) {
      choice.deathChance = typeof extra.death.chance === "number" ? extra.death.chance : 0.1;
      choice.deathTarget = extra.death.name;
      choice.deathBattle = extra.death.battle || "";
      choice.deathNext = extra.death.next || "";
      if (extra.death.holdNext) choice.deathHoldNext = extra.death.holdNext;
    }
    return choice;
  }

  /* 戰死之後先悼念，或者叫餘部改打法，再駁返原定下一關。 */
  function wake(id, stage, year, title, line, nextId, rageText) {
    return {
      id: id,
      stage: stage,
      year: year,
      special: "fork",
      character: "劉備",
      title: title,
      dialogue: line,
      choices: [
        opt("營中悼念，先收殮", { people: -1, prestige: 1 }, nextId, { flags: ["mourn_" + id] }),
        opt(rageText, { army: -200, prestige: 1 }, nextId, { flags: ["rage_" + id] })
      ]
    };
  }

  function instead(text, effect, flags) {
    return {
      text: text,
      effect: effect || {},
      setFlags: flags || [],
      addRoster: [],
      removeRoster: []
    };
  }

  /* 要嘅人唔喺班底時，成條選項換走。 */
  function gone(text, effect, next, extra) {
    extra = extra || {};
    var alt = {
      text: text,
      effect: effect || {},
      nextEventId: next,
      setFlags: extra.flags || [],
      addRoster: extra.add || [],
      removeRoster: extra.remove || []
    };
    if (extra.lock) alt.lock = true;
    if (extra.death) alt.death = extra.death;
    if (extra.hold) alt.hold = extra.hold;
    if (extra.need) alt.need = extra.need;
    if (extra.ifGone) alt.ifGone = extra.ifGone;
    if (extra.map) alt.setControl = extra.map;
    if (extra.ending) alt.endingId = extra.ending;
    if (typeof extra.setArmy === "number") alt.setArmy = extra.setArmy;
    return alt;
  }

  var xinyeHold = {
    needFlags: ["xinye_hold_ready"],
    success: "p4_hold_win",
    fail: "p4_stand",
    setFlags: ["held_xinye"]
  };

  var army0 = { id: "liubei_army_0", category: "death", title: "全軍覆沒", epithet: "未見火光，全軍已盡", desc: "兵打到一個人都冇剩。未見到赤壁火光，你已經死喺亂軍入面。" };
  var army100 = { id: "liubei_army_100", category: "death", title: "軍餉崩潰", epithet: "人多過糧，未開戰自己先散", desc: "兵多到八萬，船未開出江夏，糧餉先爆。自己人嘈完，仗就打唔成。" };
  var people0 = { id: "liubei_people_0", category: "death", title: "百姓散晒", epithet: "使君再喚，街坊已經走清", desc: "街坊唔再跟你走。長坂同江夏都冇人幫你擋，隊伍自己散。" };
  var people100 = { id: "liubei_people_100", category: "glory", title: "百姓擁你", epithet: "一槍未開，班街坊夾硬推你做大佬", desc: "逃難嘅人都肯叫你一聲使君。未打赤壁，民心已經幫你站穩江夏。" };
  var food0 = { id: "liubei_food_0", category: "death", title: "糧盡兵散", epithet: "倉空之後，軍未動已散", desc: "飯都冇得食，軍隊自己散。赤壁未開打，你已經輸喺糧倉。" };
  var food100 = { id: "liubei_food_100", category: "glory", title: "糧足可戰", epithet: "米夠開船，敵我都睇住你嘅倉", desc: "糧倉滿到可以開船。你用米同乾糧撐住聯軍，先有資格談火攻。" };
  var prestige0 = { id: "liubei_prestige_0", category: "death", title: "威望墜地", epithet: "名一臭，江東同舊部都唔再聽", desc: "江東唔信你，舊部都唔想再聽令。名一臭，赤壁就冇你份。" };
  var prestige100 = { id: "liubei_prestige_100", category: "glory", title: "威名過江", epithet: "個名過咗江，亦招來更多探子", desc: "個名過咗江。孫權肯見你，曹操都要多派探子，呢份威望就係你嘅本錢。" };
  var eastWind = { id: "liubei_east_wind", category: "glory", title: "借東風火攻破曹", epithet: "借刀放火界KOL", desc: "東風一到，火船貼住連環。曹營燒成一條火龍，你同江東一齊睇住北軍崩潰。", requireFlags: ["claimed_fire"] };
  var raid = { id: "liubei_raid", category: "glory", title: "赤壁奇襲大勝", epithet: "正經仗唔打，專做偷米老鼠", desc: "你揀咗夜襲烏林，唔同人硬碰硬。糧營先亂，曹軍自己踩自己，赤壁以奇襲收科。", requireFlags: ["claimed_raid"] };
  var retreat = { id: "liubei_retreat", category: "death", title: "兵敗退守江夏", epithet: "江上未守住，只保得返城門", desc: "江上頂唔住。你帶住殘兵退返江夏，城門還開，但赤壁呢一仗你輸咗。", requireFlags: ["fell_back"] };
  var deathBattle = { id: "liubei_death_battle", category: "death", title: "戰死沙場", epithet: "船未回岸，人已留喺火裡", desc: "你衝入火海唔再退。船沉之前，軍中都見到你仲企喺船頭。", requireFlags: ["died_fighting"] };
  var truth = { id: "liubei_true", category: "glory", title: "江面未分勝負", epithet: "踢完半場當完場，自己吹雞收工", desc: "火光停咗，兩邊都未追盡。你仲守住江夏，赤壁只係打完上半場。" };
  var noAdvisor = { id: "liubei_no_advisor", category: "death", title: "冇軍師敗亡", epithet: "帳裡冇人出計，令未出已亂", desc: "帳裡一個能出計嘅人都冇。仗一開，令出唔到，前軍自己亂。未見到赤壁火，你已經敗喺冇人獻策。" };
  var moodBreak = { id: "liubei_mood_break", category: "death", title: "情緒崩潰", epithet: "兄弟倒得太密，令下唔出", desc: "關羽、張飛、趙雲倒得太密。你企喺營中，令都下唔出。呢仗唔再係打仗，係你自己先崩。" };
  var griefEnd = { id: "liubei_grief", category: "death", title: "悲憤失算", epithet: "血未乾就衝出去，輸喺怒", desc: "兄弟嘅血未乾，你就揮軍衝出去。曹軍等緊呢一下。你輸喺自己嘅怒，唔係輸喺兵力。" };
  var warlord = { id: "liubei_warlord", category: "path", title: "西南軍閥", epithet: "仁義道德派完街坊，轉頭西南做土皇帝", desc: "你同張飛講明：佢帶十萬人向東南引開曹操，之後返到江陵。你佔住江陵同武陵，沙摩柯嘅人跟住你。曹操後路一斷就崩，周瑜喺江上收成。東吳同你翻臉。你守住西南，靠結拜同刀，兄弟仲喺你身邊。", addRoster: ["張飛"] };
  var liedBrother = { id: "liubei_lied_brother", category: "path", title: "兄弟唔認", epithet: "十萬人作餌，細佬最後一個知", desc: "你冇同張飛講穿，只話去江夏就有糧。十萬人被衝散之後，佢先知自己係餌。江陵同武陵你守住，曹操崩咗，東吳同你翻臉。張飛人未死，但唔再入你帳，亦唔再叫你大哥。" };
  var wuxiGrudge = { id: "liubei_wuxi_grudge", category: "path", title: "五溪記仇", epithet: "趁山洪搶倉，五溪過後記仇", desc: "你趁山洪搶過五溪嘅倉。沙摩柯帶你打下江陵，事後帶人返山，武陵唔再歸你。江陵你守住，曹操後路斷咗，東吳同你翻臉。你喺江陵做西南一邊嘅主，五溪記仇。", addRoster: ["張飛"], removeRoster: ["沙摩柯"], setControl: { wuling: "man" }, removeIfFlags: [{ flags: ["lied_to_people"], names: ["張飛"] }] };
  var emptyHands = { id: "liubei_empty_hands", category: "death", title: "兩頭落空", epithet: "兩頭都空，只剩山裡一個臭名", desc: "你斷過曹操嘅糧，但江陵你冇守住。百姓已經散，東吳亦唔再當你係盟友。你退回武陵山裡，只剩蠻兵，同一個臭咗嘅名。" };
  var cityFire = { id: "liubei_city_fire", category: "glory", title: "帶城破曹", epithet: "城還在，江上照樣做借刀放火界KOL", desc: "新野仲係你嘅。你帶住自己座城嘅米同兵上聯盟嘅船。東風一到，火船貼住連環，曹營燒成一條火龍。你同江東一齊睇住北軍崩潰，之後你返到自己嘅城。", setHere: "xinye", setControl: { xinye: "liubei" } };
  var cityRaid = { id: "liubei_city_raid", category: "glory", title: "帶城夜襲", epithet: "個竇都未穿，半夜先去偷人飯盒", desc: "新野仲係你嘅。你帶住自己嘅兵夜襲烏林，糧營先亂，曹軍自己踩自己。赤壁以奇襲收科。仗打完，你仲有座城可以返。", setHere: "xinye", setControl: { xinye: "liubei" } };
  var cityRetreat = { id: "liubei_city_retreat", category: "death", title: "城還在", epithet: "輸到甩褲返屋企，塊招牌仲死頂掛喺度", desc: "江上頂唔住。你帶住殘兵退返新野。赤壁呢一仗你輸咗，城門還開，新野仲係你嘅。", setHere: "xinye", setControl: { xinye: "liubei", chibi: "cao" } };
  eastWind.alts = [{ flags: ["held_xinye"], id: "liubei_city_fire" }];
  raid.alts = [{ flags: ["held_xinye"], id: "liubei_city_raid" }];
  retreat.alts = [{ flags: ["held_xinye"], id: "liubei_city_retreat" }];
  var cityTrue = { id: "liubei_city_true", category: "glory", title: "帶城未分勝負", epithet: "兩座城都未穿，半場仲吹唔成雞", desc: "新野仲係你嘅。火光停咗，兩邊都未追盡。你仲守住江夏，亦守住自己座城。赤壁只係打完上半場。", setHere: "xinye", setControl: { xinye: "liubei" } };
  var huarongRelease = { id: "liubei_huarong_release", category: "path", title: "華容放曹", epithet: "狹路放過，把人送還北地", desc: "華容泥路截住曹操殘軍。你下令放行。關羽若在，收刀讓路；張飛若在，記呢一筆。曹操沒入北路。江上已破過曹軍，狹路卻把人送還。孫劉尚未為呢一座城翻臉，南郡一路，尚未寫入。", setHere: "huarong", setControl: { huarong: "cao" } };
  var cityHuarongRelease = { id: "liubei_city_huarong_release", category: "path", title: "華容放曹", epithet: "城還在，狹路卻把人放走", desc: "新野仲係你嘅。華容泥路截住曹操殘軍。你下令放行。關羽若在，收刀讓路；張飛若在，記呢一筆。曹操沒入北路。江上已破過曹軍，狹路卻把人送還。孫劉尚未為呢一座城翻臉，南郡一路，尚未寫入。", setHere: "xinye", setControl: { xinye: "liubei", huarong: "cao" } };
  var huarongSlay = { id: "liubei_huarong_slay", category: "glory", title: "華容誅曹", epithet: "火未熄透，狹路先送終", desc: "華容泥路裡，你沒有放人。曹操倒在窄路，殘騎散盡。江上破軍之後，北軍再無呢一個主。聯盟未破，地圖卻已經唔再係舊時嗰盤。往後尚未寫入。", setControl: { huarong: "liubei" } };
  var cityHuarongSlay = { id: "liubei_city_huarong_slay", category: "glory", title: "華容誅曹", epithet: "城還在，華容唔再留人", desc: "新野仲係你嘅。華容泥路裡，你沒有放人。曹操倒在窄路，殘騎散盡。江上破軍之後，北軍再無呢一個主。聯盟未破，地圖卻已經唔再係舊時嗰盤。往後尚未寫入。", setHere: "xinye", setControl: { xinye: "liubei", huarong: "liubei" } };
  var huarongCapture = { id: "liubei_huarong_capture", category: "glory", title: "華容擒曹", epithet: "泥路一索，把奸雄縛返營", desc: "你要嘅唔係放，亦唔止係斬。華容窄路裡，曹操被縛住，再講唔出第二句求饒。人在你營，北軍群龍無首。江上嘅火之後，呢一索改咗往後所有帳。往後尚未寫入。" };
  var cityHuarongCapture = { id: "liubei_city_huarong_capture", category: "glory", title: "華容擒曹", epithet: "城還在，營裡多囚一個", desc: "新野仲係你嘅。你要嘅唔係放，亦唔止係斬。華容窄路裡，曹操被縛住，再講唔出第二句求饒。人在你營，北軍群龍無首。江上嘅火之後，呢一索改咗往後所有帳。往後尚未寫入。", setHere: "xinye", setControl: { xinye: "liubei" } };
  var huarongFled = { id: "liubei_huarong_fled", category: "path", title: "華容走脫", epithet: "要殺嘅人，喺泥裡走甩咗", desc: "你在華容下令動手，泥路一亂，曹操沒入北林。放，你冇放；斬，你亦未斬到。江上已經打過一仗，狹路卻交白卷。南郡一路，尚未寫入。" };
  var cityHuarongFled = { id: "liubei_city_huarong_fled", category: "path", title: "華容走脫", epithet: "城還在，該截嘅人截唔住", desc: "新野仲係你嘅。你在華容下令動手，泥路一亂，曹操沒入北林。放，你冇放；斬，你亦未斬到。江上已經打過一仗，狹路卻交白卷。南郡一路，尚未寫入。", setHere: "xinye", setControl: { xinye: "liubei" } };
  huarongRelease.alts = [{ flags: ["held_xinye"], id: "liubei_city_huarong_release" }];
  huarongSlay.alts = [{ flags: ["held_xinye"], id: "liubei_city_huarong_slay" }];
  huarongCapture.alts = [{ flags: ["held_xinye"], id: "liubei_city_huarong_capture" }];
  huarongFled.alts = [{ flags: ["held_xinye"], id: "liubei_city_huarong_fled" }];
  var trueHold = { id: "liubei_true_hold", category: "path", title: "江夏還在，南北未分", epithet: "江上未分，先守住眼前呢座城", desc: "你沒有再出江。周瑜沒有再同你一齊把仗打完。曹軍仍在北岸收攏，江夏城門還開。兩邊都未追盡。赤壁呢一仗，到此仍係上半場。", setHere: "jiangxia" };
  var cityTrueHold = { id: "liubei_city_true_hold", category: "path", title: "兩城還在，江上未分", epithet: "屋企同江夏都在，仗卻未完", desc: "新野仲係你嘅。你守住江夏，亦守住自己座城，沒有再出江把未完嘅仗打穿。北軍未潰，東吳未再同你把江上收成。赤壁只係打完上半場，兩座城卻都還在。", setHere: "xinye", setControl: { xinye: "liubei" } };
  var trueRift = { id: "liubei_true_rift", category: "path", title: "盟未破，心先涼", epithet: "聯軍二字仲掛住，帳裡已經各坐各", desc: "江上未分勝負。你沒有同東吳再強求出江，兩邊各守各岸。周瑜不再把你當完場盟友。你守住江夏，北軍仍在對面。盟旗未撕，往後各行各路。", setHere: "jiangxia" };
  var cityTrueRift = { id: "liubei_city_true_rift", category: "path", title: "兩城還在，盟心已涼", epithet: "城門各自守，聯軍只剩一個名", desc: "新野仲係你嘅。江上未分勝負，你同東吳各守各岸，不再強求一齊打。你守住江夏，亦守住自己座城。北軍未潰。盟旗未撕，往後各行各路。", setHere: "xinye", setControl: { xinye: "liubei" } };
  var truePress = { id: "liubei_true_press", category: "path", title: "再出江，仍然未分", epithet: "第二場都未打完，兩邊又收兵", desc: "你再出江打過一場。船一交手，兩邊都有損傷。曹軍仍未潰，東吳亦未再讓你做主。你收兵回江夏，城門還開，勝負仍然未定。", setHere: "jiangxia" };
  var cityTruePress = { id: "liubei_city_true_press", category: "path", title: "再出江，兩城仍在", epithet: "第二場未完，屋企門還沒關", desc: "新野仲係你嘅。你再出江打過一場，兩邊都有損傷，曹軍仍未潰。你收兵回來，江夏同新野都還在。勝負仍然未定。", setHere: "xinye", setControl: { xinye: "liubei" } };
  var trueGain = { id: "liubei_true_press_gain", category: "glory", title: "再迫一程，南北仍在", epithet: "火未燒盡，又撞多一場先收", desc: "你再出江，迫近北岸又撞過一回。對岸沒有潰，可係亦知你不是收工嗰種人。東吳在側，未必把功記在你身上。江夏還在，勝負仍未寫死，可係呢一場你沒有先退。", setHere: "jiangxia" };
  var cityTrueGain = { id: "liubei_city_true_press_gain", category: "glory", title: "再迫一程，兩城仍在", epithet: "又撞一場，屋企火燭都未救完", desc: "新野仲係你嘅。你再出江，迫近北岸又撞過一回。對岸沒有潰，你亦沒有先退。江夏同新野都還在。勝負仍未寫死，可係兩座城都沒有丟在呢一場。", setHere: "xinye", setControl: { xinye: "liubei" } };
  trueHold.alts = [{ flags: ["held_xinye"], id: "liubei_city_true_hold" }];
  trueRift.alts = [{ flags: ["held_xinye"], id: "liubei_city_true_rift" }];
  truePress.alts = [{ flags: ["held_xinye"], id: "liubei_city_true_press" }];
  trueGain.alts = [{ flags: ["held_xinye"], id: "liubei_city_true_press_gain" }];
  var jlStand = { id: "liubei_jl_stand", category: "path", title: "江陵還在，城頭無盟", epithet: "東吳要城，城門當面回咗一句唔", desc: "東吳來索江陵，你沒有交城。城下打過或守過，對方退了一程。周瑜仍不認你這座城，北面一時未再壓大軍。江陵還在你手上。盟已經沒有。你不是回到佔領當天那一句「西南軍閥」——你係由守城，走到斷盟之後，把城再守住一場。", setHere: "jiangling" };
  var jlTruce = { id: "liubei_jl_truce", category: "path", title: "城下暫和", epithet: "城門未開，亦未再動手", desc: "東吳兵臨城下。你沒有交城，亦沒有把仗打穿。兩邊先各退一箭之地。江陵仍是你的，倉或曾分開一截米，盟卻沒有回來。城下這一份安靜，只係暫時。", setHere: "jiangling" };
  var jlFeiLeave = { id: "liubei_jl_fei_leave", category: "path", title: "城在人走", epithet: "城守住咗，細佬卻不再回頭", desc: "江陵你守住，東吳未必破門。張飛終於離開城門，不再入你帳，亦不再在這支軍裡。當日十萬人那一筆，沒有因為你佔住城就勾銷，而家連人亦沒有留下。結拜到此已盡。城還在，只係帳裡再沒有細佬。", setHere: "jiangling", removeRoster: ["張飛"] };
  var jlWuxiStill = { id: "liubei_jl_wuxi_still", category: "path", title: "武陵一山之隔", epithet: "五溪記仇未消，江陵獨自守", desc: "沙摩柯沒有回來。武陵不歸你，五溪記仇未消。你擋過東吳一程，江陵還在，山界那一側卻始終不是自己人。你在江陵做一邊的主，背後是一層未合的傷口。", setHere: "jiangling", setControl: { wuling: "man" } };
  var jlWuxiEase = { id: "liubei_jl_wuxi_ease", category: "path", title: "記仇未消，刀暫時未出", epithet: "倉搶過，鹽同鐵先送返一截", desc: "你沒有當五溪已經算完。鹽鐵送上山，沙摩柯沒有立刻回來，武陵亦沒有歸你。可係山路暫時冇夜襲。江陵你守住，東吳亦未破門。記仇未消，刀暫時未出。", setHere: "jiangling", setControl: { wuling: "man" } };
  var jlFall = { id: "liubei_jl_fall", category: "death", title: "江陵不守", epithet: "搶來的城，守不住第二場", desc: "東吳兵抵城下。糧或者門撐不住，江陵不再是你的。你曾斷過曹操的後路，亦同東吳翻過臉，而家連腳下呢座城都沒有了。武陵若本就不歸你，山亦不是退路；若武陵仍在，你也只是從一座守不住的城向外走。", setControl: { jiangling: "sun" } };
  warlord.alts = [
    { flags: ["robbed_tribe"], id: "liubei_wuxi_grudge" },
    { flags: ["lied_to_people"], id: "liubei_lied_brother" }
  ];

  function tagged(ending, slot) {
    return {
      id: ending.id,
      title: ending.title,
      epithet: ending.epithet || "",
      desc: ending.desc,
      category: ending.category,
      type: ending.category,
      slot: slot,
      requireFlags: ending.requireFlags,
      alts: ending.alts || null,
      addRoster: ending.addRoster || null,
      removeRoster: ending.removeRoster || null,
      removeIfFlags: ending.removeIfFlags || null,
      setControl: ending.setControl || null,
      setHere: ending.setHere || null
    };
  }

  var inserts = [
    {
      id: "crisis_pay",
      stage: 0,
      insert: true,
      requireFlags: ["army_crisis_pending"],
      character: "劉備",
      title: "軍餉告急",
      dialogue: "兵已經多到八萬。船未開，營裡先為糧餉嘈。再養落去，未見曹軍，自己人先散。你可以裁兵就糧、開倉硬養，或者開口求糧。開倉若糧不夠，會即時散。",
      choices: [
        opt("裁兵就糧", { food: 6, people: -2, prestige: -1 }, null, {
          setArmy: 50000,
          crisis: "cut",
          afterLine: { who: "劉備", text: "兵裁到還打得住。糧鬆返嚟，只係街坊同個名會記呢一刀。" }
        }),
        opt("開倉硬養", { food: -12, people: 1 }, null, {
          crisis: "granary",
          afterLine: { who: "劉備", text: "倉打開就養呢一場。糧若見底，人就即散；養得住，下一程仲要再燒倉。" }
        }),
        opt("向劉琦求糧", { prestige: -3, food: 8 }, null, {
          crisis: "beg",
          afterLine: { who: "劉備", text: "向劉琦開口借糧。糧可解一時，只係個名會薄一截。" }
        })
      ]
    },
    {
      id: "ins1_zhou",
      stage: 1,
      year: 201,
      insert: true,
      special: "recruit",
      character: "周倉",
      title: "黑臉大漢擋路",
      dialogue: "出城未遠，一個黑臉大漢攔路，話想跟你。人若已喺營或者回唔到，就改叫佢搬糧。",
      choices: [
        opt("收留周倉", { army: 200 }, null, {
          recruit: "周倉",
          add: ["周倉"],
          flags: ["got_zhoucang"],
          fallback: instead("周倉入唔到營，改叫佢搬糧", { food: 2 }, ["zhoucang_carry"])
        }),
        opt("畀兩斗米，叫佢自己走", { food: -1 }, null)
      ]
    },
    {
      id: "ins1_bandit",
      stage: 1,
      year: 201,
      insert: true,
      special: "attack",
      character: "張飛",
      title: "路口撞見山賊",
      dialogue: "三幾個山賊搶糧。張飛已經拔刀。呢場係順手，打完先返正路。",
      choices: [
        opt("順手打散佢哋", { army: -100, food: 2 }, null),
        opt("嚇走就算，唔追", { food: 1 }, null)
      ]
    },
    {
      id: "ins2_market",
      stage: 2,
      year: 207,
      insert: true,
      special: "fork",
      character: "劉備",
      title: "市集有人講你",
      dialogue: "市集有人話你請唔到臥龍。你可以出面講清楚，或者由得佢哋講。",
      choices: [
        opt("出面講清楚你嘅路", { people: 1 }, null),
        opt("由得佢哋講，你去忙", { food: 1 }, null),
        opt("而家補安民，把榜同稅補返", { food: -2 }, null, {
          anminBelow: 2,
          policy: { track: "anmin", delta: 1 },
          policyLabel: "準備・安民 +1",
          afterLine: { who: "劉備", text: "榜同稅而家先補，係慢咗一拍。街坊未必即刻改口，但安民仲補得返。" }
        })
      ]
    },
    {
      id: "ins2_scout",
      stage: 2,
      year: 207,
      insert: true,
      special: "attack",
      character: "趙雲",
      title: "草廬外有探子",
      dialogue: "趙雲喺路上看見一個曹軍探子。你可以捉人問話，或者放走當冇事。",
      choices: [
        opt("捉低問兩句", { army: 100 }, null),
        opt("放走，唔好打草驚蛇", { people: 1 }, null)
      ]
    },
    {
      id: "ins3_horse",
      stage: 3,
      year: 208,
      insert: true,
      special: "attack",
      character: "張飛",
      title: "坡下撞見探馬",
      dialogue: "博望坡腳有兩匹探馬。張飛想斬，趙雲話留活口。打完先返正路。",
      choices: [
        opt("斬探馬立威", { army: -100 }, null),
        opt("留活口，問清人數", { food: 1, prestige: 1 }, null)
      ]
    },
    {
      id: "ins3_toast",
      stage: 3,
      year: 208,
      insert: true,
      special: "fork",
      character: "關羽",
      title: "伏兵要唔要飲酒",
      dialogue: "有人想喺埋伏前飲一杯壯膽。關羽話飲完會慢半步。",
      choices: [
        opt("准飲一杯，就當壯膽", { people: 1, food: -1 }, null),
        opt("唔准飲，刀先要穩", { prestige: 1 }, null)
      ]
    },
    {
      id: "ins4_rice",
      stage: 4,
      year: 208,
      insert: true,
      special: "fork",
      character: "劉備",
      title: "燒城前嘅米",
      dialogue: "城要動之前，倉裡仲有米。你可以帶走，或者倒落河，唔好留畀追兵。",
      choices: [
        opt("帶走，路上要食", { food: 3, army: -100 }, null),
        opt("倒落河，追兵冇得食", { food: -1, prestige: 1 }, null)
      ]
    },
    {
      id: "ins4_lane",
      stage: 4,
      year: 208,
      insert: true,
      special: "attack",
      character: "張飛",
      title: "巷口先打一場",
      dialogue: "未出城，巷口已經有一小隊曹兵。張飛話順手打散，再返正路。",
      choices: [
        opt("打散再走", { army: -200 }, null),
        opt("繞巷，唔好喺度糾纏", { people: 1 }, null)
      ]
    },
    {
      id: "ins5_cart",
      stage: 5,
      year: 208,
      insert: true,
      special: "fork",
      character: "劉備",
      title: "路中有架車",
      dialogue: "亂軍入面有架車擋住路。你可以棄車保人，或者叫人推開再走。",
      choices: [
        opt("棄車，人先要過", { people: 1, food: -1 }, null),
        opt("推開架車再走", { army: -100, prestige: 1 }, null)
      ]
    },
    {
      id: "ins5_shield",
      stage: 5,
      year: 208,
      insert: true,
      special: "attack",
      character: "趙雲",
      title: "殘兵想結陣",
      dialogue: "有幾個散兵想埋嚟加入你哋。趙雲話可以收留佢哋，不過行軍就會拖慢少少。",
      choices: [
        opt("收留佢哋，個陣可以實淨啲。", { army: 300, food: -1 }, null),
        opt("叫佢哋自己走，大隊唔停", { prestige: 1 }, null)
      ]
    },
    {
      id: "ins6_ahai",
      stage: 6,
      year: 208,
      insert: true,
      special: "recruit",
      character: "阿海",
      title: "江夏漁家靠岸",
      dialogue: "一個漁家少年靠岸，話識夜航。人若已喺營或者回唔到，就改問水路。",
      choices: [
        opt("收留阿海", { army: 100, food: 1 }, null, {
          recruit: "阿海",
          add: ["阿海"],
          flags: ["got_ahai"],
          fallback: instead("阿海入唔到營，改問佢水路", { food: 2 }, ["ahai_water"])
        }),
        opt("買兩條魚就放人", { food: 2 }, null)
      ]
    },
    {
      id: "ins6_rain",
      stage: 6,
      year: 208,
      insert: true,
      special: "fork",
      character: "劉備",
      title: "江夏落大雨",
      dialogue: "城外落大雨。你可以叫人修棚，或者趁雨派人去看曹操船。",
      choices: [
        opt("先修棚，等人瞓得落", { people: 1, food: -1 }, null),
        opt("趁雨去看對岸", { army: -100, prestige: 1 }, null)
      ]
    },
    {
      id: "ins7_tea",
      stage: 7,
      year: 208,
      insert: true,
      special: "fork",
      character: "魯肅",
      title: "舌戰前飲一杯",
      dialogue: "入大廳之前，魯肅遞杯茶。你可以飲完再入，或者即刻入去。",
      choices: [
        opt("飲完再入，氣順啲", { people: 1 }, null),
        opt("即刻入去，唔好等人", { people: 1 }, null)
      ]
    },
    {
      id: "ins7_gate",
      stage: 7,
      year: 208,
      insert: true,
      special: "attack",
      character: "趙雲",
      title: "柴桑門外小衝突",
      dialogue: "門外有江東兵同你嘅人爭執。趙雲問你要唔要出面壓住。",
      choices: [
        opt("喺出面頂住先，千祈唔好同佢哋開大仗。", { army: -100 }, null),
        opt("叫自己人先退後", { people: 1 }, null)
      ]
    },
    {
      id: "ins8_boat",
      stage: 8,
      year: 208,
      insert: true,
      special: "attack",
      character: "周瑜",
      title: "哨船撞見北船",
      dialogue: "一隻哨船撞見曹操探船。周瑜話可以打沉，亦可以跟住睇佢去邊。",
      choices: [
        opt("打沉探船", { army: -100 }, null),
        opt("跟住睇，唔好先動手", { food: 1 }, null)
      ]
    },
    {
      id: "ins8_rite",
      stage: 8,
      year: 208,
      insert: true,
      special: "fork",
      character: "劉備",
      title: "開船前祭旗",
      dialogue: "有人話要祭旗。周瑜覺得多餘，你班老兵就想拜一拜。",
      choices: [
        opt("祭旗，等老兵安心", { people: 1, food: -1 }, null),
        opt("唔祭，直接點兵", { prestige: 1 }, null)
      ]
    },
    {
      id: "ins9_bet",
      stage: 9,
      year: 208,
      insert: true,
      special: "fork",
      character: "周瑜",
      title: "營裡有人賭風向",
      dialogue: "有人開賭東南風幾時到。你可以禁賭，或者由得佢哋講。",
      choices: [
        opt("禁賭，軍令先要清", { army: 100 }, null),
        opt("由得佢哋講，你去看船", { food: -1, people: 1 }, null)
      ]
    },
    {
      id: "ins9_shot",
      stage: 9,
      year: 208,
      insert: true,
      special: "attack",
      character: "黃蓋",
      title: "對岸試射一輪",
      dialogue: "黃蓋想對住連環船試射一輪，看看鐵索響唔響。射完先返正路。",
      choices: [
        opt("准佢試射", { army: -100, food: -1 }, null),
        opt("唔准，留箭畀正戰", { food: 1 }, null)
      ]
    },
    {
      id: "ins10_word",
      stage: 10,
      year: 208,
      insert: true,
      special: "fork",
      character: "劉備",
      title: "開打前最後一句",
      dialogue: "船要撞上去之前，你仲可以同身邊人講最後一句。講完就返正路。",
      choices: [
        opt("叫大家保命，打完再聚", { people: 1 }, null),
        opt("叫大家唔好退，退就散", { prestige: 1, food: -1 }, null)
      ]
    }
  ];

  window.SCENARIOS = window.SCENARIOS || {};
  window.SCENARIOS.liubei = {
    id: "liubei",
    name: "劉備",
    faction: "蜀",
    title: "落難皇叔",
    armyScale: { max: 80000, segments: [8000, 20000, 50000, 80000] },
    initialStats: { army: 3000, people: 50, food: 50, prestige: 50 },
    initialMood: 100,
    initialRoster: ["關羽", "張飛", "趙雲"],
    ownerNames: {
      cao: "曹操",
      sun: "孫權",
      liubei: "劉備",
      liubiao: "劉表",
      liuqi: "劉琦",
      liuzhang: "劉璋",
      zhanglu: "張魯",
      contested: "拉鋸未分",
      allied: "劉備·孫權",
      man: "五溪蠻"
    },
    mapRegions: [
      { id: "changan", name: "長安", area: "關中", owner: "cao", x: 168, y: 168, blurb: "關中門戶。曹操西面就望住呢度，你而家仲未踏入。" },
      { id: "luoyang", name: "洛陽", area: "中原", owner: "cao", x: 390, y: 140, blurb: "舊都，黃河之南。而家係曹操中原西端。" },
      { id: "guandu", name: "官渡", area: "中原", owner: "cao", x: 500, y: 122, blurb: "黃河南岸要道。打完之後，北方都望住許昌。" },
      { id: "xuchang", name: "許昌", area: "中原", owner: "cao", x: 640, y: 168, blurb: "曹操根基。天子喺度，糧同令都由呢度發出。" },
      { id: "wancheng", name: "宛城", area: "中原", owner: "cao", x: 455, y: 200, blurb: "南陽要衝。曹操南下新野，就係由呢度壓落。" },
      { id: "xinye", name: "新野", area: "荊北", owner: "liubei", x: 478, y: 286, blurb: "你而家嘅落腳點。城細，係劉表畀你嘅第一塊地。" },
      { id: "fancheng", name: "樊城", area: "荊北", owner: "liubiao", x: 378, y: 318, blurb: "襄陽對岸。你出兵幫到佢，呢點先會寫你個名。" },
      { id: "huarong", name: "華容", area: "荊北", owner: "contested", x: 560, y: 340, blurb: "窄路、泥濘。江上敗咗，北軍若要撤，多行呢條小道。" },
      { id: "xiangyang", name: "襄陽", area: "荊襄", owner: "liubiao", x: 328, y: 372, blurb: "荊州北大城。劉表、劉琮做主，城門唔係時時開。" },
      { id: "hanshui", name: "漢津", area: "漢水", owner: "liubiao", x: 240, y: 360, blurb: "漢水支流淺灘。大軍行唔到，熄燈嘅精騎可以摸黑西去。" },
      { id: "jingshan", name: "荊山", area: "荊西", owner: "contested", x: 468, y: 498, blurb: "襄陽同武陵之間嘅山。路窄到要牽馬，林密到旌旗都展開唔到。" },
      { id: "changban", name: "長坂", area: "荊襄", owner: "liubiao", x: 508, y: 348, blurb: "當陽一帶。南逃時曹軍騎兵就喺呢度插進來。" },
      { id: "jiangling", name: "江陵", area: "荊襄", owner: "liubiao", x: 300, y: 442, blurb: "長江北岸重鎮。誰佔江陵，誰就扼住西邊水道。曹操南下，糧同印都先堆喺呢度。" },
      { id: "wuling", name: "武陵", area: "五溪", owner: "man", x: 348, y: 568, blurb: "湖南西部山郡，五溪蠻嘅地方。人熟林裡奇襲，唔熟中原禮法。鹽同鐵器比刀有用。" },
      { id: "linjiang", name: "臨江", area: "巴東", owner: "liuzhang", x: 214, y: 456, blurb: "巴郡東口，長江出峽。益州同荊州喺呢度打個照面。" },
      { id: "jiangxia", name: "江夏", area: "江夏", owner: "liuqi", x: 520, y: 408, blurb: "漢水入江附近。劉琦守喺度，你退到呢度先有城。" },
      { id: "wulin", name: "烏林", area: "赤壁", owner: "cao", x: 730, y: 328, blurb: "長江北岸曹軍糧營。夜襲得手，赤壁就會亂。" },
      { id: "chibi", name: "赤壁", area: "赤壁", owner: "contested", x: 688, y: 398, blurb: "長江南岸戰場。火船一貼岸，呢度先分得出邊個贏。" },
      { id: "chaisang", name: "柴桑", area: "江東", owner: "sun", x: 778, y: 400, blurb: "孫權西面水寨。聯吳、舌戰、點兵都喺呢度。" },
      { id: "jianye", name: "建業", area: "江東", owner: "sun", x: 910, y: 268, blurb: "江東根本，長江下游。建業未動，孫權就仲有後路。" },
      { id: "wujun", name: "吳郡", area: "江東", owner: "sun", x: 948, y: 352, blurb: "建業東南腹地。水軍同糧多由呢一帶補上。" },
      { id: "hanzhong", name: "漢中", area: "巴蜀", owner: "zhanglu", x: 168, y: 308, blurb: "秦嶺以南。張魯據住，而家仲未入你嘅戰線。" },
      { id: "chengdu", name: "成都", area: "巴蜀", owner: "liuzhang", x: 138, y: 382, blurb: "巴蜀盆地。劉璋守城，益州唔喺赤壁呢一仗入面。" },
      { id: "bajun", name: "巴郡", area: "巴蜀", owner: "liuzhang", x: 156, y: 452, blurb: "成都南面嘅江邊郡。劉璋嘅人守住，仲未捲入赤壁。" }
    ],
    periods: [
      { stage: 1, name: "新野起家", startEventId: "p1_xinye", here: "xinye" },
      { stage: 2, name: "三顧草廬", startEventId: "p2_visits", here: "xinye" },
      { stage: 3, name: "博望坡", startEventId: "p3_bowang", here: "xinye" },
      {
        stage: 4,
        name: "新野決戰",
        manyName: "新野決戰",
        byAdvisor: {
          "諸葛亮": "新野大火",
          "龐統": "新野守險",
          "徐庶": "新野搬糧",
          "法正": "新野小路",
          "司馬徽": "新野收火",
          "李鐵": "新野火器",
          "胡三": "新野亂陣"
        },
        startEventId: "p4_fire",
        here: "xinye"
      },
      { stage: 5, name: "長坂坡", heldName: "新野出兵", startEventId: "p5_changban", here: "changban" },
      { stage: 6, name: "退守江夏", heldName: "帶城南下", startEventId: "p6_jiangxia", here: "jiangxia" },
      { stage: 7, name: "舌戰群儒", heldName: "以城會孫權", startEventId: "p7_chai", here: "chaisang" },
      { stage: 8, name: "柴桑結盟", heldName: "兩城結盟", startEventId: "p8_prep", here: "chaisang" },
      { stage: 9, name: "赤壁佈陣", startEventId: "p9_chain", here: "chibi" },
      { stage: 10, name: "赤壁之戰", startEventId: "p10_battle", here: "chibi" },
      { stage: 11, name: "暗渡漢水", startEventId: "p11_split", here: "xiangyang" },
      { stage: 12, name: "武陵收蠻", startEventId: "p12_arrive", here: "wuling" },
      { stage: 13, name: "突襲江陵", startEventId: "p13_news", here: "wuling" },
      { stage: 14, name: "華容道", heldName: "帶城追至華容", startEventId: "p14_order", here: "huarong" },
      { stage: 15, name: "江面未收", startEventId: "p15_ash", here: "jiangxia" },
      { stage: 16, name: "江陵斷盟", startEventId: "p16_dawn", here: "jiangling" }
    ],
    bios: {
      "劉備": { name: "劉備", role: "主公", portrait: "assets/portraits/劉備.webp" },
      "關羽": { name: "關羽", role: "武將", portrait: "assets/portraits/關羽.webp", birthplace: "河東解縣", background: "賣棗出身，同你同張飛結拜。由涿郡跟到新野，刀都未放下。", personality: "傲、重義。最憎人背後話佢，對自己人可以忍。" },
      "張飛": { name: "張飛", role: "武將", portrait: "assets/portraits/張飛.webp", birthplace: "涿郡", background: "賣酒屠戶出身，把聲音大過鼓。衝陣永遠排第一。", personality: "直腸直肚。對兄弟真心，一發起上嚟連你都要拉住。" },
      "趙雲": { name: "趙雲", role: "武將", portrait: "assets/portraits/趙雲.webp", birthplace: "常山真定", background: "本來喺公孫瓚手下，後來睇中你先跟過嚟。衝陣係為護人。", personality: "穩陣、乾淨。唔肯用百姓擋刀。" },
      "諸葛亮": { name: "諸葛亮", role: "軍師", portrait: "assets/portraits/諸葛亮.webp", birthplace: "琅琊陽都", background: "避亂去荊州種田，人叫佢臥龍。未出山已經有人話佢睇得透三分。", personality: "腦轉得快，說話直接。你夠誠意先肯落場。" },
      "徐庶": { name: "徐庶", role: "軍師", portrait: "assets/portraits/徐庶.webp", birthplace: "潁川", background: "後生時喺江湖打滾，後來先讀書。人稱單福，識兵亦識做人。", personality: "講義氣。一講到阿媽同舊交情就軟，軍令就唔會亂。" },
      "司馬徽": { name: "司馬徽", role: "軍師", portrait: "assets/portraits/司馬徽.webp", birthplace: "潁川陽翟", background: "人稱水鏡，隱喺荊州識人。臥龍、鳳雛都係佢講出口。", personality: "說話留半句。你問一句，佢先肯再講多半句。" },
      "龐統": { name: "龐統", role: "軍師", portrait: "assets/portraits/龐統.webp", birthplace: "襄陽", background: "水鏡話佢係鳳雛。樣貌普通，所以好多人第一眼睇走寶。", personality: "計謀狠、性子直。最憎人只睇樣。" },
      "法正": { name: "法正", role: "軍師", portrait: "assets/portraits/法正.webp", birthplace: "扶風郿縣", background: "益州來嘅謀士，對城門同人情都熟，想搵個肯信佢嘅主。", personality: "有仇必報，計策偏陰。你信佢，佢就幫你開路。" },
      "張遼": { name: "張遼", role: "武將", portrait: "assets/portraits/張遼.webp", birthplace: "雁門馬邑", background: "曹操手下大將，打過好多場硬仗。敵人聽到個名都會停一停。", personality: "戰場清醒。唔食空話，但食誠意同勝算。" },
      "荀攸": { name: "荀攸", role: "軍師", birthplace: "潁川", background: "曹操身邊嘅軍師，好多仗未打已經喺佢盤度算完。", personality: "笑面，算數算到你底褲都乾。" },
      "徐晃": { name: "徐晃", role: "武將", portrait: "assets/portraits/徐晃.webp", birthplace: "河東楊縣", background: "曹操陣裡用大斧嘅穩陣大將，行軍唔易亂。", personality: "唔易被人煽動。酒可以飲，最後只跟道理走。" },
      "魯肅": { name: "魯肅", role: "軍師", birthplace: "臨淮東城", background: "孫權手下嘅謀士，主張聯劉抗曹。人未到，信先到江夏。", personality: "厚道、睇得遠。唔鐘意兩邊一齊爛。", },
      "周瑜": { name: "周瑜", role: "武將", birthplace: "廬江舒縣", background: "江東大都督，水軍係佢帶大。柴桑營裡把聲音好細，但令好硬。", personality: "傲、精明。肯同你聯盟，唔肯將帥印分你。" },
      "李鐵": { name: "李鐵", role: "軍師", portrait: "assets/portraits/李鐵.webp", birthplace: "南陽西山", background: "山寨匠人，寨裡專門整土炮同火雷。火藥味未散就肯跟你出山。", personality: "手穩、話少。一講到火器就眼亮。專長：土炮、火雷。" },
      "胡三": { name: "胡三", role: "軍師", portrait: "assets/portraits/胡三.webp", birthplace: "荊州山中", background: "江湖奇人，腰間永遠掛住酒葫蘆。酒未落肚，唔肯講正路。", personality: "飲酒之後先肯出怪招。專長：誘敵、亂陣。" },
      "周倉": { name: "周倉", role: "武將", portrait: "assets/portraits/周倉.webp", birthplace: "常山", background: "黑面大漢，本來喺山寨攔路。聽過你個名，就想跟住行。", personality: "力大、話直。專長：搬糧、開路。" },
      "阿海": { name: "阿海", role: "武將", portrait: "assets/portraits/阿海.webp", birthplace: "江夏", background: "江夏漁家出身，細個就識水性，船仔比刀熟。", personality: "嘴快、膽細，但水裡唔會慌。專長：夜航、探水。" },
      "沙摩柯": { name: "沙摩柯", role: "武將", portrait: "assets/portraits/沙摩柯.webp", birthplace: "武陵五溪", background: "五溪蠻首領。山洪同外族佢都見過，刀係最後先出。後尾肯帶山林精兵跟你出武陵。", personality: "話少、記仇亦記恩。鹽同鐵器說得動佢，空頭宗親就唔得。專長：山林奇襲。" }
    },
    extremeEndings: {
      army_0: army0,
      army_100: army100,
      people_0: people0,
      people_100: people100,
      food_0: food0,
      food_100: food100,
      prestige_0: prestige0,
      prestige_100: prestige100
    },
    trueEnding: truth,
    hiddenEnding: eastWind,
    finalEndings: [eastWind, raid, retreat, deathBattle],
    endingCatalog: [
      tagged(army0, "兵力歸零"),
      tagged(army100, "兵力爆棚"),
      tagged(people0, "民心盡失"),
      tagged(food0, "糧草斷絕"),
      tagged(prestige0, "威望墜地"),
      tagged(people100, "民心歸附"),
      tagged(food100, "糧草充盈"),
      tagged(prestige100, "威望極盛"),
      tagged(eastWind, "借東風"),
      tagged(raid, "赤壁奇襲"),
      tagged(retreat, "退守江夏"),
      tagged(deathBattle, "戰死沙場"),
      tagged(truth, "未分勝負"),
      tagged(noAdvisor, "冇軍師敗亡"),
      tagged(moodBreak, "情緒崩潰"),
      tagged(griefEnd, "悲憤失算"),
      tagged(warlord, "奪江陵"),
      tagged(liedBrother, "兄弟唔認"),
      tagged(wuxiGrudge, "五溪記仇"),
      tagged(emptyHands, "兩頭落空"),
      tagged(cityFire, "帶城破曹"),
      tagged(cityRaid, "帶城夜襲"),
      tagged(cityRetreat, "城還在"),
      tagged(cityTrue, "帶城未分勝負"),
      tagged(huarongRelease, "華容放曹"),
      tagged(cityHuarongRelease, "帶城放曹"),
      tagged(huarongSlay, "華容誅曹"),
      tagged(cityHuarongSlay, "帶城誅曹"),
      tagged(huarongCapture, "華容擒曹"),
      tagged(cityHuarongCapture, "帶城擒曹"),
      tagged(huarongFled, "華容走脫"),
      tagged(cityHuarongFled, "帶城走脫"),
      tagged(trueHold, "守住未分"),
      tagged(cityTrueHold, "兩城未分"),
      tagged(trueRift, "各守各岸"),
      tagged(cityTrueRift, "兩城心涼"),
      tagged(truePress, "再出未分"),
      tagged(cityTruePress, "兩城再出"),
      tagged(trueGain, "再迫一程"),
      tagged(cityTrueGain, "兩城再迫"),
      tagged(jlStand, "江陵還在"),
      tagged(jlTruce, "城下暫和"),
      tagged(jlFeiLeave, "城在人走"),
      tagged(jlWuxiStill, "五溪未消"),
      tagged(jlWuxiEase, "刀未出"),
      tagged(jlFall, "江陵不守")
    ],
    events: [
      {
        id: "p1_xinye",
        stage: 1,
        year: 201,
        character: "劉備",
        title: "初到新野",
        dialogue: "你帶住關羽、張飛、趙雲同三千殘兵入新野。劉表畀你呢度落腳，街坊未信你，樊城又有人求救。街坊信你幾多、你個名響唔響，草廬嘅門先會開。信同名未夠，門就未必開。第一步點行，亦會開始你喺新野嘅準備——安民、請賢、備戰、整軍。",
        choices: [
          opt("減稅安民，等街坊肯開門", { army: 500, people: 6, food: -2, prestige: 3 }, "p1_hearts", { flags: ["xinye_kind"], holdStep: 1, policy: { track: "anmin", delta: 1 }, policyLabel: "準備・安民 +1" }),
          opt("先招兵，有刀先有話語權", { army: 1800, people: -4, food: -4, prestige: 1 }, "p1_army", { flags: ["xinye_army"] }),
          opt("去樊城睇下邊個求救", { army: -200, people: 2, prestige: 2 }, "p1_fan", { flags: ["heard_fan"] })
        ]
      },
      {
        id: "p1_hearts",
        stage: 1,
        year: 202,
        special: "recruit",
        character: "徐庶",
        title: "街坊開門",
        dialogue: "市集開始有人叫你劉使君。一個叫單福嘅人喺茶檔等你，話自己識兵。你可以再安民，或者試下請佢落場。",
        introduce: ["徐庶"],
        choices: [
          opt("再減一次稅，把口碑做實", { army: 200, people: 4, food: -1, prestige: 2 }, "p1_gate", {
            holdStep: 2,
            policy: { track: "anmin", delta: 1 },
            policyLabel: "準備・安民 +1",
            afterLine: { who: "徐庶", text: "稅再讓一次，榜同稅先連得住。街坊先會當你係使君，唔係過客。" }
          }),
          opt("請徐庶落場", { people: 4, prestige: 2 }, "p1_gate", {
            recruit: "徐庶",
            add: ["徐庶"],
            flags: ["got_xushu"],
            policy: { track: "anmin", delta: 1 },
            policyLabel: "準備・安民 +1",
            afterLine: { who: "徐庶", text: "我入帳，先幫你把口碑做實。安民同請人，可以一齊行。" },
            fallback: instead("徐庶已喺營，改請佢整糧", { food: 6, prestige: 1 }, ["xushu_grain"])
          })
        ]
      },
      {
        id: "p1_army",
        stage: 1,
        year: 202,
        special: "attack",
        character: "張飛",
        title: "營裡點兵",
        dialogue: "張飛已經擸高晒衫袖，話城外有山賊搶糧。你可以揀直接殺出去，或者留喺度練好兵、穩陣啲先。",
        choices: [
          opt("出城打山賊", { army: -400, people: 2, food: 3, prestige: 2 }, "p1_gate", {
            flags: ["beat_bandits"],
            afterLine: { who: "張飛", text: "打散山賊，糧會返。呢步唔算安民，亦唔損你喺新野嘅準備。" }
          }),
          opt("留喺營練兵，山賊遲啲先算", { army: 900, people: -2, food: -3, prestige: 1 }, "p1_gate", {
            policy: { track: "anmin", delta: -1 },
            policyLabel: "準備・安民 -1",
            afterLine: { who: "張飛", text: "人留喺營，街坊就覺得你只顧刀。安民退咗一步。準備未散，但要補返榜同稅。" }
          }),
          opt("分一半人守倉", { army: 200, food: 4, people: 1 }, "p1_gate", {
            guardGranary: true,
            afterLine: { who: "張飛", text: "倉守住，呢步唔損安民。" }
          })
        ]
      },
      {
        id: "p1_fan",
        stage: 1,
        year: 202,
        special: "fork",
        character: "劉備",
        title: "樊城一封信",
        dialogue: "樊城嗰邊話有曹軍探子摸咗過河。劉表班人依家望實你：如果你肯出兵，樊城就會記住你呢份人情；或者你淨係派趙雲去望兩眼，就當係做個樣、交足功課算數。",
        choices: [
          opt("出兵幫樊城擋一擋", { army: -300, people: 2, prestige: 3 }, "p1_gate", {
            flags: ["helped_fan"],
            map: { fancheng: "liubei" },
            policy: { track: "anmin", delta: 1 },
            policyLabel: "準備・安民 +1",
            afterLine: { who: "劉備", text: "樊城記住呢份人情，亦係個名。單靠呢一場，安民仲未齊，回頭仍要靠榜同稅。" }
          }),
          opt("只派趙雲去看，大軍留低", { army: 200, prestige: 1 }, "p1_gate", {
            recruit: "趙雲",
            fallback: (function () {
              var alt = instead("趙雲已喺營，改由佢帶路探城", { army: 300, prestige: 2 }, ["yun_scout"]);
              alt.afterLine = { who: "趙雲", text: "睇完就返。呢一步未算安民。" };
              return alt;
            })(),
            afterLine: { who: "趙雲", text: "睇完就返。呢一步未算安民。" }
          })
        ]
      },
      {
        id: "p1_gate",
        stage: 1,
        year: 207,
        character: "司馬徽",
        title: "隆中有個名",
        introduce: ["司馬徽"],
        dialogue: "水鏡先生經過新野，留低一句：隆中有個臥龍。臥龍要睇兩樣：新野有冇人信你，同你自己個名立咗未。信同名未夠，門就未必開。差嘅可以再補；補唔到，先至上山。",
        choices: [
          opt("再貼安民榜，把名做響", { army: 300, people: 2, food: 2, prestige: 1 }, null, {
            flags: ["hearts_ready"],
            holdStep: 3,
            policy: { track: "anmin", delta: 1 },
            policyLabel: "準備・安民 +1",
            afterLine: { who: "司馬徽", text: "榜同稅連住做，個名先會響。呢一步係安民。" }
          }),
          opt("大練一輪，再上山", { army: 800, people: -1, food: -2, prestige: 1 }, null, {
            policy: { track: "anmin", delta: -1 },
            policyLabel: "準備・安民 -1",
            afterLine: { who: "司馬徽", text: "刀練響咗，街坊就遠一步。安民退咗半步，唔係清晒，但要補返。" }
          }),
          opt("先囤糧，草廬可以遲幾日", { army: 100, food: 6, people: 1 }, null, {
            afterLine: { who: "司馬徽", text: "糧先入倉，唔損你安民。門，仍然要靠信同名。" }
          })
        ]
      },
      {
        id: "p2_visits",
        stage: 2,
        year: 207,
        character: "諸葛亮",
        title: "三顧草廬",
        dialogue: "你第三次行到草廬門前。入面有人彈琴，門還未開。",
        entryCheck: {
          tests: [
            { stat: "people", gte: 60 },
            { stat: "prestige", gte: 55 }
          ],
          pass: {
            setFlags: ["zhuge_accept"],
            addRoster: ["諸葛亮"],
            dialogue: "諸葛亮開門，睇完你身後嗰班肯跟你嘅街坊。佢收起扇：「新野真係有人信你，個名亦立咗。我出山。」",
            choices: [
              opt("請孔明即刻睇曹操點打", { army: 100, people: 1, food: -2, prestige: 2 }, "p2_plan", { flags: ["listen_zhuge"], holdStep: 4, policyLabel: "準備・請賢完成" }),
              opt("請佢先安頓新野百姓", { people: 2, food: 2, prestige: 1 }, "p2_plan", {
                flags: ["listen_zhuge"],
                policyLabel: "準備・請賢完成",
                afterLine: { who: "諸葛亮", text: "安頓百姓，亦係新野要做嘅準備。請賢，我認。" }
              })
            ]
          },
          fail: {
            setFlags: ["zhuge_refused"],
            special: "recruit",
            dialogue: "諸葛亮擰晒頭：「我出山要睇新野有冇人信你，同你個名立咗未。而家街坊未跟得實，個名亦未穩。呢度門我唔開住。」",
            choices: [
              opt("轉去請龐統", { people: 1, prestige: 2 }, "p2_other", {
                recruit: "龐統",
                add: ["龐統"],
                flags: ["alt_advisor"],
                fallback: instead("龐統已喺營，改聽佢講一條險計", { prestige: 2, food: -1 }, ["pangtong_trick"])
              }),
              opt("去請徐庶落場", { people: 2, prestige: 1 }, "p2_other", {
                recruit: "徐庶",
                add: ["徐庶"],
                flags: ["alt_advisor"],
                fallback: instead("徐庶已喺營，改請佢巡城", { army: 200, people: 1 }, ["xushu_patrol"])
              }),
              opt("唔請人，兄弟自己頂", { army: 200, prestige: 1 }, "p2_brothers", { flags: ["brothers_only"] })
            ]
          }
        },
        choices: [
          opt("再敲一次門", {}, null)
        ]
      },
      {
        id: "p2_revisit",
        stage: 2,
        year: 207,
        character: "諸葛亮",
        title: "改日再訪",
        dialogue: "你依先前約，再上隆中。諸葛亮立喺門前：「你差嘅一截，而家補咗未？門，我仍然要睇新野有冇人信你，同你個名立咗未。只呢一次。」",
        choices: [
          opt("再貼安民榜，把名做響", { army: 300, people: 2, food: 2, prestige: 1 }, "p2_visits", {
            policy: { track: "anmin", delta: 1 },
            policyLabel: "準備・安民 +1",
            reopenZhuge: true,
            afterLine: { who: "司馬徽", text: "榜同稅連住做，個名先會響。呢一步係安民。" }
          }),
          opt("直接再敲草廬門", {}, "p2_visits", {
            reopenZhuge: true,
            afterLine: { who: "劉備", text: "糧已留下，而家再敲一次。" }
          })
        ]
      },
      {
        id: "p2_plan",
        stage: 2,
        year: 207,
        character: "諸葛亮",
        title: "孔明出計",
        requireFlags: ["zhuge_accept"],
        dialogue: "孔明喺個沙盤度畫咗兩條路。曹操話咁快就殺到埋嚟，新野呢邊，一係準備放把火燒咗佢，一係即刻收埋晒啲糧草先。",
        choices: [
          opt("照佢講，先備火攻", { army: -200, food: -3, prestige: 2 }, "p2_ready", {
            flags: ["fire_ready"],
            holdStep: 5,
            policy: { track: "beizhan", delta: 1 },
            policyLabel: "準備・備戰 +1",
            afterLine: { who: "諸葛亮", text: "火先備住。呢一步係備戰。" }
          }),
          opt("先囤糧，火可以遲一遲", { army: 300, people: 1, food: 6, prestige: 1 }, "p2_ready", {
            flags: ["grain_first"],
            afterLine: { who: "諸葛亮", text: "糧入倉，唔損你備戰。火可以後補，但要記住仲未備。" }
          })
        ]
      },
      {
        id: "p2_other",
        stage: 2,
        year: 207,
        special: "recruit",
        character: "司馬徽",
        title: "草廬之後",
        requireFlags: ["zhuge_refused"],
        dialogue: "你帶住新請嘅人返新野。水鏡先生喺路口等你。你可以留低佢、請法正幫手出謀獻策，或者上山寨。",
        choices: [
          opt("請水鏡先生留低指點", { people: 1, food: -1, prestige: 2 }, "p2_ready", {
            recruit: "司馬徽",
            add: ["司馬徽"],
            flags: ["sima_stays"],
            fallback: instead("水鏡已喺營，改聽佢再講半句", { prestige: 2 }, ["sima_hint"])
          }),
          opt("再請法正出計", { food: 2, prestige: 1 }, "p2_ready", {
            recruit: "法正",
            add: ["法正"],
            flags: ["alt_advisor"],
            fallback: instead("法正已喺營，改用佢嘅舊路", { food: 4, prestige: 1 }, ["fazheng_road"])
          }),
          opt("去山寨，只請一個", { food: -1, prestige: 1 }, "p2_wild", { flags: ["seek_wild"] })
        ]
      },
      {
        id: "p2_wild",
        stage: 2,
        year: 207,
        special: "recruit",
        character: "劉備",
        title: "山寨奇人",
        requireFlags: ["zhuge_refused"],
        dialogue: "西山寨門半開。手上有火藥味嘅匠人叫李鐵，掛住酒葫蘆嘅叫胡三。兩個對望一眼，話寨裡只放一個人跟你走。另一個要留低守寨。",
        choices: [
          opt("請李鐵出山整火器", { army: 200, food: -2, prestige: 1 }, "p2_ready", {
            recruit: "李鐵",
            add: ["李鐵"],
            flags: ["wild_path", "got_liti"],
            fallback: instead("李鐵入唔到營，改叫人再整一輪火雷", { prestige: 1, food: -1 }, ["liti_more"])
          }),
          opt("請胡三帶住酒同怪招", { people: 1, prestige: 2, food: -1 }, "p2_ready", {
            recruit: "胡三",
            add: ["胡三"],
            flags: ["wild_path", "got_husan"],
            fallback: instead("胡三入唔到營，改聽人再講一招", { prestige: 2 }, ["husan_more"])
          }),
          opt("兩個都唔請，掩門返去", { army: 100, prestige: 1 }, "p2_ready", { flags: ["left_camp"] })
        ]
      },
      {
        id: "p2_brothers",
        stage: 2,
        year: 207,
        character: "張飛",
        title: "兄弟自己頂",
        requireFlags: ["zhuge_refused"],
        dialogue: "草廬門掩返。你冇再請人。關羽、張飛、趙雲圍住你。下一場仗冇人獻策。",
        choices: [
          opt("叫兄弟聽令", { army: 300, prestige: 1 }, "p2_ready", { flags: ["brothers_ready"] }),
          opt("自己默好打法", { army: 200, food: 1 }, "p2_ready"),
          opt("再望一眼草廬，門還係關", { people: 1, prestige: 1 }, "p2_ready", { flags: ["looked_back"] })
        ]
      },
      {
        id: "p2_ready",
        stage: 2,
        year: 208,
        character: "趙雲",
        title: "曹軍探子",
        dialogue: "趙雲捉到一個曹操探子。個探子話大軍已經過河，新野係第一口。你點處理佢，博望坡就點開場。",
        choices: [
          opt("放佢走，叫佢帶話：新野有備", { people: 2, prestige: -1 }, null, {
            flags: ["spared_spy"],
            holdStep: 6,
            policy: { track: "beizhan", delta: 1 },
            policyLabel: "準備・備戰 +1",
            afterLine: { who: "趙雲", text: "話帶出去：新野有備。呢一步係備戰。" }
          }),
          opt("斬佢立威", { army: 100, people: -2, prestige: 3 }, null, {
            flags: ["killed_spy"],
            policy: { track: "beizhan", delta: -1 },
            policyLabel: "準備・備戰 -1",
            afterLine: { who: "趙雲", text: "人頭可立威，但『新野有備』呢句就傳唔出去。備戰退咗一步。準備未散，要靠後手補。" }
          }),
          opt("問出糧道再放人", { army: 200, food: 5, prestige: 1 }, null, {
            flags: ["spy_grain"],
            afterLine: { who: "趙雲", text: "糧道問到，但未叫做把『有備』傳出去。" }
          })
        ]
      },
      {
        id: "p3_bowang",
        stage: 3,
        year: 208,
        needsAdvisor: true,
        character: "張飛",
        title: "夏侯惇殺到",
        dialogue: "夏侯惇帶兵摸到博望坡。帳裡邊個出計，坡上就點打。你亦可以守住坡口，或者開仗前再拉人。",
        voice: [
          {
            has: ["諸葛亮"],
            character: "諸葛亮",
            dialogue: "夏侯惇殺到博望坡。孔明話坡窄，可以伏。火燒博望係佢嘅計。你亦可以守住坡口，或者開仗前再拉人。"
          },
          {
            has: ["龐統"],
            lacks: ["諸葛亮"],
            character: "龐統",
            dialogue: "夏侯惇殺到博望坡。龐統話呢度唔好放火。"
          },
          {
            has: ["徐庶"],
            lacks: ["諸葛亮"],
            character: "徐庶",
            dialogue: "夏侯惇殺到博望坡。徐庶話新野糧少。夏侯惇嘅糧車先係目標。"
          },
          {
            has: ["法正"],
            lacks: ["諸葛亮"],
            character: "法正",
            dialogue: "夏侯惇殺到博望坡。法正話佢識一條小路，可以摸到背後。"
          },
          {
            has: ["司馬徽"],
            lacks: ["諸葛亮"],
            character: "司馬徽",
            dialogue: "夏侯惇殺到博望坡。水鏡先生唔落場。佢留一句：坡窄，火會燒返自己。收起火把。"
          }
        ],
        entryCheck: {
          hasFlags: ["wild_path"],
          pass: {
            character: "劉備",
            title: "坡上唔跟兵書",
            dialogue: "夏侯惇殺到博望坡。你可以推石頭，或者照張飛嘅說話衝落去殺敵。",
            voice: [
              {
                has: ["李鐵"],
                lacks: ["胡三"],
                character: "李鐵",
                dialogue: "夏侯惇殺到博望坡。李鐵話可以埋土炮同火雷。你亦可以照張飛咁衝。"
              },
              {
                has: ["胡三"],
                lacks: ["李鐵"],
                character: "胡三",
                dialogue: "夏侯惇殺到博望坡。胡三話裝醉引佢入坡。你亦可以照張飛咁衝。"
              }
            ],
            /* 換計例外：人唔在場就換另一條唔靠佢出手嘅計，可以無 lock。唔好用嚟換成「你自己頂」。 */
            choices: [
              opt("埋土炮火雷燒坡", { army: -600, food: -2, prestige: 2 }, "p3_liti", {
                flags: ["wild_cannon"],
                need: "李鐵",
                death: { name: "李鐵", battle: "博望坡埋炮", next: "die_lei_bowang", chance: 0.3 },
                ifGone: gone("坡頂推落石頭燒坡", { army: -500, prestige: 1 }, "p3_rock", { flags: ["rock_fall"] })
              }),
              opt("胡三假醉，引夏侯惇入坡", { army: -400, people: 1, prestige: 2 }, "p3_husan", {
                flags: ["wild_drunk"],
                need: "胡三",
                death: { name: "胡三", battle: "博望坡醉誘", next: "die_hu_bowang", chance: 0.2 },
                ifGone: gone("路口堆乾柴，唔使醉酒", { army: -300, food: -1, prestige: 1 }, "p3_brush", { flags: ["dry_brush"] })
              }),
              opt("照張飛咁衝落去殺敵", { army: -800, prestige: 1 }, "p3_charge", {
                flags: ["ambush_bowang"],
                need: "張飛",
                ifGone: gone("張飛已倒，衝坡呢招冇咗", { army: -200, people: 1 }, "p3_after", { flags: ["lost_fei_charge"], lock: true })
              })
            ]
          }
        },
        planDialogue: "坡上有幾個人都想出計。你揀一個聽，唔好叫遊戲幫你揀。",
        planTitle: "你揀邊個嘅計",
        planMore: opt("再聽另一個軍師", { prestige: 1 }, "p3_more"),
        planTail: opt("開仗前再拉一個人入帳", { prestige: 1 }, "p3_recruit", { flags: ["seek_more"], skipIfFlags: ["seek_more"] }),
        planExtras: [
          opt("守住坡口，唔先出手", { army: -300, people: 1, food: -2 }, "p3_hold", { flags: ["held_bowang"] }),
          opt("開仗前再拉一個人入帳", { prestige: 1 }, "p3_recruit", { flags: ["seek_more"], skipIfFlags: ["seek_more"] })
        ],
        plans: [
          {
            need: "諸葛亮",
            character: "諸葛亮",
            title: "火要沿坡走",
            dialogue: "夏侯惇殺到博望坡。諸葛亮把扇一合：「坡頂放火，風會幫你。火燒博望。」",
            choice: opt("設伏燒坡", { army: -700, prestige: 2 }, "p3_ambush", {
              flags: ["ambush_bowang"],
              holdStep: 7,
              policy: { track: "beizhan", delta: 1 },
              policyLabel: "準備・備戰 +1",
              afterLine: { who: "諸葛亮", text: "坡上設伏，呢一步係備戰。" }
            })
          },
          {
            need: "龐統",
            character: "龐統",
            title: "險路分兵",
            dialogue: "夏侯惇殺到博望坡。龐統話坡頂一放火，會燒到自己人。佢要分兵走險路。",
            choice: opt("龐統分兵走險路", { army: -400, prestige: 2 }, "p3_pangtong", { flags: ["pangtong_risk"] })
          },
          {
            need: "徐庶",
            character: "徐庶",
            title: "奪糧唔放火",
            dialogue: "夏侯惇殺到博望坡。徐庶話火會燒到坡下村。佢要夜奪糧車，唔燒坡。",
            choice: opt("徐庶夜奪糧車", { army: -300, food: 2, prestige: 1 }, "p3_xushu", { flags: ["xushu_grain"] })
          },
          {
            need: "法正",
            character: "法正",
            title: "小路夾後",
            dialogue: "夏侯惇殺到博望坡。法正話佢識一條小路，可以摸到背後。",
            choice: opt("法正抄小路夾後", { army: -500, prestige: 2 }, "p3_fazheng", { flags: ["fazheng_path"] })
          },
          {
            need: "司馬徽",
            character: "司馬徽",
            title: "收起火把",
            dialogue: "夏侯惇殺到博望坡。水鏡先生唔落場。佢留一句：坡窄，火會燒返自己。收起火把。",
            choice: opt("水鏡叫你收起火把", { people: 1, food: -1, prestige: 1 }, "p3_sima", { flags: ["sima_quiet"] })
          }
        ],
        choices: [
          opt("設伏燒坡", { army: -700, prestige: 2 }, "p3_ambush", {
            flags: ["ambush_bowang"],
            holdStep: 7,
            policy: { track: "beizhan", delta: 1 },
            policyLabel: "準備・備戰 +1",
            afterLine: { who: "劉備", text: "坡上設伏，呢一步係備戰。" }
          }),
          opt("守住坡口，唔先出手", { army: -300, people: 1, food: -2 }, "p3_hold", { flags: ["held_bowang"] }),
          opt("開仗前再拉一個人入帳", { prestige: 1 }, "p3_recruit", { flags: ["seek_more"], skipIfFlags: ["seek_more"] })
        ]
      },
      {
        id: "p3_ambush",
        stage: 3,
        year: 208,
        special: "attack",
        character: "張飛",
        title: "火燒博望",
        dialogue: "火沿坡走。夏侯惇嘅前隊亂咗。張飛問你追唔追。追就殺多一陣，收兵就留力畀新野。",
        voice: [
          {
            has: ["諸葛亮"],
            dialogue: "孔明把扇一收，火就沿坡走。夏侯惇嘅前隊亂咗。張飛問你追唔追。追就殺多一陣，收兵就留力畀新野。"
          }
        ],
        whenGone: {
          "張飛": {
            character: "劉備",
            dialogue: "火沿坡走。夏侯惇前隊亂咗。張飛已經倒咗，追唔追你自己決。"
          }
        },
        choices: [
          opt("追出去再打一截", { army: -500, food: 2, prestige: 2 }, "p3_after", {
            holdStep: 8,
            flags: ["chased_xiahou"],
            need: "張飛",
            policy: { track: "beizhan", delta: 1 },
            policyLabel: "準備・備戰 +1",
            afterLine: { who: "張飛", text: "追一截，備戰再進一步。就算唔追，備戰都未必要斷。" },
            death: { name: "張飛", battle: "博望坡追擊", next: "die_bowang_fei", chance: 0.2 },
            ifGone: gone("張飛已倒，追擊呢招冇咗", { army: -200, people: 1 }, "p3_after", { flags: ["lost_fei_charge"], lock: true })
          }),
          opt("收兵，唔好追出坡", { army: 200, people: 1, food: -1 }, "p3_after", {
            afterLine: { who: "張飛", text: "力留給新野。備戰唔因收兵就散。" }
          })
        ]
      },
      {
        id: "p3_hold",
        stage: 3,
        year: 208,
        special: "attack",
        character: "關羽",
        title: "坡口死守",
        dialogue: "關羽守住坡口，曹軍撞咗三次都未入。你可以夜襲佢營，或者等到佢自己亂。",
        whenGone: {
          "關羽": {
            character: "劉備",
            dialogue: "關羽已經倒咗。坡口換咗另一隊頂住，曹軍撞咗三次都未入。你可以夜襲，或者等到佢自己亂。"
          }
        },
        choices: [
          opt("夜襲佢後隊", { army: -400, food: 3, prestige: 2 }, "p3_after", {
            flags: ["night_raid"],
            death: { name: "關羽", battle: "博望坡夜襲", next: "die_bowang_guan", chance: 0.25 }
          }),
          opt("等到天光再算", { army: 100, people: 1, food: -2 }, "p3_after")
        ]
      },
      {
        id: "p3_liti",
        stage: 3,
        year: 208,
        special: "attack",
        character: "李鐵",
        title: "土炮震坡",
        dialogue: "土炮一響，坡石崩落。夏侯惇前隊亂咗。",
        choices: [
          opt("趁亂追一截", { army: -400, prestige: 2, food: 1 }, "p3_after", {
            flags: ["chased_xiahou"],
            need: "張飛",
            death: { name: "張飛", battle: "博望坡追擊", next: "die_bowang_fei", chance: 0.2 },
            ifGone: gone("張飛已倒，追擊呢招冇咗", { army: -200, people: 1 }, "p3_after", { flags: ["lost_fei_charge"], lock: true })
          }),
          opt("收炮回城", { army: 100, people: 1, food: -1 }, "p3_after")
        ]
      },
      {
        id: "p3_rock",
        stage: 3,
        year: 208,
        special: "attack",
        character: "劉備",
        title: "推石堵坡",
        dialogue: "你叫人推落石頭，堵住坡口。",
        choices: [
          opt("推完就守住", { army: -200, people: 1, prestige: 1 }, "p3_after"),
          opt("再推一輪，然後收兵", { army: -300, food: 1 }, "p3_after", { flags: ["rock_twice"] })
        ]
      },
      {
        id: "p3_husan",
        stage: 3,
        year: 208,
        special: "attack",
        character: "胡三",
        title: "醉步引敵",
        dialogue: "胡三掛住酒葫蘆走出坡口，腳步浮。夏侯惇以為你軍心散。",
        choices: [
          opt("等佢入坡，兩邊合圍", { army: -400, prestige: 2 }, "p3_after", { flags: ["drunk_pocket"] }),
          opt("叫胡三快退，唔好玩盡", { army: 100, people: 1 }, "p3_after")
        ]
      },
      {
        id: "p3_brush",
        stage: 3,
        year: 208,
        special: "attack",
        character: "劉備",
        title: "乾柴堵路",
        dialogue: "你叫人喺路口堆乾柴，只堵路，唔點火。夏侯惇嘅馬要慢下來。",
        choices: [
          opt("堵完就守", { army: -200, people: 1 }, "p3_after"),
          opt("收柴回城", { food: 1, army: 100 }, "p3_after")
        ]
      },
      {
        id: "p3_charge",
        stage: 3,
        year: 208,
        special: "attack",
        character: "張飛",
        title: "張飛衝坡",
        whenGone: {
          "張飛": {
            character: "劉備",
            dialogue: "張飛已經戰死。你自己帶人衝落坡。冇人放火，同夏侯惇硬碰。"
          }
        },
        dialogue: "張飛唔等計。佢帶人衝落坡。冇人放火，夏侯惇同你硬碰。",
        choices: [
          opt("跟住衝", { army: -500, prestige: 1 }, "p3_after", {
            flags: ["charged_with_fei"],
            need: "張飛",
            death: { name: "張飛", battle: "博望坡追擊", next: "die_bowang_fei", chance: 0.2 },
            ifGone: gone("張飛已倒，衝坡呢招冇咗", { army: -200, people: 1 }, "p3_after", { flags: ["lost_fei_charge"], lock: true })
          }),
          opt("叫佢收，留力畀新野", { army: 200, people: 1 }, "p3_after")
        ]
      },
      {
        id: "p3_pangtong",
        stage: 3,
        year: 208,
        special: "attack",
        character: "龐統",
        title: "險路分兵",
        dialogue: "龐統唔肯放火。佢話夏侯惇性急，你露一隊做餌，另一隊抄坡後。",
        choices: [
          opt("露一隊引佢，另一隊抄後", { army: -400, prestige: 2 }, "p3_after", {
            flags: ["decoy_rear"],
            need: "張飛",
            death: { name: "張飛", battle: "博望坡做餌", next: "die_bowang_fei", chance: 0.2 },
            ifGone: gone("張飛已倒，做餌呢招冇咗", { army: -200, people: 1 }, "p3_after", { flags: ["lost_fei_decoy"], lock: true })
          }),
          opt("兩隊都收住，等佢自己亂", { army: 100, food: 1, people: 1 }, "p3_after")
        ]
      },
      {
        id: "p3_xushu",
        stage: 3,
        year: 208,
        special: "attack",
        character: "徐庶",
        title: "奪糧唔放火",
        dialogue: "徐庶指住坡下嘅糧車。佢話新野最缺米。你搶糧，唔搶場面。",
        choices: [
          opt("夜奪糧車", { army: -300, food: 5, prestige: 2 }, "p3_after", { flags: ["took_grain_cart"] }),
          opt("只截前隊，糧車留低", { army: -200, prestige: 1 }, "p3_after")
        ]
      },
      {
        id: "p3_fazheng",
        stage: 3,
        year: 208,
        special: "attack",
        character: "法正",
        title: "小路夾後",
        dialogue: "法正帶你行一條唔見得光嘅小路。出到夏侯惇背後，先出手。",
        choices: [
          opt("背後一擊就走", { army: -400, prestige: 2, food: 1 }, "p3_after", { flags: ["rear_strike"] }),
          opt("小路只探，唔交戰", { army: 100, prestige: 1 }, "p3_after")
        ]
      },
      {
        id: "p3_sima",
        stage: 3,
        year: 208,
        special: "fork",
        character: "司馬徽",
        title: "收起火把",
        dialogue: "水鏡先生拂袖。坡窄，火會燒返自己人。你收起所有火把，叫關羽守口，用鼓聲嚇散前隊。",
        choices: [
          opt("擂鼓，亂佢前隊", { army: -200, prestige: 2 }, "p3_after", { flags: ["drum_line"] }),
          opt("熄火把，等到天光", { people: 2, food: -2, army: 100 }, "p3_after")
        ]
      },
      {
        id: "p3_recruit",
        stage: 3,
        year: 208,
        special: "recruit",
        character: "劉備",
        title: "開仗前補人",
        dialogue: "博望未開打，帳外仲有人肯見你。人若已喺營，可以叫佢點一次兵。",
        introduce: ["龐統", "徐庶", "法正"],
        choices: [
          opt("請龐統入帳", { prestige: 2 }, "p3_bowang", {
            recruit: "龐統",
            add: ["龐統"],
            flags: ["got_pangtong"],
            fallback: instead("龐統已喺營，改用佢嘅伏路", { army: 200, prestige: 1 }, ["pangtong_ready"])
          }),
          opt("請徐庶入帳", { people: 1, prestige: 1 }, "p3_bowang", {
            recruit: "徐庶",
            add: ["徐庶"],
            flags: ["got_xushu"],
            fallback: instead("徐庶已喺營，改請佢點兵", { army: 400, food: 2 }, ["xushu_ready"])
          }),
          opt("請法正入帳", { food: 2, prestige: 1 }, "p3_bowang", {
            recruit: "法正",
            add: ["法正"],
            flags: ["got_fazheng"],
            fallback: instead("法正已喺營，改走佢講嘅小路", { food: 3, army: 200 }, ["fazheng_ready"])
          })
        ]
      },
      {
        id: "p3_after",
        stage: 3,
        year: 208,
        character: "劉備",
        title: "博望之後",
        dialogue: "博望坡打完一場。曹操唔會停。補兵、安撫坡下、把糧搬入城，三樣任一，都算整軍。下一場要點行，先有本錢。",
        voice: [
          {
            has: ["諸葛亮"],
            dialogue: "博望坡打完一場。孔明話曹操唔會停。補兵、安撫、搬糧，三樣揀一樣，整軍呢一格就齊。下一場要點行，先有本錢。"
          }
        ],
        grief: {
          mourning: {
            title: "營裡少咗個人",
            dialogue: "博望坡打完，席上有個位空咗。你食唔落飯。補兵、安民、搬糧都仲要做，但把聲已經低咗。"
          },
          broken: {
            title: "你想衝返去",
            dialogue: "兩個兄弟都冇喺席。你握刀握到白。有人拉你，話新野仲要人。你可以咬實牙關，或者由得怒火帶住你。"
          }
        },
        choices: [
          opt("補兵，把缺額填返", { army: 700, people: -1, food: -2 }, null, {
            flags: ["refilled_bowang"],
            holdStep: 9,
            holdDone: true,
            policy: { track: "zhengjun", done: true },
            policyLabel: "準備・整軍完成",
            afterLine: { who: "劉備", text: "缺額填返，整軍呢一格齊。" }
          }),
          opt("安撫坡下村", { people: 2, prestige: 1, food: -1 }, null, {
            policy: { track: "zhengjun", done: true },
            policyLabel: "準備・整軍完成",
            afterLine: { who: "劉備", text: "坡下安住，整軍呢一格齊。" }
          }),
          opt("把糧搬入城", { food: 5, army: 100 }, null, {
            policy: { track: "zhengjun", done: true },
            policyLabel: "準備・整軍完成",
            afterLine: { who: "劉備", text: "糧入城，整軍呢一格齊。" }
          })
        ]
      },
      {
        id: "p4_fire",
        stage: 4,
        year: 208,
        needsAdvisor: true,
        character: "劉備",
        title: "新野要燒",
        dialogue: "曹操大軍壓到新野外。有人話燒城再走，有人話先送街坊。",
        entryCheck: {
          hasFlags: ["wild_path"],
          pass: {
            character: "劉備",
            title: "火器先響",
            dialogue: "曹操壓到新野。出山嗰個人如果仲喺，就可以用佢嘅方法。你亦可以先送百姓。",
            voice: [
              {
                has: ["李鐵"],
                lacks: ["胡三"],
                character: "李鐵",
                dialogue: "曹操壓到新野。李鐵話可以炸開西門再走。"
              },
              {
                has: ["胡三"],
                lacks: ["李鐵"],
                character: "胡三",
                dialogue: "曹操壓到新野。胡三話西門可以堆酒壇放火再走。你亦可以先送百姓。"
              }
            ],
            choices: [
              /* 換計例外：火雷換酒壇，唔係叫你自己頂李鐵。 */
              opt("火雷炸開西門再走", { army: -800, food: -2, prestige: 2 }, "p4_flee", {
                flags: ["wild_blast"],
                map: { xinye: "cao", fancheng: "cao" },
                need: "李鐵",
                death: { name: "李鐵", battle: "新野火雷", next: "die_lei_xinye", chance: 0.35 },
                ifGone: gone("西門堆酒壇放火再走", { army: -600, food: -1, prestige: 1 }, "p4_flee", {
                  flags: ["wine_gate"],
                  map: { xinye: "cao", fancheng: "cao" }
                })
              }),
              opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] })
            ]
          }
        },
        planDialogue: "城下有幾個人都想出計。燒城係孔明先至有。你揀一個聽。",
        planTitle: "新野用邊個嘅計",
        planMore: opt("再聽另一個軍師", { prestige: 1 }, "p4_more"),
        planTail: opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] }),
        planExtras: [
          opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] })
        ],
        plans: [
          {
            need: "諸葛亮",
            character: "諸葛亮",
            title: "新野要燒",
            dialogue: "曹操大軍壓到新野外。諸葛亮話可以燒城再走，或者先送街坊。",
            choice: opt("燒新野，帶人過河", { army: -900, people: 1, food: -3, prestige: 2 }, "p4_flee", {
              flags: ["burned_xinye"],
              map: { xinye: "cao", fancheng: "cao" }
            })
          },
          {
            need: "龐統",
            character: "龐統",
            title: "窄巷守險",
            dialogue: "曹操壓到新野。龐統話呢座城唔好燒。巷窄，可以引佢入嚟再夾。",
            choice: opt("龐統守險，唔燒城", { army: -200, prestige: 1 }, "p4_pangtong", { flags: ["pang_xinye"] })
          },
          {
            need: "徐庶",
            character: "徐庶",
            title: "糧先走",
            dialogue: "曹操壓到新野。徐庶話米比城重要。",
            choice: opt("徐庶搬糧，城可以後算", { food: 2, army: -200, people: 1 }, "p4_xushu", { flags: ["xu_xinye"] })
          },
          {
            need: "法正",
            character: "法正",
            title: "小路出城",
            dialogue: "曹操壓到新野。法正話正門唔好硬碰。呢條計有兩條路：小路出城，唔放火；或者閉城堅守。",
            choice: opt("法正帶你行小路", { army: -200, prestige: 1 }, "p4_fazheng", { flags: ["fa_xinye"] })
          },
          {
            need: "司馬徽",
            character: "司馬徽",
            title: "收火守城",
            dialogue: "曹操壓到新野。水鏡話火會燒返街坊。收起火把，再算守唔守。",
            choice: opt("水鏡叫你收火", { people: 2, food: -1 }, "p4_sima", { flags: ["sima_xinye"] })
          }
        ],
        choices: [
          opt("燒新野，帶人過河", { army: -900, people: 1, food: -3, prestige: 2 }, "p4_flee", { flags: ["burned_xinye"], map: { xinye: "cao", fancheng: "cao" } }),
          opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] })
        ]
      },
      {
        id: "p3_more",
        stage: 3,
        year: 208,
        character: "劉備",
        title: "另一個計",
        dialogue: "頭兩個講完。仲有人想出計，你再揀。",
        planSource: "p3_bowang",
        planOffset: 2,
        planDialogue: "仲有人想出計。你揀一個，然後先開打。",
        planTitle: "另一個計",
        planMore: opt("再聽下一個", { prestige: 1 }, "p3_more2"),
        planExtras: [
          opt("守住坡口，唔先出手", { army: -300, people: 1, food: -2 }, "p3_hold", { flags: ["held_bowang"] })
        ],
        choices: [
          opt("守住坡口，唔先出手", { army: -300, people: 1, food: -2 }, "p3_hold", { flags: ["held_bowang"] }),
          opt("開仗前再拉一個人入帳", { prestige: 1 }, "p3_recruit", { flags: ["seek_more"], skipIfFlags: ["seek_more"] })
        ]
      },
      {
        id: "p3_more2",
        stage: 3,
        year: 208,
        character: "劉備",
        title: "最後一個計",
        dialogue: "最後嗰個仲未講。聽完先開打。",
        planSource: "p3_bowang",
        planOffset: 4,
        planExtras: [
          opt("守住坡口，唔先出手", { army: -300, people: 1, food: -2 }, "p3_hold", { flags: ["held_bowang"] })
        ],
        choices: [
          opt("守住坡口，唔先出手", { army: -300, people: 1, food: -2 }, "p3_hold", { flags: ["held_bowang"] }),
          opt("照張飛咁衝出去", { army: -800, prestige: 1 }, "p3_charge", { flags: ["brothers_charge"] })
        ]
      },
      {
        id: "p4_more",
        stage: 4,
        year: 208,
        character: "劉備",
        title: "另一個計",
        dialogue: "頭兩個講完。仲有人想講新野點算。",
        planSource: "p4_fire",
        planOffset: 2,
        planDialogue: "仲有人想出計。你揀一個。",
        planTitle: "另一個計",
        planMore: opt("再聽下一個", { prestige: 1 }, "p4_more2"),
        planExtras: [
          opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] })
        ],
        choices: [
          opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] })
        ]
      },
      {
        id: "p4_more2",
        stage: 4,
        year: 208,
        character: "劉備",
        title: "最後一個計",
        dialogue: "最後嗰個仲未講新野點算。",
        planSource: "p4_fire",
        planOffset: 4,
        planExtras: [
          opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] })
        ],
        choices: [
          opt("先送百姓出城", { army: -400, people: 3, food: -2, prestige: 2 }, "p4_people", { flags: ["led_people"] })
        ]
      },
      {
        id: "p4_pangtong",
        stage: 4,
        year: 208,
        character: "龐統",
        title: "窄巷守險",
        dialogue: "龐統話新野唔好燒。巷窄，引曹軍入嚟再夾，或者守到佢自己退。",
        choices: [
          opt("巷尾撤走，城唔燒", { army: -400, people: 1, food: 1 }, "p4_xiang", {
            flags: ["pang_leave"],
            map: { xinye: "cao", fancheng: "cao" }
          }),
          opt("先把街坊送入巷", { army: -200, people: 3, food: -1 }, "p4_people", { flags: ["led_people"] })
        ]
      },
      {
        id: "p4_xushu",
        stage: 4,
        year: 208,
        character: "徐庶",
        title: "糧先走",
        dialogue: "徐庶話米比城重要。你搬糧，人可以跟住走，亦可以搬完再守一陣。",
        choices: [
          opt("帶糧離開，屋唔燒", { food: 5, army: -300, people: 2 }, "p4_xiang", {
            flags: ["xu_leave"],
            map: { xinye: "cao", fancheng: "cao" }
          })
        ]
      },
      {
        id: "p4_fazheng",
        stage: 4,
        year: 208,
        character: "法正",
        title: "小路定守城",
        dialogue: "正門唔好硬碰。我有兩條計。一條係小路出城，唔放火。另一條係閉城堅守，糧同人收進城，等曹軍糧盡。兩條都係我出嘅。守得住，就要睇你喺城裡做咗幾多準備。",
        choices: [
          opt("小路出城，唔燒屋", { army: -200, prestige: 1, people: 1 }, "p4_xiang", {
            flags: ["fa_path"],
            map: { xinye: "cao", fancheng: "cao" }
          }),
          opt("聽法正：閉城堅守，等曹軍糧盡", { army: -300, food: -1, people: 1 }, "p4_stand", {
            flags: ["fa_hold", "tried_hold"],
            hold: xinyeHold,
            afterLine: { who: "法正", text: "四門一關。呢條計，我認。" }
          })
        ]
      },
      {
        id: "p4_sima",
        stage: 4,
        year: 208,
        character: "司馬徽",
        title: "收火守城",
        dialogue: "水鏡話火會燒返街坊。收起火把。你可以先送人。",
        choices: [
          opt("送街坊，自己殿後", { army: -300, people: 3, food: -1 }, "p4_people", { flags: ["led_people"] })
        ]
      },
      {
        id: "p4_flee",
        stage: 4,
        year: 208,
        special: "fork",
        character: "關羽",
        title: "白河渡口",
        setControl: { xinye: "cao" },
        whenGone: {
          "關羽": {
            character: "劉備",
            dialogue: "關羽已經戰死，白河只剩殘兵。上游有水，卻再沒有人守閘。你可以快馬走，亦可以拆渡口擋一擋。"
          }
        },
        dialogue: "關羽守住白河。上游有水，可以淹追兵；你亦可以快馬走，唔再回頭。",
        choices: [
          opt("開水淹追兵", { army: -300, prestige: 2, food: -1 }, "p4_xiang", {
            flags: ["flooded_baihe"],
            need: "關羽",
            death: { name: "關羽", battle: "白河水淹", next: "die_xinye_guan", chance: 0.3 },
            ifGone: gone("關羽已倒，呢招冇咗", {}, null, { lock: true })
          }),
          opt("快馬走，唔好戀戰", { army: 200, people: 1 }, "p4_xiang")
        ]
      },
      {
        id: "p4_stand",
        stage: 4,
        year: 208,
        special: "attack",
        character: "張飛",
        title: "城裡巷戰",
        whenGone: {
          "張飛": {
            character: "劉備",
            dialogue: "張飛已經戰死。巷口換咗殘兵擋人。城守唔住，你要突圍，定係留一隊斷後。"
          }
        },
        dialogue: "張飛喺巷口擋人。城守唔住，你要突圍，定係留一隊斷後。",
        choices: [
          opt("突圍出西門", { army: -800, prestige: 1 }, "p4_xiang", { flags: ["broke_out"], map: { xinye: "cao" } }),
          opt("留下斷後再走", { army: -1200, people: 1, prestige: 2 }, "p4_xiang", {
            map: { xinye: "cao" },
            need: "張飛",
            death: { name: "張飛", battle: "新野巷戰", next: "die_xinye_fei", chance: 0.35 },
            ifGone: gone("張飛已倒，斷後呢招冇咗", { army: -200, people: 1 }, "p4_xiang", { flags: ["lost_fei_rear"], map: { xinye: "cao" }, lock: true })
          })
        ]
      },
      {
        id: "p4_people",
        stage: 4,
        year: 208,
        special: "fork",
        character: "劉備",
        title: "帶街坊走",
        dialogue: "老百姓拖老攜幼跟住你。行慢就護到人，行快就要分兵斷後。新野城已經保唔住。",
        choices: [
          opt("慢行，邊個都唔好丟", { army: -200, people: 2, food: -3, prestige: 2 }, "p4_xiang", { map: { xinye: "cao" } }),
          opt("分兵斷後，大隊先走", { army: -700, people: 1, prestige: 1 }, "p4_xiang", {
            map: { xinye: "cao", fancheng: "cao" },
            need: "趙雲",
            death: { name: "趙雲", battle: "新野斷後", next: "die_xinye_zhao", chance: 0.25 },
            ifGone: gone("趙雲已倒，呢招冇咗", {}, null, { lock: true })
          })
        ]
      },
      {
        id: "p4_xiang",
        stage: 4,
        year: 208,
        character: "劉備",
        title: "襄陽城下",
        setHere: "xiangyang",
        setControl: { xiangyang: "cao", xinye: "cao" },
        dialogue: "襄陽城門關住。劉琮已經降曹。你可以叫門、繞城走，或者搶一隊曹軍糧再走。",
        choices: [
          opt("叫門，話你係劉使君", { people: -1, prestige: -1, army: -200 }, "p4_refused", { flags: ["knocked_xiang"] }),
          opt("唔入城，直走當陽", { army: 100, people: 1, food: -2 }, null, { flags: ["skipped_xiang"] }),
          opt("搶一隊曹軍糧再走", { army: -400, food: 6, prestige: 1 }, null, { flags: ["raided_cao_grain"] })
        ]
      },
      {
        id: "p4_refused",
        stage: 4,
        year: 208,
        character: "劉備",
        title: "城門不開",
        setHere: "xiangyang",
        dialogue: "叫到半夜，城上先應你。劉琮已經降曹，門唔開。十萬百姓坐喺城外，火把照住一張張面。帳裡冇孔明，冇人敢另出一條路。你可以帶住百姓照舊走當陽，或者再求一次。",
        voice: [
          {
            has: ["諸葛亮"],
            character: "諸葛亮",
            dialogue: "叫到半夜，城上先應你。劉琮已經降曹，門唔開。十萬百姓坐喺城外，火把照住一張張面。孔明拉你去暗處：照舊向東南走，曹操騎兵會喺當陽追上你。佢要你把百姓交俾張飛，旌旗打響，引開主力；你自己帶精騎熄燈，沿漢水支流西走。"
          }
        ],
        choices: [
          opt("帶住百姓，照舊走當陽", { people: 1, food: -1 }, null, { flags: ["refused_plan"] }),
          opt("聽孔明：聲東擊西，暗渡漢水", { people: -2, prestige: -2 }, "p11_split", {
            flags: ["west_han"],
            need: "諸葛亮",
            ifGone: gone("孔明唔喺帳，呢條計冇人講得出", { people: 1, food: -1 }, null, { flags: ["refused_plan"], lock: true })
          }),
          opt("再求一次，話你只借路", { people: -1, prestige: -1 }, null, { flags: ["begged_xiang"] })
        ]
      },
      {
        id: "p4_hold_win",
        stage: 4,
        year: 208,
        character: "劉備",
        title: "新野守住",
        setHere: "xinye",
        setControl: { xinye: "liubei" },
        dialogue: "城牆頂住。曹軍前鋒衝咗三次都未入到城。新野仲係你嘅，街坊未走，糧倉都仲喺。你可以反擊、守倉，或者上城安民。",
        choices: [
          opt("反擊曹軍前鋒", { army: -500, prestige: 2 }, "p4_counter", { flags: ["counter_cao"] }),
          opt("守住糧倉，唔俾人搶", { food: 3, army: -200, people: 1 }, "p4_held_after", { flags: ["saved_granary"], guardGranary: true }),
          opt("上城同街坊講：城未破", { people: 3, prestige: 1, food: -1 }, "p4_held_after", { flags: ["calmed_xinye"] })
        ]
      },
      {
        id: "p4_counter",
        stage: 4,
        year: 208,
        special: "attack",
        character: "張飛",
        title: "城外反擊",
        setHere: "xinye",
        whenGone: {
          "張飛": {
            character: "劉備",
            dialogue: "張飛已經戰死。你自己帶人衝出城門。曹軍前隊亂咗一截，未有後軍跟上。你可以追一小段，或者收兵回城。"
          }
        },
        dialogue: "張飛帶人衝出城門。曹軍前隊亂咗一截，未有後軍跟上。你可以追一小段，或者收兵回城。",
        choices: [
          opt("追一小段就收", { army: -300, prestige: 2, food: 1 }, "p4_held_after", { flags: ["chased_vanguard"] }),
          opt("收兵，城門即刻關", { army: 100, people: 1 }, "p4_held_after")
        ]
      },
      {
        id: "p4_held_after",
        stage: 4,
        year: 208,
        character: "劉備",
        title: "新野未失",
        setHere: "xinye",
        setControl: { xinye: "liubei" },
        dialogue: "曹操大軍未散，但新野今晚仲亮住燈。你可以補城、分糧，或者派人探曹軍下一程。下一仗你由城裡出，唔使帶住街坊逃去長坂。",
        choices: [
          opt("補城牆，等下一輪", { army: 200, people: 1, food: -2 }, null, { flags: ["repaired_xinye"] }),
          opt("開倉分糧，街坊先穩", { people: 2, food: -3, prestige: 1 }, null),
          opt("派人探曹軍下一程", { army: -100, prestige: 1 }, null, { flags: ["scouted_cao"] })
        ]
      },
      {
        id: "p5_changban",
        stage: 5,
        year: 208,
        needsAdvisor: true,
        character: "劉備",
        title: "當陽亂軍",
        setControl: { changban: "cao" },
        entryCheck: {
          hasFlags: ["held_xinye"],
          pass: {
            setHere: "xinye",
            setControl: { xinye: "liubei", changban: "contested" },
            title: "由新野出兵",
            dialogue: "你守住新野，曹軍繞路想切斷你。你由城裡出兵去截，街坊留喺城，唔使喺長坂拖老攜幼。",
            choices: [
              opt("出城截住探路人", { army: -400, prestige: 2 }, "p5_sally", { flags: ["sally_xinye"] }),
              opt("守住城門再算", { people: 2, food: -1, prestige: 1 }, "p5_sally"),
              opt("帶一隊出城，其餘守倉", { army: -200, food: 2 }, "p5_sally", { flags: ["split_xinye_guard"] })
            ]
          }
        },
        grief: {
          mourning: {
            dialogue: "當陽、長坂亂到一鑊粥。你身邊少咗一個兄弟，把聲沙啞。曹軍騎兵殺埋嚟，屋企人走散晒。趙雲話要返去搵，張飛話要去斷橋，你自己亦可以硬闖。"
          },
          broken: {
            title: "怒火蓋過軍令",
            dialogue: "兩個兄弟都唔喺你身邊。長坂嘅喊聲一入耳，你就想衝。有人拉你把刀。你可以咬實牙關照原計劃，或者由怒火帶住你衝出去。",
            choices: [
              opt("咬實牙關，照原計劃救人", { army: -400, people: 1 }, "p5_zhao"),
              opt("悲憤衝出去", { army: -900, prestige: -2 }, null, { ending: "liubei_grief" })
            ]
          }
        },
        dialogue: "當陽、長坂嗰邊亂到一鑊粥。曹軍啲騎兵殺埋嚟。屋企人走散晒，趙雲話要返去搵，張飛話要去斷橋，你自己亦可以帶住啲兵硬闖過去。",
        choices: [
          opt("叫趙雲返去救屋企人", { army: -300, people: 2, prestige: 2 }, "p5_zhao", {
            flags: ["sent_yun"],
            need: "趙雲",
            ifGone: gone("趙雲已倒，救人呢招冇咗", { army: -200, people: 1 }, "p5_cross", { flags: ["lost_yun_search"], lock: true })
          }),
          opt("叫張飛守當陽橋", { army: -200, prestige: 2 }, "p5_fei", {
            flags: ["sent_fei"],
            need: "張飛",
            ifGone: gone("張飛已倒，守橋呢招冇咗", { army: -200, people: 1 }, "p5_cross", { flags: ["lost_fei_bridge"], lock: true })
          }),
          opt("自己帶兵衝開一條路", { army: -900, people: -1, prestige: 1 }, "p5_self", { flags: ["led_charge"] })
        ]
      },
      {
        id: "p5_zhao",
        stage: 5,
        year: 208,
        special: "fork",
        character: "趙雲",
        title: "七進七出",
        whenGone: {
          "趙雲": {
            character: "劉備",
            dialogue: "趙雲已經戰死。衝返嚟嘅只係佢嘅殘隊。你可以收埋佢哋，或者大隊先走。"
          }
        },
        dialogue: "趙雲抱住人衝返嚟，甲都裂咗。你可以停低接應，或者先帶大隊去江夏，等佢自己追。",
        choices: [
          opt("停低接應趙雲", { army: -200, people: 2, prestige: 2 }, "p5_cross", {
            flags: ["saved_family"],
            need: "趙雲",
            death: { name: "趙雲", battle: "長坂坡救人", next: "die_changban_zhao", chance: 0.2 },
            ifGone: gone("趙雲已倒，接應呢招冇咗", { army: -100, people: 1 }, "p5_cross", { flags: ["lost_yun_meet"], lock: true })
          }),
          opt("大隊先走，趙雲自己追", { army: 200, people: -1, prestige: -1 }, "p5_cross")
        ]
      },
      {
        id: "p5_fei",
        stage: 5,
        year: 208,
        special: "attack",
        character: "張飛",
        title: "當陽橋",
        whenGone: {
          "張飛": {
            character: "劉備",
            dialogue: "張飛已經戰死。橋上只剩殘兵。曹軍衝到橋頭，你可以叫佢哋喝完就走，或者拆橋斷路。"
          }
        },
        dialogue: "張飛企喺橋上喝。曹軍真係停咗一停。你可以叫佢喝完就走，或者拆橋斷路。",
        choices: [
          opt("喝退就走，橋留住", { army: -100, prestige: 2, people: 1 }, "p5_cross", { flags: ["fei_shout"] }),
          opt("拆橋，追兵過唔到", { army: 100, people: -1, prestige: 1 }, "p5_cross", {
            flags: ["broke_bridge"],
            need: "張飛",
            death: { name: "張飛", battle: "當陽橋", next: "die_changban_fei", chance: 0.3 },
            ifGone: gone("張飛已倒，拆橋呢招冇咗", { army: -100, people: 1 }, "p5_cross", { flags: ["lost_fei_bridge"], lock: true })
          })
        ]
      },
      {
        id: "p5_self",
        stage: 5,
        year: 208,
        special: "attack",
        character: "劉備",
        title: "亂軍突圍",
        dialogue: "你自己帶住一隊人撞曹軍。撞得穿就生，撞唔穿就會有人永遠留低。",
        choices: [
          opt("帶兵硬闖", { army: -800, prestige: 1 }, "p5_cross", {
            flags: ["forced_cross"],
            need: "關羽",
            death: { name: "關羽", battle: "長坂坡硬闖", next: "die_changban_guan", chance: 0.25 },
            ifGone: gone("關羽已倒，硬闖呢招冇咗", { army: -200, people: 1 }, "p5_cross", { flags: ["lost_guan_rush"], lock: true })
          }),
          opt("棄車保人，輕裝走", { army: -200, people: 1, food: -3 }, "p5_cross")
        ]
      },
      {
        id: "p5_sally",
        stage: 5,
        year: 208,
        special: "attack",
        character: "趙雲",
        title: "城外截擊",
        setHere: "xinye",
        whenGone: {
          "趙雲": {
            character: "劉備",
            dialogue: "趙雲已經戰死。城外換咗另一隊截住曹軍探路。你守住新野，呢仗係你出城打，唔係你帶人逃。"
          }
        },
        dialogue: "趙雲喺城外截住曹軍探路。你守住新野，呢仗係你出城打，唔係你帶人逃。打完可以回城。",
        choices: [
          opt("打散探路就回城", { army: -200, prestige: 2 }, "p5_held_join", { flags: ["broke_scout"] }),
          opt("追遠少少，看看後軍", { army: -400, food: 1, prestige: 1 }, "p5_held_join")
        ]
      },
      {
        id: "p5_held_join",
        stage: 5,
        year: 208,
        character: "劉備",
        title: "回城點兵",
        setHere: "xinye",
        setControl: { xinye: "liubei" },
        dialogue: "人返到新野。城門還開，糧都仲有。下一站你帶住座城嘅名去江夏，唔係拖老攜幼去投靠。",
        choices: [
          opt("補兵，帶城南下見劉琦", { army: 400, food: -2 }, null, { flags: ["held_then_south"] }),
          opt("先安民，再講出兵", { people: 2, prestige: 1, food: -1 }, null),
          opt("留一半人守城", { army: 100, people: 1 }, null, { flags: ["garrison_xinye"] })
        ]
      },
      {
        id: "p5_cross",
        stage: 5,
        year: 208,
        character: "關羽",
        title: "漢津口",
        whenGone: {
          "關羽": {
            character: "劉備",
            dialogue: "關羽已經戰死。漢津口嘅船係舊部開嚟接你。水聲蓋過馬蹄。上咗船，下一站就係江夏。"
          }
        },
        dialogue: "關羽帶船喺漢津口等你。水聲蓋過馬蹄。上咗船，下一站就係江夏。",
        choices: [
          opt("同關羽會合上船", { army: 400, people: 1, prestige: 1 }, null, {
            flags: ["met_guan"],
            need: "關羽",
            ifGone: gone("關羽已倒，會合呢招冇咗", { army: 100, people: 1 }, null, { flags: ["lost_guan_meet"], lock: true })
          }),
          opt("先清點傷兵再上船", { army: 100, people: 2, food: -1 }, null),
          opt("船一到就開，唔好等", { army: 200, food: -2 }, null)
        ]
      },
      {
        id: "p6_from_xinye",
        stage: 6,
        year: 208,
        character: "劉琦",
        title: "劉琦出城",
        setHere: "jiangxia",
        setControl: { xinye: "liubei", jiangxia: "liubei" },
        dialogue: "劉琦出城接你，唔係開城收容難民。佢見到新野嘅旗，先肯同你平起平坐。兩座城可以一齊抗曹。",
        choices: [
          opt("兩城結盟，新野同江夏一齊守", { people: 1, prestige: 2, food: 2 }, "p6_south_meet", { flags: ["two_cities"] }),
          opt("江夏出船，新野出糧", { army: 400, food: -2, prestige: 1 }, "p6_south_meet", { flags: ["rice_for_ships"] }),
          opt("叫孔明留喺新野守城，你帶印去談", { food: 2, prestige: 1 }, "p6_south_meet", {
            flags: ["zhuge_rear"],
            need: "諸葛亮",
            remove: ["諸葛亮"],
            ifGone: gone("諸葛亮已倒，呢招冇咗", {}, null, { lock: true })
          })
        ]
      },
      {
        id: "p6_south_meet",
        stage: 6,
        year: 208,
        character: "魯肅",
        title: "魯肅見使者",
        introduce: ["魯肅"],
        dialogue: "魯肅唔係來收容你。佢問：一座未失嘅城，肯唔肯同江東一齊出江。新野留喺你手，柴桑先肯當你係主公。",
        choices: [
          opt("帶新野嘅名去柴桑", { prestige: 2, people: 1 }, null, { flags: ["heard_lusu", "xinye_to_chai"] }),
          opt("遲幾日，先整好新野城牆", { army: 200, food: -1, people: 1 }, null, { flags: ["delayed_south"] }),
          opt("兩城自己守，船遲啲先借", { army: 300, prestige: 1 }, null, { flags: ["cities_first"] })
        ]
      },
      {
        id: "p7_city_name",
        stage: 7,
        year: 208,
        character: "魯肅",
        title: "廳裡報城",
        dialogue: "你報出新野未失。廳裡靜咗一陣。有人想再笑，魯肅搖頭。孫權肯見你，因為你唔係空手。",
        choices: [
          opt("逐個答，先講座城", { prestige: 2, people: 1 }, "p7_city_hall", { flags: ["won_debate"] }),
          opt("只講曹操如果過江，新野同江東一齊沉", { prestige: 1, food: 1 }, "p7_city_hall")
        ]
      },
      {
        id: "p7_city_hall",
        stage: 7,
        year: 208,
        face: "sun",
        character: "孫權",
        title: "孫權看你個旗",
        dialogue: "孫權拔劍之前望咗你旗一眼。新野仲喺，佢先肯同你聯盟。赤壁嗰邊，船仍然係周瑜嘅。",
        choices: [
          opt("聯盟定咗，新野出糧、江東出船", { army: 300, prestige: 2, food: 1 }, null, { flags: ["alliance_sun"] }),
          opt("只借船，城你自己守", { army: 400, prestige: 1, food: -1 }, null, { flags: ["borrowed_troops"], hardLine: "people" }),
          opt("先返新野一趟，再出江", { people: 1, army: 100 }, null, { flags: ["returned_xinye"] })
        ]
      },
      {
        id: "p8_grain_ship",
        stage: 8,
        year: 208,
        character: "周瑜",
        title: "糧單同帥印",
        dialogue: "周瑜睇完新野運落嚟嘅米。佢話帥印唔分，但前鋒可以交俾有糧嘅人。你座城買到呢個位。",
        choices: [
          opt("讓周瑜做主帥，新野兵做前鋒", { army: 200, prestige: 2 }, "p8_two_cities", { flags: ["yu_leads"] }),
          opt("米再留一倉喺新野，船上唔好空", { food: 2, people: 1 }, "p8_two_cities", { flags: ["rice_kept"] })
        ]
      },
      {
        id: "p8_two_cities",
        stage: 8,
        year: 208,
        character: "劉備",
        title: "出江之前",
        dialogue: "天光你就上江。新野嘅旗留喺城頭，赤壁嗰邊照周瑜嘅船走。座城你守住咗，呢場火仍然係佢嘅火。",
        choices: [
          opt("寫定軍令，天光開船", { army: 100, prestige: 1, food: -1 }, null, { flags: ["orders_set"] }),
          opt("叫人看風向", { prestige: 2, food: -1 }, null, { flags: ["watched_wind"] }),
          opt("叫新野留守聽江上消息", { army: -100, people: 1, prestige: 1 }, null, { flags: ["xinye_listen"] })
        ]
      },
      {
        id: "p6_jiangxia",
        stage: 6,
        grief: {
          mourning: {
            dialogue: "江夏城門喺前面。你身邊空咗一個位，講聯盟嘅時候會頓一頓。劉琦守喺呢度。你可以投靠、先佔城門，或者就地招兵。"
          },
          broken: {
            title: "你未想入城",
            dialogue: "兩個兄弟都唔喺隊裡。江夏城門開住，你望住就火起。可以逼自己入城談，或者由怒火帶你出城再打一場。",
            choices: [
              opt("逼自己入城，同劉琦談", { people: 1, prestige: 1 }, "p6_qi", { map: { jiangxia: "liubei" } }),
              opt("悲憤出城再打", { army: -800, prestige: -2 }, null, { ending: "liubei_grief" })
            ]
          }
        },
        year: 208,
        character: "劉備",
        title: "江夏城門",
        dialogue: "江夏係劉琦嘅地盤。你可以去投靠佢、自己霸一忽先，或者喺度就地請兵。一入到去，地圖上呢度就會寫你個名。",
        entryCheck: {
          hasFlags: ["held_xinye"],
          pass: {
            setHere: "jiangxia",
            setControl: { xinye: "liubei", jiangxia: "liubei" },
            title: "帶城南下",
            dialogue: "新野城你鎖好先南下。劉琦出城接你，見到你個旗，先肯平起平坐。你係帶住一座未失嘅城嚟談。",
            voice: [
              {
                hasFlags: ["garrison_xinye"],
                dialogue: "你留咗一半人守新野，自己南下。劉琦出城接你，見到新野嘅旗，先肯平起平坐。城頭嗰一半人仲喺。"
              }
            ],
            choices: [
              opt("留印喺新野，自己去見劉琦", { army: -200, prestige: 2 }, "p6_from_xinye", { flags: ["seal_xinye"] }),
              opt("帶新野嘅糧做見面禮", { food: -2, prestige: 2, people: 1 }, "p6_from_xinye", { flags: ["grain_gift"] }),
              opt("先回信，約劉琦出城見", { people: 1, prestige: 1 }, "p6_from_xinye", { flags: ["letter_qi"] })
            ]
          }
        },
        choices: [
          opt("投靠劉琦，話明一齊抗曹", { army: 500, people: -1, food: 2, prestige: 2 }, "p6_qi", { flags: ["met_liuqi"], map: { jiangxia: "liubei" } }),
          opt("先佔城門，再同劉琦談", { army: 300, people: -1, prestige: 1 }, "p6_own", { flags: ["took_gate"], map: { jiangxia: "liubei" } }),
          opt("就地招兵補血", { army: 800, food: -2 }, "p6_levy", { map: { jiangxia: "liubei" } })
        ]
      },
      {
        id: "p6_qi",
        stage: 6,
        year: 208,
        special: "fork",
        character: "劉琦",
        title: "劉琦開城",
        dialogue: "劉琦親自開城。佢肯同你共守，亦肯借糧借船。你揀一樣先落實。",
        choices: [
          opt("結盟共守江夏", { people: 1, prestige: 2, food: 2 }, "p6_meet", { flags: ["qi_alliance"] }),
          opt("借糧借船，兵自己帶", { army: 1000, food: 5, prestige: 1 }, "p6_meet"),
          opt("叫孔明留喺江夏理糧，赤壁你自己頂", { food: 3, prestige: 1 }, "p6_meet", {
            flags: ["zhuge_rear"],
            need: "諸葛亮",
            remove: ["諸葛亮"],
            ifGone: gone("諸葛亮已倒，呢招冇咗", {}, null, { lock: true })
          })
        ]
      },
      {
        id: "p6_own",
        stage: 6,
        year: 208,
        special: "fork",
        character: "劉備",
        title: "先入為主",
        dialogue: "你人已經入城。可以出安民告示，或者先開倉。劉琦睇緊你點做。",
        choices: [
          opt("出安民告示", { people: 2, prestige: 1, food: -1 }, "p6_meet"),
          opt("開倉養兵", { army: 400, food: -3, people: -1 }, "p6_meet")
        ]
      },
      {
        id: "p6_levy",
        stage: 6,
        year: 208,
        special: "recruit",
        character: "趙雲",
        title: "江夏招兵",
        whenGone: {
          "趙雲": {
            character: "劉備",
            dialogue: "江夏有漁民、有殘兵。趙雲已經戰死，新兵要另派人帶。你亦可以徵到盡，但糧會叫痛。"
          }
        },
        dialogue: "江夏有漁民、有殘兵。趙雲已經喺你身邊，唔使再請一次，可以叫佢帶新兵。你亦可以徵到盡，但糧會叫痛。",
        choices: [
          opt("收漁民上船", { army: 500, people: 1, food: -1 }, "p6_meet"),
          opt("請趙雲再帶一隊", { army: 800, prestige: 1 }, "p6_meet", {
            recruit: "趙雲",
            fallback: instead("趙雲已喺營，改由佢練新兵", { army: 700, people: 1 }, ["yun_train"]),
            ifGone: gone("趙雲已經戰死，殘兵自己編隊", { army: 400, people: 1 }, "p6_meet", { flags: ["remnant_train"], lock: true })
          }),
          opt("傾盡徵兵，用人數頂", { army: 30000, people: -6, food: -8, prestige: 3 }, "p6_meet", { flags: ["levied_hard"] })
        ]
      },
      {
        id: "p6_meet",
        stage: 6,
        year: 208,
        character: "魯肅",
        title: "魯肅到訪",
        introduce: ["魯肅"],
        dialogue: "魯肅由柴桑過江，話孫權想知你打定唔打曹操。你可以聽佢講、先問自己軍師，或者推卻。",
        choices: [
          opt("聽魯肅講聯吳", { prestige: 2, people: 1 }, null, { flags: ["heard_lusu"] }),
          opt("先同自己軍師商量", { prestige: 3 }, null, { flags: ["asked_advisor"] }),
          opt("推卻，話江夏自己守得住", { army: 200, people: 2, prestige: -2 }, null, { flags: ["refused_lusu"] })
        ]
      },
      {
        id: "p7_chai",
        stage: 7,
        year: 208,
        character: "魯肅",
        title: "柴桑城下",
        dialogue: "你到柴桑。城是孫權嘅，地圖唔會因為你嚟就變色。群儒等緊你，孫權同周瑜都未表態。",
        entryCheck: {
          hasFlags: ["held_xinye"],
          pass: {
            title: "以城見孫權",
            dialogue: "你嘅旗上仲有新野。群儒原本想笑你係逃兵，見到城還喺你手，把口收咗一半。",
            choices: [
              opt("先報新野未失，再答群儒", { prestige: 2 }, "p7_city_name", { flags: ["named_xinye"] }),
              opt("自己見孫權，話你有城有兵", { people: 1, prestige: 2 }, "p7_city_name", { flags: ["met_quan"] }),
              opt("先去周瑜營，話前鋒由新野出", { army: 100, prestige: 1 }, "p7_city_name", { flags: ["xinye_vanguard"] })
            ]
          }
        },
        choices: [
          opt("叫軍師出面答群儒", { prestige: 1 }, "p7_debate", { flags: ["sent_debater"] }),
          opt("自己去見孫權", { people: 1, prestige: 1 }, "p7_quan", { flags: ["met_quan"] }),
          opt("先去周瑜營試探", { army: -100, prestige: 1 }, "p7_yu", { flags: ["met_yu"] })
        ]
      },
      {
        id: "p7_debate",
        stage: 7,
        year: 208,
        special: "fork",
        character: "諸葛亮",
        title: "群儒圍攻",
        whenGone: {
          "諸葛亮": {
            character: "劉備",
            dialogue: "得你一個面對群儒。群儒等你自己答。你可以逐個駁，或者只講一件事：曹操過江，江東都冇命。"
          }
        },
        dialogue: "柴桑廳裡一班謀士輪住問你。你可以逐個駁，或者只講一件事：曹操過江，江東都冇命。",
        choices: [
          opt("逐個駁回去", { prestige: 2, people: 1 }, "p7_hall", { flags: ["won_debate"] }),
          opt("只講曹操威脅", { prestige: 1, food: 1 }, "p7_hall")
        ]
      },
      {
        id: "p7_quan",
        stage: 7,
        year: 208,
        face: "sun",
        special: "fork",
        character: "孫權",
        title: "孫權帳中",
        dialogue: "孫權聽完曹操有幾多兵馬，個樣仲十五十六緊。你可以揀激將法挑佢機，或者同佢講清楚，兩家拍住上先有命。",
        choices: [
          opt("激將：你守得住江東咩", { prestige: 2 }, "p7_hall", { flags: ["provoked_quan"], hardLine: "people" }),
          opt("講交情同勝算", { people: 1, prestige: 1, food: 1 }, "p7_hall")
        ]
      },
      {
        id: "p7_yu",
        stage: 7,
        year: 208,
        character: "周瑜",
        title: "周瑜營",
        introduce: ["周瑜"],
        dialogue: "周瑜睇住你笑。佢肯打，但帥印喺佢度。你可以示好，或者試探佢會唔會同你分功。",
        choices: [
          opt("示好，話前鋒你帶", { army: 200, prestige: 1 }, "p7_hall", { flags: ["yu_friendly"] }),
          opt("試探佢肯唔肯分功", { prestige: -1, people: 1 }, "p7_hall", { flags: ["tested_yu"] })
        ]
      },
      {
        id: "p7_hall",
        stage: 7,
        year: 208,
        face: "sun",
        character: "孫權",
        title: "孫權拍板",
        dialogue: "孫權拔劍砍低案角。佢可以同你聯盟、只借兵，或者話你自己打。呢一刀落，赤壁就有冇你份。",
        choices: [
          opt("聯盟定咗，一齊抗曹", { army: 300, prestige: 2, food: 2 }, null, { flags: ["alliance_sun"] }),
          opt("只借兵，唔稱聯盟", { army: 500, prestige: -1, food: -1 }, null, { flags: ["borrowed_troops"], hardLine: "people" }),
          opt("談崩，準備單打", { army: -200, prestige: -2, people: -1 }, null, { flags: ["solo_war"], hardLine: "people" })
        ]
      },
      {
        id: "p8_prep",
        stage: 8,
        year: 208,
        character: "周瑜",
        title: "聯軍點兵",
        dialogue: "戰前仲有三日。你可以練水軍、去江邊挖曹操嘅人，或者同周瑜分清楚邊個做主帥。",
        entryCheck: {
          hasFlags: ["held_xinye"],
          pass: {
            title: "新野嘅米，江東嘅船",
            dialogue: "你唔係空手上聯盟嘅船。新野開倉運咗米落江。周瑜睇完糧單，先肯同你分令。",
            choices: [
              opt("新野再運一倉米落船", { food: -3, army: 200, prestige: 2 }, "p8_grain_ship", { flags: ["xinye_rice"] }),
              opt("上船苦練，米留一半", { army: -100, food: -1, prestige: 1 }, "p8_grain_ship", { flags: ["drill_water"] }),
              opt("叫新野留守接應後路", { people: 1, prestige: 1, army: 100 }, "p8_grain_ship", { flags: ["xinye_rear"] })
            ]
          }
        },
        choices: [
          opt("上船練水軍", { army: -200, food: -2 }, "p8_water", { flags: ["drill_water"] }),
          opt("去江邊挖角", { prestige: 1 }, "p8_poach", { flags: ["try_poach"] }),
          opt("同周瑜分功勞", { prestige: 1, people: 1 }, "p8_split", { flags: ["split_command"] })
        ]
      },
      {
        id: "p8_water",
        stage: 8,
        year: 208,
        special: "attack",
        character: "周瑜",
        title: "船上操練",
        dialogue: "江面風大。苦練會耗人，保存體力就留力畀火攻。江東亦肯再撥一大隊，但人數一多，糧就危險。",
        choices: [
          opt("苦練三日", { army: 200, food: -3, prestige: 1 }, "p8_eve"),
          opt("保存體力，只操一陣", { army: 100, people: 1, food: 1 }, "p8_eve"),
          opt("向江東再借一大隊", { army: 40000, people: -4, food: -8 }, "p8_eve", { flags: ["mega_levy"] })
        ]
      },
      {
        id: "p8_poach",
        stage: 8,
        year: 208,
        special: "recruit",
        character: "劉備",
        title: "江邊挖角",
        introduce: ["張遼", "荀攸", "徐晃"],
        dialogue: "曹操幾個骨幹喺江邊。張遼、徐晃有機會過檔，荀攸多數當你講笑話。人若已喺營，就改做第二份賞。",
        choices: [
          opt("同張遼講真心話", { army: 800, prestige: 2 }, "p8_eve", {
            recruit: "張遼",
            add: ["張遼"],
            flags: ["got_liao"],
            fallback: instead("張遼已喺營，改請佢看水寨", { army: 400, prestige: 1 }, ["liao_watch"])
          }),
          opt("搵荀攸，話曹操會棄佢", { people: 1, prestige: -2 }, "p8_eve", { flags: ["mocked_you"] }),
          opt("請徐晃飲酒，只談道理", { army: 400, prestige: 1 }, "p8_eve", {
            recruit: "徐晃",
            add: ["徐晃"],
            flags: ["got_xuhuang"],
            fallback: instead("徐晃已喺營，改由佢守船", { army: 300, food: 2 }, ["huang_guard"])
          })
        ]
      },
      {
        id: "p8_split",
        stage: 8,
        year: 208,
        special: "fork",
        character: "周瑜",
        title: "邊個做主帥",
        dialogue: "周瑜話帥印唔分。你可以讓佢，自己帶前鋒；或者爭一句，看看江東肯唔肯退半步。",
        choices: [
          opt("讓周瑜做主帥，你帶前鋒", { army: 200, prestige: 2 }, "p8_eve", { flags: ["yu_leads"] }),
          opt("爭一句，話你都要有令", { prestige: -1, people: 1, army: -100 }, "p8_eve", { flags: ["argued_yu"] })
        ]
      },
      {
        id: "p8_eve",
        stage: 8,
        year: 208,
        character: "劉備",
        title: "戰前夜",
        dialogue: "赤壁對岸燈火成排。你可以寫軍令、叫人看風，或者加派探子去烏林。",
        choices: [
          opt("寫定軍令，天光就開船", { army: 100, prestige: 1, food: -1 }, null, { flags: ["orders_set"] }),
          opt("叫人看風向", { prestige: 2, food: -1 }, null, { flags: ["watched_wind"] }),
          opt("加派探子去烏林", { army: -100, food: 2, prestige: 1 }, null, { flags: ["scouted_wulin"] })
        ]
      },
      {
        id: "p9_chain",
        stage: 9,
        year: 208,
        needsAdvisor: true,
        character: "周瑜",
        title: "連環船",
        dialogue: "探子話曹操把船用鐵索連住。周瑜笑。你可以定火攻、先打糧道，或者派人詐降。",
        entryCheck: {
          hasFlags: ["wild_path"],
          pass: {
            character: "李鐵",
            title: "鐵索唔使等風",
            dialogue: "曹操把船用鐵索連住。李鐵話土炮可以打斷鐵索，胡三話醉船直接撞過去。你亦可以照周瑜等火攻。",
            choices: [
              opt("土炮打斷鐵索", { army: -300, food: -1, prestige: 2 }, "p9_wind", {
                flags: ["wild_chain"],
                death: { name: "李鐵", battle: "赤壁打斷鐵索", next: "die_lei_chibi", chance: 0.3 }
              }),
              opt("醉船去撞連環", { army: -500, prestige: 1 }, "p9_grain", {
                flags: ["wild_ram"],
                death: { name: "胡三", battle: "赤壁醉船", next: "die_hu_chibi", chance: 0.35 }
              }),
              opt("照周瑜等火攻", { army: -200, food: -2, prestige: 1 }, "p9_wind", { flags: ["plan_fire"] })
            ]
          }
        },
        choices: [
          opt("定火攻，等船貼近", { army: -200, food: -2, prestige: 1 }, "p9_wind", { flags: ["plan_fire"] }),
          opt("先打烏林糧道", { army: -400, food: 2 }, "p9_grain", { flags: ["plan_grain"] }),
          opt("派人過江詐降", { prestige: 1, people: -1 }, "p9_fake", { flags: ["plan_fake"] })
        ]
      },
      {
        id: "p9_wind",
        stage: 9,
        year: 208,
        special: "fork",
        character: "劉備",
        title: "東風未到",
        dialogue: "西北風對住曹操有利。帳裡冇孔明，冇人敢包你等得到東南風。你可以再等，或者用油船硬撞。",
        voice: [
          {
            has: ["諸葛亮"],
            character: "諸葛亮",
            dialogue: "孔明望住江面。西北風對住曹操有利。佢話可以等東南風，亦可以唔等，用油船硬撞。"
          },
          {
            has: ["龐統"],
            lacks: ["諸葛亮"],
            character: "龐統",
            dialogue: "龐統望住江面。西北風對住曹操有利。孔明唔喺，等風冇人算。佢話用油船硬撞，或者你再等。"
          },
          {
            has: ["徐庶"],
            lacks: ["諸葛亮", "龐統"],
            character: "徐庶",
            dialogue: "徐庶話西北風對住曹操有利。就自己揀等或者用油船硬撞。"
          }
        ],
        choices: [
          opt("等東南風再放火", { food: -1, prestige: 2 }, "p9_ready", { flags: ["east_wind"] }),
          opt("唔等風，油船硬撞", { army: -500, prestige: 1 }, "p9_ready", {
            flags: ["oil_boats"],
            death: { name: "龐統", battle: "油船硬撞", next: "die_pang_oil", chance: 0.3 }
          })
        ]
      },
      {
        id: "p9_grain",
        stage: 9,
        year: 208,
        special: "attack",
        character: "趙雲",
        title: "烏林糧營",
        dialogue: "趙雲望住烏林糧營。夜燒可以亂曹操，搶糧返船就填得滿你自己嘅倉。",
        whenGone: {
          "趙雲": {
            character: "劉備",
            dialogue: "趙雲已經倒咗。烏林糧營你自己望住。夜燒可以亂曹操，搶糧返船就填得滿你自己嘅倉。"
          }
        },
        choices: [
          opt("夜燒糧營", { army: -300, prestige: 2, food: -1 }, "p9_ready", {
            flags: ["burned_wulin"],
            map: { wulin: "contested" },
            death: { name: "徐晃", battle: "烏林夜燒", next: "die_huang_grain", chance: 0.2 }
          }),
          opt("搶糧返船", { army: -200, food: 6, people: -1 }, "p9_ready", { flags: ["stole_grain"] })
        ]
      },
      {
        id: "p9_fake",
        stage: 9,
        year: 208,
        special: "fork",
        character: "劉備",
        title: "詐降過江",
        dialogue: "一隻小船要送假信去曹營。送得到，連環船就會更信你；送唔穩，個人可能回唔到。",
        choices: [
          opt("送假信，約好放火", { prestige: 2, army: -100 }, "p9_ready", { flags: ["fake_letter"] }),
          opt("幾乎被抓，連夜逃返", { army: -400, people: 1, prestige: -1 }, "p9_ready", {
            flags: ["almost_caught"],
            death: { name: "法正", battle: "詐降幾乎被抓", next: "die_fa_fake", chance: 0.4 }
          })
        ]
      },
      {
        id: "p9_ready",
        stage: 9,
        year: 208,
        character: "周瑜",
        title: "出發之前",
        setControl: { chibi: "contested" },
        dialogue: "船已經解纜。黃蓋可以帶火船，你可以全軍突襲，亦可以留一半守江夏。",
        choices: [
          opt("黃蓋火船先行", { army: -300, food: -2, prestige: 2 }, null, { flags: ["huanggai_leads"] }),
          opt("全軍一齊突襲", { army: -600, prestige: 1 }, null, { flags: ["full_assault"] }),
          opt("留一半守江夏", { army: 200, people: 2, food: -1 }, null, { flags: ["held_jiangxia"] })
        ]
      },
      {
        id: "p10_battle",
        stage: 10,
        year: 208,
        face: "cao",
        needsAdvisor: true,
        character: "劉備",
        title: "赤壁開打",
        grief: {
          mourning: {
            dialogue: "赤壁水面被船塞滿。你身邊少咗一個兄弟，把令下得慢。你可以放火、同曹操正面打水戰，或者夜襲烏林。你而家點開打，收科就按呢一仗算。"
          },
          broken: {
            title: "你想自己跳上船",
            dialogue: "兩個兄弟都唔喺船上。火光一照，你就想跳過去。周瑜叫你等令。你可以照聯軍計劃，或者由怒火帶住你衝去最前。",
            choices: [
              opt("照聯軍計劃放火", { army: -600, food: -1, prestige: 1 }, "p10_fire"),
              opt("悲憤跳去最前", { army: -1200, prestige: -2 }, null, { ending: "liubei_grief" })
            ]
          }
        },
        setControl: { chibi: "contested" },
        dialogue: "赤壁水面被船塞滿。你可以放火、同曹操正面打水戰，或者夜襲烏林。你而家點開打，收科就按呢一仗算，唔好事後改口。",
        choices: [
          opt("放火燒連環", { army: -800, food: -2, prestige: 2 }, "p10_fire", { flags: ["opened_fire"], hardLine: "food" }),
          opt("正面打水戰", { army: -1500, people: -1, prestige: 1 }, "p10_melee", { flags: ["opened_melee"], hardLine: "food" }),
          opt("夜襲烏林", { army: -700, food: 1, prestige: 1 }, "p10_raid", { flags: ["opened_raid"], hardLine: "food" })
        ]
      },
      {
        id: "p10_fire",
        stage: 10,
        year: 208,
        face: "cao",
        special: "attack",
        character: "周瑜",
        title: "火起",
        dialogue: "火船貼住曹操嘅連環。風如果順，就可以燒盡；你亦可以燒一陣就收，留力返江夏。",
        choices: [
          opt("順風燒盡曹營", { army: -400, prestige: 2, food: -1 }, "p10_end", {
            flags: ["fire_attack"],
            hardLine: "food",
            death: { name: "徐庶", battle: "赤壁順風火攻", next: "die_xu_fire", chance: 0.1 }
          }),
          opt("燒一陣就收兵", { army: 100, people: 1, food: -1 }, "p10_end", { flags: ["fire_short"] })
        ]
      },
      {
        id: "p10_melee",
        stage: 10,
        year: 208,
        face: "cao",
        special: "attack",
        character: "張飛",
        title: "船撞船",
        dialogue: "船舷撞船舷。張飛已經跳過去。你可以死戰、退返江夏，或者再衝一次，去到盡。",
        whenGone: {
          "張飛": {
            character: "劉備",
            dialogue: "船舷撞船舷。張飛已經倒咗，冇人跳過去。你可以死戰、退返江夏，或者再衝一次。"
          }
        },
        choices: [
          opt("死戰，等後隊接應", { army: -900, prestige: 1 }, "p10_end", {
            flags: ["bitter_fight"],
            death: { name: "張飛", battle: "赤壁船撞船", next: "die_chibi_fei", chance: 0.25 }
          }),
          opt("頂唔住，想退返江夏", { army: 200, people: 1, prestige: -1 }, "p10_death", { flags: ["fell_back"] }),
          opt("再衝一次，去到盡", { army: -1800, people: -1, food: -1 }, "p10_death", {
            flags: ["died_fighting"],
            death: { name: "關羽", battle: "赤壁死戰", next: "die_chibi_guan", chance: 0.4 }
          })
        ]
      },
      {
        id: "p10_raid",
        stage: 10,
        year: 208,
        face: "cao",
        special: "attack",
        character: "趙雲",
        title: "烏林夜襲",
        dialogue: "趙雲帶你摸入烏林。糧營一亂，曹軍就會自己踩自己。你亦可能摸入去先中伏。",
        whenGone: {
          "趙雲": {
            character: "劉備",
            dialogue: "趙雲已經倒咗。摸入烏林要你自己帶隊。糧營一亂，曹軍就會自己踩自己。你亦可能摸入去先中伏。"
          }
        },
        choices: [
          opt("燒糧營，趁亂收功", { army: -300, food: 3, prestige: 2 }, "p10_end", { flags: ["raid_success"], map: { wulin: "liubei" } }),
          opt("中伏，硬打出返來", { army: -1200, prestige: -1 }, "p10_end", {
            flags: ["raid_ambushed"],
            death: { name: "張遼", battle: "烏林中伏", next: "die_liao_ambush", chance: 0.3 }
          }),
          opt("衝到最前，唔再退", { army: -1600, people: -1 }, "p10_death", {
            flags: ["died_fighting"],
            death: { name: "趙雲", battle: "烏林夜襲", next: "die_chibi_zhao", chance: 0.35 }
          })
        ]
      },
      {
        id: "p10_end",
        stage: 10,
        year: 208,
        character: "劉備",
        title: "江上收科",
        dialogue: "火光同喊聲都慢落嚟。呢一仗點開打已經過去，收科就計到呢度，唔好事後改認。",
        voice: [
          { hasFlags: ["fire_attack"], dialogue: "火船已經貼住連環。曹營燒成一條火龍。呢一仗係火攻收科，唔好再改口。" },
          { hasFlags: ["fire_short"], dialogue: "火起過一陣，你就收兵。江面未燒盡，亦未見全面崩潰。呢一仗唔好改口叫做火攻大勝。" },
          { hasFlags: ["raid_success"], dialogue: "烏林糧營已亂，曹軍自己踩自己。呢一仗係夜襲收科，唔好再改口。" },
          { hasFlags: ["raid_ambushed"], dialogue: "你摸入烏林，先中伏，再打出返來。糧營亂過，但唔好叫做大勝。" },
          { hasFlags: ["bitter_fight"], dialogue: "船舷撞過船舷，火光同喊聲都慢落嚟。你冇放火燒連環，亦冇夜襲烏林。呢一仗係江上正面硬撼，收科就按呢個算。" }
        ],
        choices: [
          opt("火攻收科，睇住北軍崩潰", { army: -200, prestige: 1 }, "p14_order", {
            flags: ["claimed_fire"],
            needFlags: ["fire_attack"],
            map: { chibi: "allied", wulin: "allied" }
          }),
          opt("先收兵回江夏，唔即刻追", { people: 1, food: 1 }, null, {
            ending: "liubei_east_wind",
            needFlags: ["fire_attack"],
            unlockCard: true
          }),
          opt("收到呢度，兩邊都未追盡", { people: 1, prestige: 1 }, "p15_ash", {
            needFlags: ["fire_short"]
          }),
          opt("退守江夏，保住城", { army: 300, people: 1, prestige: -1 }, null, {
            ending: "liubei_retreat",
            flags: ["fell_back"],
            needFlags: ["fire_short"],
            here: "jiangxia",
            map: { chibi: "cao", jiangxia: "liubei" }
          }),
          opt("夜襲得手，收埋呢一仗", { people: 1, food: 1, prestige: 1 }, "p14_order", {
            flags: ["claimed_raid"],
            needFlags: ["raid_success"],
            map: { wulin: "allied", chibi: "allied" }
          }),
          opt("先收兵回江夏，唔即刻追", { people: 1, food: 1 }, null, {
            ending: "liubei_raid",
            needFlags: ["raid_success"],
            unlockCard: true
          }),
          opt("收到呢度，兩邊都未追盡", { people: 1, prestige: 1 }, "p15_ash", {
            needFlags: ["raid_ambushed"]
          }),
          opt("退守江夏，保住城", { army: 300, people: 1, prestige: -1 }, null, {
            ending: "liubei_retreat",
            flags: ["fell_back"],
            needFlags: ["raid_ambushed"],
            here: "jiangxia",
            map: { chibi: "cao", jiangxia: "liubei" }
          }),
          opt("江面未分勝負，先收到呢度", { prestige: 1 }, "p15_ash", {
            needFlags: ["bitter_fight"]
          }),
          opt("退守江夏，保住城", { army: 300, people: 1, prestige: -1 }, null, {
            ending: "liubei_retreat",
            flags: ["fell_back"],
            needFlags: ["bitter_fight"],
            here: "jiangxia",
            map: { chibi: "cao", jiangxia: "liubei" }
          }),
          opt("收到呢度，兩邊都未追盡", { people: 1, prestige: 1 }, null, {
            ending: "liubei_true",
            hideFlags: ["fire_attack", "fire_short", "raid_success", "raid_ambushed", "bitter_fight"]
          })
        ]
      },
      {
        id: "p10_death",
        stage: 10,
        year: 208,
        special: "fork",
        character: "劉備",
        title: "火海邊緣",
        dialogue: "船已經燒到你腳邊。你可以死喺呢度，或者最後一刻退返江夏。赤壁嘅勝負，就喺呢一步。",
        choices: [
          opt("死喺船頭，唔再退", { army: -600, people: -1, food: -1 }, null, { ending: "liubei_death_battle", flags: ["died_fighting"] }),
          opt("最後一刻退返江夏", { army: 200, people: 1, prestige: -1 }, null, { ending: "liubei_retreat", flags: ["fell_back"], here: "jiangxia", map: { chibi: "cao", jiangxia: "liubei" } })
        ]
      },
      {
        id: "p11_split",
        stage: 11,
        year: 208,
        requireFlags: ["west_han"],
        character: "劉備",
        title: "城外分手",
        setHere: "xiangyang",
        standIn: { insteadOf: "張飛", role: "武將" },
        dialogue: "孔明要你只留精騎三千，熄燈沿漢水西去。其餘兵同糧，同十萬百姓一齊交俾張飛，旌旗打到最響，向東南江夏行。曹操要追，就會追嗰邊。你把印交出去嗰下，手係震嘅。",
        choices: [
          opt("同張飛講明：你去引曹操", { people: -4, prestige: -2, food: -3 }, "p11_night", {
            setArmy: 3000,
            flags: ["fei_decoy", "abandoned_people"],
            need: "張飛",
            remove: ["張飛"],
            ifGone: gone("張飛已倒，你叫殘兵打響旗向東南", { people: -4, prestige: -4, food: -2 }, "p11_night", {
              setArmy: 3000,
              flags: ["banner_decoy", "abandoned_people"],
              lock: true
            })
          }),
          opt("唔講穿，只話去江夏就有糧", { people: -6, prestige: -6, food: -3 }, "p11_night", {
            setArmy: 3000,
            flags: ["fei_decoy", "abandoned_people", "lied_to_people"],
            need: "張飛",
            remove: ["張飛"],
            ifGone: gone("張飛已倒，你把「去江夏」三字插上旗", { people: -6, prestige: -6, food: -2 }, "p11_night", {
              setArmy: 3000,
              flags: ["banner_decoy", "abandoned_people", "lied_to_people"],
              lock: true
            })
          }),
          opt("對住張飛，好耐先交得出印", { people: -2, prestige: -1, food: -3 }, "p11_night", {
            setArmy: 3000,
            flags: ["fei_decoy", "abandoned_people", "faced_fei"],
            need: "張飛",
            remove: ["張飛"],
            ifGone: gone("張飛已倒，你望住東南，最後都係叫旗隊先走", { people: -2, prestige: -2, food: -2 }, "p11_night", {
              setArmy: 3000,
              flags: ["banner_decoy", "abandoned_people", "faced_fei"],
              lock: true
            })
          })
        ]
      },
      {
        id: "p11_night",
        stage: 11,
        year: 208,
        character: "趙雲",
        title: "夜渡漢水",
        setHere: "hanshui",
        whenGone: {
          "趙雲": {
            character: "劉備",
            dialogue: "趙雲已經戰死。漢水條支流得返個淺灘，你要自己落馬探水深。啲火把要熄晒。對面岸有人追緊出嚟，係班百姓入面走甩咗嘅細路。"
          }
        },
        dialogue: "漢津個淺灘，啲水浸到上膝頭哥。趙雲行先探路，啲火把熄晒。對面岸有人追出嚟，係班百姓入面走甩咗嘅細路，係咁嗌你個名。帶埋佢走就會拖慢晒，仲會惹到人跟尾。",
        choices: [
          opt("叫細路返去張飛嗰隊", { people: 1, prestige: 1 }, "p11_shan", { flags: ["sent_child_back"] }),
          opt("趙雲開路，摸黑過灘", { army: -100, prestige: 1 }, "p11_shan", {
            flags: ["ford_by_night"],
            need: "趙雲",
            death: { name: "趙雲", battle: "夜渡漢水", next: "die_han_zhao", chance: 0.1 },
            ifGone: gone("趙雲已倒，呢招冇咗", {}, null, { lock: true })
          }),
          opt("帶埋幾家人一齊走", { people: 3, army: -200, prestige: 1 }, "p11_shan", { flags: ["took_families"] })
        ]
      },
      {
        id: "p11_shan",
        stage: 11,
        year: 208,
        character: "諸葛亮",
        title: "翻過荊山",
        setHere: "jingshan",
        dialogue: "荊山條路好窄，啲馬要落嚟用繩牽住行。個林密到連支旗都掹唔開，啱晒河水。孔明話翻過呢座山就係武陵，即係五溪蠻嗰頭嘅地盤。千祈唔好一入山就拔刀。",
        choices: [
          opt("牽馬翻山，直插武陵", { army: -100, food: -1 }, null, { flags: ["crossed_jingshan"] }),
          opt("遇山崩，改走獵人小徑", { army: -250, food: -1 }, null, { flags: ["hunter_path"] }),
          opt("山裡有人問你係邊個，你答漢室宗親", { prestige: 1, food: -1 }, null, { flags: ["named_hanshi"] })
        ]
      },
      {
        id: "p12_arrive",
        stage: 12,
        year: 208,
        requireFlags: ["west_han"],
        character: "沙摩柯",
        title: "武陵寨門",
        setHere: "wuling",
        introduce: ["沙摩柯"],
        dialogue: "山高林密。寨門前沙摩柯按住刀，唔俾你入。孔明叫你收刀，先拿出鹽同打好嘅鐵器。五溪蠻缺呢兩樣，多過缺一句宗親。",
        choices: [
          opt("收刀，送鹽同鐵器", { food: -2, prestige: 2 }, "p12_flood", { flags: ["offered_salt"] }),
          opt("關羽亮刀，先震住場面", { army: -150, prestige: -1 }, "p12_flood", {
            flags: ["showed_blade"],
            need: "關羽",
            ifGone: gone("關羽已倒，呢招冇咗", {}, null, { lock: true })
          }),
          opt("叫趙雲上高處睇水勢", { army: -50, prestige: 1 }, "p12_flood", {
            flags: ["watched_water"],
            need: "趙雲",
            ifGone: gone("趙雲已倒，呢招冇咗", {}, null, { lock: true })
          })
        ]
      },
      {
        id: "p12_flood",
        stage: 12,
        year: 208,
        character: "諸葛亮",
        title: "山洪之前",
        setHere: "wuling",
        dialogue: "孔明望住天同上游，話今夜水會暴漲，低寨要搬。沙摩柯未信。你幫佢搬，定係趁亂下手，呢一下寨裡人睇得好清楚。",
        choices: [
          opt("連夜幫全寨搬上高地", { army: -200, people: 4, prestige: 3 }, "p12_oath", { flags: ["saved_wuxi"] }),
          opt("只搬最近嗰一寨", { army: -100, people: 2, prestige: 1 }, "p12_oath", { flags: ["saved_one_camp"] }),
          opt("趁洪水搶對岸倉", { food: 5, people: -3, prestige: -3 }, "p12_oath_cold", { flags: ["robbed_tribe"] })
        ]
      },
      {
        id: "p12_oath",
        stage: 12,
        year: 208,
        character: "劉備",
        title: "五溪結拜",
        setHere: "wuling",
        setControl: { wuling: "liubei" },
        dialogue: "水退之後，低寨仲在。沙摩柯收起刀，肯同你結拜。你以漢室宗親飲頭一碗。寨裡點起兩萬擅長山林奇襲嘅精兵，等你帶路。",
        choices: [
          opt("結拜，盡收兩萬蠻兵", { army: 20000, people: 3, prestige: 2 }, null, {
            flags: ["oath_wuxi", "man_army"],
            add: ["沙摩柯"],
            map: { wuling: "liubei" }
          }),
          opt("結拜，只要五千做前鋒", { army: 5000, people: 2, prestige: 1 }, null, {
            flags: ["oath_wuxi", "man_vanguard"],
            add: ["沙摩柯"],
            map: { wuling: "liubei" }
          }),
          opt("你飲頭一碗，話荊州嘅糧喺江陵", { army: 20000, people: 2, prestige: 3, food: -1 }, null, {
            flags: ["oath_wuxi", "man_army", "named_jiangling"],
            add: ["沙摩柯"],
            map: { wuling: "liubei" }
          })
        ]
      },
      {
        id: "p12_oath_cold",
        stage: 12,
        year: 208,
        character: "沙摩柯",
        title: "面色好差嘅結拜",
        setHere: "wuling",
        dialogue: "洪水過咗，倉都空咗。沙摩柯面色好差，仍然肯出兵，因為你識行山，但佢唔再當你係客人。兵數少一截，林裡嘅人記得你搶過佢哋。",
        choices: [
          opt("照收，唔解釋", { army: 12000, prestige: -2 }, null, {
            flags: ["oath_wuxi", "man_cold"],
            add: ["沙摩柯"],
            map: { wuling: "liubei" }
          }),
          opt("補一份鹽當賠禮", { army: 15000, food: -3, prestige: -1 }, null, {
            flags: ["oath_wuxi", "man_cold"],
            add: ["沙摩柯"],
            map: { wuling: "liubei" }
          }),
          opt("講明要打江陵，求佢帶路", { army: 12000, prestige: 1 }, null, {
            flags: ["oath_wuxi", "man_cold", "named_jiangling"],
            add: ["沙摩柯"],
            map: { wuling: "liubei" }
          })
        ]
      },
      {
        id: "p13_news",
        stage: 13,
        year: 208,
        requireFlags: ["west_han"],
        character: "諸葛亮",
        title: "赤壁前夕",
        setHere: "wuling",
        voice: [
          {
            hasFlags: ["lied_to_people", "fei_decoy"],
            dialogue: "探子回嚟。曹操已經佔咗江陵，大軍順流東下，同周瑜喺赤壁對峙。東南有敗卒話：曹軍騎兵喺當陽衝散你嗰隊百姓。張飛喝住橋頭，人未死，十萬人散剩幾千。佢哋去江夏嗰陣，你冇同佢講穿。你而家先知道。"
          },
          {
            hasFlags: ["fei_decoy"],
            dialogue: "探子回嚟。曹操已經佔咗江陵，大軍順流東下，同周瑜喺赤壁對峙。東南有敗卒話：曹軍騎兵喺當陽衝散你交出去嗰隊百姓。張飛喝住橋頭，人未死，但十萬人散得七零八落。你唔喺度。"
          },
          {
            dialogue: "探子回嚟。旗隊引到曹操一陣，隨即被騎兵衝散，百姓走唔切。江陵而家係曹操糧倉，大軍已經去赤壁同周瑜對峙。城裡剩低嘅人唔多。"
          }
        ],
        dialogue: "探子回嚟。曹操已經佔咗江陵，大軍順流東下，同周瑜喺赤壁對峙。你引開主力嗰隊，而家只剩敗訊。",
        choices: [
          opt("由武陵殺出，直取江陵", { army: -500, food: -1 }, "p13_fall", { flags: ["struck_jiangling"] }),
          opt("先送一句畀周瑜：我攻江陵", { army: -400, prestige: -1 }, "p13_fall", { flags: ["struck_jiangling", "warned_zhou"] }),
          opt("想折返東南睇一眼百姓", { people: -2, prestige: -2, army: -200 }, "p13_fall", { flags: ["struck_jiangling", "looked_back"] })
        ]
      },
      {
        id: "p13_fall",
        stage: 13,
        year: 208,
        special: "attack",
        character: "沙摩柯",
        title: "江陵空虛",
        setHere: "jiangling",
        whenGone: {
          "沙摩柯": {
            character: "劉備",
            dialogue: "沙摩柯已經戰死。江陵城頭燈火疏。曹軍主力喺赤壁，城裡多係傷兵同文吏。糧倉未搬得走。你自己帶人入去。"
          }
        },
        dialogue: "沙摩柯帶蠻兵由林裡殺出。江陵城頭燈火疏，曹軍主力喺赤壁，城裡多係傷兵同文吏。糧倉、印信、船都仲喺。呢座城係荊州核心，你一入去，東吳就唔會當你係嚟幫手。",
        choices: [
          opt("先奪糧倉，斷曹操嘅米", { food: 8, army: -600, prestige: 1 }, "p13_pincer", {
            flags: ["took_granary"],
            map: { jiangling: "liubei" }
          }),
          opt("沙摩柯攀城，開門", { army: -400, prestige: 2 }, "p13_pincer", {
            flags: ["scaled_wall"],
            need: "沙摩柯",
            map: { jiangling: "liubei" },
            death: { name: "沙摩柯", battle: "攀攻江陵", next: "die_shamoke", chance: 0.15 },
            ifGone: gone("沙摩柯已倒，呢招冇咗", {}, null, { lock: true })
          }),
          opt("燒倉，唔入城", { food: 2, prestige: -2, people: -1 }, "p13_pincer", {
            flags: ["burned_granary"],
            map: { jiangling: "contested" }
          })
        ]
      },
      {
        id: "p13_pincer",
        stage: 13,
        year: 208,
        character: "劉備",
        title: "前後夾擊",
        setHere: "jiangling",
        dialogue: "東邊夜空紅咗一截。周瑜嘅火船貼住曹操連環，你唔喺船上。曹操得知江陵失守、糧路斷，軍心即崩，同東吳一齊被夾住。天未光，東吳使者已經趕到，話你半路搶走佢哋用命換嘅城。孫劉聯盟，就喺呢座城門前斷。",
        choices: [
          opt("佔住江陵，同東吳翻臉", { people: -6, prestige: -8 }, "p16_dawn", {
            flags: ["broke_sun_liu", "held_jiangling"],
            here: "jiangling",
            map: { jiangling: "liubei", wuling: "liubei", chibi: "sun", wulin: "sun" }
          }),
          opt("追曹操殘兵一程再回城", { army: -1200, people: -4, prestige: -6 }, "p16_dawn", {
            flags: ["broke_sun_liu", "held_jiangling", "chased_cao_rear"],
            here: "jiangling",
            map: { jiangling: "liubei", wuling: "liubei", chibi: "sun", wulin: "sun" },
            need: "關羽",
            death: { name: "關羽", battle: "追擊曹操殘兵", next: "die_jiangling_guan", chance: 0.2 },
            ifGone: gone("關羽已倒，呢招冇咗", {}, null, { lock: true })
          }),
          opt("燒完就退回武陵，江陵唔留", { army: 200, people: -4, prestige: -10 }, null, {
            ending: "liubei_empty_hands",
            flags: ["broke_sun_liu", "left_jiangling"],
            here: "wuling",
            map: { jiangling: "cao", wuling: "liubei", chibi: "sun" }
          })
        ]
      },
      {
        id: "p14_order",
        stage: 14,
        year: 208,
        follow: "p14_order",
        character: "諸葛亮",
        title: "要唔要追",
        setHere: "huarong",
        dialogue: "",
        scripts: {
          zf: "江上火光未散。探子回報：曹操殘軍不走大路，改入華容小道。路窄、泥濘，人馬奪路。若要截，就喺呢一陣。關羽重義；若派佢去，放與不放，你要自己講清楚，唔好等到狹路先含糊。你亦可以派張飛、趙雲，或者自己去。唔追，呢一仗就計到江上。",
          zr: "烏林糧營亂過之後，北岸未穩。北軍不是被火燒盡，係缺糧、自亂，先撤。探子回報：曹操不走大路，改入華容小道。路窄、泥濘，人馬奪路，殘騎面有飢色。若要截，就喺呢一陣。關羽重義；若派佢去，放與不放，你要自己講清楚，唔好等到狹路先含糊。你亦可以派張飛、趙雲，或者自己去。唔追，呢一仗就計到江上。",
          lf: "江上火光未散。探子回報：曹操殘軍不走大路，改入華容小道。路窄、泥濘，人馬奪路。要截就喺呢一陣。你可以派關羽、張飛、趙雲，或者自己去。唔追，呢一仗就計到江上。",
          lr: "烏林糧營亂過之後，北岸未穩。北軍不是被火燒盡，係缺糧、自亂，先撤。探子回報：曹操不走大路，改入華容小道。路窄、泥濘，人馬奪路，殘騎面有飢色。要截就喺呢一陣。你可以派關羽、張飛、趙雲，或者自己去。唔追，呢一仗就計到江上。"
        },
        choices: [
          opt("派關羽去華容截住", { army: -200, prestige: 1 }, "p14_pass", { need: "關羽", hideWhenDead: true, flags: ["sent_guan_huarong"], afterLine: { who: "關羽", text: "得令。截得住，我等你出令，先唔自己專擅。" }, ifGone: gone("關羽已倒，呢招冇咗", {}, null, { lock: true }) }),
          opt("派張飛去華容截住", { army: -200, prestige: 1 }, "p14_pass", { need: "張飛", hideWhenDead: true, flags: ["sent_fei_huarong"], afterLine: { who: "張飛", text: "截住就斬。大哥若要留人，到時自己拉我。" }, ifGone: gone("張飛已倒，呢招冇咗", {}, null, { lock: true }) }),
          opt("派趙雲去華容截住", { army: -200, prestige: 1 }, "p14_pass", { need: "趙雲", hideWhenDead: true, flags: ["sent_yun_huarong"], afterLine: { who: "趙雲", text: "我去封路口。放定斬，等你一句。" }, ifGone: gone("趙雲已倒，呢招冇咗", {}, null, { lock: true }) }),
          opt("自己帶人去華容", { army: -300, prestige: 1 }, "p14_pass", { flags: ["liu_at_huarong"], afterLine: { who: "劉備", text: "呢一截路，我自己去睇。" } }),
          opt("唔追，呢一仗計到江上", { people: 1, food: 1 }, null, { ending: "liubei_east_wind", needFlags: ["claimed_fire"], afterLine: { who: "劉備", text: "殘軍交俾泥路。我哋收兵。" } }),
          opt("唔追，呢一仗計到江上", { people: 1, food: 1 }, null, { ending: "liubei_raid", needFlags: ["claimed_raid"], afterLine: { who: "劉備", text: "殘軍交俾泥路。我哋收兵。" } })
        ]
      },
      {
        id: "p14_pass",
        stage: 14,
        year: 208,
        follow: "p14_pass",
        character: "劉備",
        title: "華容小道",
        setHere: "huarong",
        setControl: { huarong: "contested" },
        dialogue: "",
        scripts: {
          "關羽": "華容係一條泥路，窄到兩騎難並。敗兵腳印新、行得亂。關羽立喺林邊，刀未出鞘，望住路口唔說話。伏可以設，放與不放，仲未到那一步。",
          "張飛": "華容係一條泥路，窄到兩騎難並。張飛已經把人散入林裡，矛靠喺樹幹上。「來一個，算一個。」佢話。伏設好，人未到。",
          "趙雲": "華容係一條泥路，窄到兩騎難並。趙雲把精騎藏入林影，自己立喺高處睇路。「殘軍若入嚟，我先封前後。點處置，等主公。」",
          "劉備": "華容係一條泥路，窄到兩騎難並。你自己踏入泥裡，敗兵遺棄嘅旗同盔仲掛在枝上。後頭若有人跟住，就喺林裡等你一句。",
          fire: "林上還聞到江上飄過嘅焦味。敗兵丟下嘅盔甲有火痕。",
          raid: "敗兵丟下的是空囊同半截乾糧。呢條泥路，是覓食同奪路的人走出來的，不是火燒連環之後的焦土。",
          follow: "關羽跟在側邊，沒有搶先。刀在，令未下。"
        },
        choices: [
          opt("封死前後，等殘軍入來", { prestige: 1 }, "p14_meet", { flags: ["sealed_pass"], afterLine: { who: "劉備", text: "前後封住。入得嚟，就出唔去。" } }),
          opt("讓過一半，只截中間", { people: 1 }, "p14_meet", { flags: ["let_half"], afterLine: { who: "劉備", text: "讓散兵先過，中間先下手。主的若在隊裡，先唔好打草驚蛇。" } }),
          opt("再派一隊堵住北口", { army: -100, food: -1 }, "p14_meet", { flags: ["blocked_north"], afterLine: { who: "劉備", text: "北口再堵一截。泥路越窄，越走唔甩。" } })
        ]
      },
      {
        id: "p14_meet",
        stage: 14,
        year: 208,
        follow: "p14_meet",
        character: "關羽",
        title: "狹路相逢",
        setHere: "huarong",
        dialogue: "",
        scripts: {
          guanf: "殘軍轉出彎位。曹操坐騎已失，衣甲濕泥，邊位有焦痕，身邊剩稀薄幾騎。佢望到關羽，下馬，聲沙，只求留一條生路。關羽手按住刀，沒有即刻出。佢側過身，等你出令——放，定唔放。",
          guanr: "殘軍轉出彎位。曹操坐騎已失，衣甲濕泥，人馬面有飢色，不像從火海爬出來，像從缺糧的亂營裡逃出來，身邊剩稀薄幾騎。佢望到關羽，下馬，聲沙，只求留一條生路。關羽手按住刀，沒有即刻出。佢側過身，等你出令——放，定唔放。",
          feif: "殘軍轉出彎位。曹操衣甲濕泥，邊位有焦痕，人已經散。張飛喝一聲就要上前：「今日唔斬，留來做乜！」矛已經斜指住咽喉。要放，你要而家攔佢；要斬，就唔好再含糊。",
          feir: "殘軍轉出彎位。曹操衣甲濕泥，人馬面有飢色，人已經散。張飛喝一聲就要上前：「今日唔斬，留來做乜！」矛已經斜指住咽喉。要放，你要而家攔佢；要斬，就唔好再含糊。",
          yunf: "殘軍轉出彎位。曹操衣甲濕泥，邊位有焦痕，身邊剩稀薄幾騎。趙雲攔住去路，槍沒有再進。「截住咗。放、擒、定斬，請主公出令。」",
          yunr: "殘軍轉出彎位。曹操衣甲濕泥，人馬面有飢色，身邊剩稀薄幾騎。趙雲攔住去路，槍沒有再進。「截住咗。放、擒、定斬，請主公出令。」",
          liuf: "殘軍轉出彎位。曹操下馬，泥没到膝，衣甲邊位有焦痕。佢認你，聲沙，求你留一條生路。林裡冇兄弟代你出刀。放，定唔放，呢一下係你自己嘅。",
          liur: "殘軍轉出彎位。曹操下馬，泥没到膝，人馬面有飢色，不像從火裡逃出。佢認你，聲沙，求你留一條生路。林裡冇兄弟代你出刀。放，定唔放，呢一下係你自己嘅。",
          met: "關羽低聲：「漢津口你等過我。今日呢一刀，我聽大哥。」",
          held: "關羽話：「新野仲在。我哋唔係逃難先嚟截呢一場。令，仍由你下。」",
          brothers: "關羽又話：「草廬門不開嗰陣，我哋兄弟自己頂到今日。義字若丟，呢支軍仲憑乜行。」刀，仍然未出鞘。",
          forced: "張飛喺林後哼聲：「長坂已經要二哥開路。今日又係佢。」",
          old: "曹操提起往年在許昌，話未曾薄待關羽。關羽聽完，只係把刀按得更實，仲係望住你。",
          scale: "長坂你肯停低救人。今日呢個敗軍，係同一把尺，定另一把，你自己度。",
          liao: "張遼立在你這邊，望住舊主，沒有出聲。",
          let: "關羽向你一禮：「你把呢一刀交俾我，我就按義嚟行。」佢側過身，放曹操入泥路。人影沒咗，關羽先再望你一眼，沒有解釋第二句。",
          cut: "關羽閉一閉眼：「義在，仇亦在。你把令交俾我，我就唔再留。」刀出鞘，小路封死。"
        },
        choices: [
          opt("下令放行", { prestige: 1, people: 1 }, null, { meet: "guan", ending: "liubei_huarong_release", flags: ["cao_released"], afterLine: { who: "關羽", text: "關羽收刀，側過身讓路。曹操不敢多言，帶住殘騎沒入北面泥路。" } }),
          opt("下令截殺", { prestige: 1 }, "p14_fight", { meet: "guan", afterLine: { who: "關羽", text: "……得令。" } }),
          opt("下令生擒，唔准即斬", { people: 1 }, "p14_fight", { meet: "guan", flags: ["try_capture"], afterLine: { who: "關羽", text: "生擒比斬更難。我盡力。" } }),
          opt("交俾關羽自己決", {}, null, { meet: "guan", guanDecide: true, flags: ["left_to_guan"] }),
          opt("攔張飛，放曹操走", { people: 1, prestige: -1 }, null, { meet: "fei", ending: "liubei_huarong_release", flags: ["cao_released"], afterLine: { who: "張飛", text: "大哥要放，我就收。呢筆，我記。" } }),
          opt("唔攔，讓張飛截殺", { prestige: 1 }, "p14_fight", { meet: "fei" }),
          opt("下令生擒，唔准即斬", { people: 1 }, "p14_fight", { meet: "fei", flags: ["try_capture"], afterLine: { who: "張飛", text: "生擒就生擒。走得甩，你唔好怪我手快。" } }),
          opt("下令放行", { prestige: 1, people: 1 }, null, { meet: "yun", ending: "liubei_huarong_release", flags: ["cao_released"], afterLine: { who: "趙雲", text: "得令。" } }),
          opt("下令截殺", { prestige: 1 }, "p14_fight", { meet: "yun" }),
          opt("下令生擒，唔准即斬", { people: 1 }, "p14_fight", { meet: "yun", flags: ["try_capture"] }),
          opt("下令放行", { prestige: 1, people: 1 }, null, { meet: "liu", ending: "liubei_huarong_release", flags: ["cao_released"], afterLine: { who: "劉備", text: "你側過身。曹操不敢謝，帶人沒入泥路。林裡一時靜得只剩雨滴。" } }),
          opt("下令截殺", { prestige: 1 }, "p14_fight", { meet: "liu" }),
          opt("下令生擒，唔准即斬", { people: 1 }, "p14_fight", { meet: "liu", flags: ["try_capture"] })
        ]
      },
      {
        id: "p14_fight",
        stage: 14,
        year: 208,
        follow: "p14_fight",
        character: "關羽",
        title: "狹路動手",
        setHere: "huarong",
        dialogue: "",
        scripts: {
          slay: "泥路太窄，一交手就分先後。殘騎拼死護住中間那個人。刀槍撞在樹幹同盾上，濺起嘅都係泥。",
          capture: "你要生擒，就唔能先斬亂軍。殘騎死護中間那個人，想拉住佢，就要再逼近一步。",
          fire: "間中仲有未散嘅焦味。",
          raid: "殘騎拼死，是缺糧奪路的人在求活，不是從火海裡爬出來的那種。"
        },
        choices: [
          opt("當面斬死曹操", { army: -400, prestige: 2, people: -1 }, null, { ending: "liubei_huarong_slay", flags: ["cao_slain"], deathRoll: "slay", afterLine: { who: "劉備", text: "中間那個人倒喺泥裡。殘騎一散，華容再無北歸嘅主。" } }),
          opt("搶近，要生擒", { army: -600, prestige: 2 }, null, { ending: "liubei_huarong_capture", flags: ["cao_caught"], deathRoll: "capture", afterLine: { who: "劉備", text: "人按喺泥上，繩縛住。曹操不再說話。華容呢一截路，到此封死。" } }),
          opt("亂軍裡盯唔穩，只能再衝一截", { army: -500, prestige: -1 }, null, { ending: "liubei_huarong_fled", flags: ["cao_fled_fight"], afterLine: { who: "劉備", text: "再抬頭，人已經沒入北面林裡。要殺嘅人，走甩咗。" } })
        ]
      },
      {
        id: "p15_ash",
        stage: 15,
        year: 208,
        follow: "p15_ash",
        character: "諸葛亮",
        title: "火息還營",
        setHere: "jiangxia",
        dialogue: "",
        scripts: {
          fire: "火船燒過一陣，你先收兵。北岸未盡燬，對岸營裡燈火仲在。回到江夏，城門還開，可係江上未完。孔明喺城樓望住水：「曹軍未潰，東吳亦未當呢一仗已經贏。要探、要守、要問周瑜點打算，都要而家定。唔好把未完嘅仗，當完場收。」",
          raid: "烏林你中過伏，又打出返來。糧營亂過，北軍卻未潰。回到江夏，城門還開，呢一仗唔好叫做贏。孔明喺城樓望住水：「對岸仲有營。缺糧唔等於已經散。要探、要守、要問周瑜點打算，都要而家定。」",
          melee: "船頭對過船頭，兩邊都未追盡。江面火光散咗，水還是那片水。回到江夏，城門開住等你。孔明喺城樓望住水：「死戰過，唔等於分出勝負。北岸船陣未散，東吳亦要算自己嘅帳。要探、要守、要問周瑜點打算，都要而家定。」",
          firesolo: "火船燒過一陣，你先收兵。北岸未盡燬，對岸營裡燈火仲在。回到江夏，城門還開，江上未完。要探北岸、清點自己人，定先問周瑜點打算，都要而家定。",
          raidsolo: "烏林你中過伏，又打出返來。糧營亂過，北軍卻未潰。回到江夏，城門還開，江上未完。要探北岸、清點自己人，定先問周瑜點打算，都要而家定。",
          meleesolo: "船頭對過船頭，兩邊都未追盡。江面火光散咗，水還是那片水。回到江夏，城門開住等你。城門還開，江上未完。要探北岸、清點自己人，定先問周瑜點打算，都要而家定。",
          held: "探子另報：新野仲在，城門未易主。北軍未退，兩座城都要顧。",
          jx: "江夏本來留過守兵，門還開得穩。"
        },
        choices: [
          opt("先清點傷兵同餘糧", { food: -1, people: 1 }, "p15_sun", { flags: ["camp_counted"], afterLine: { who: "劉備", text: "先數自己人。江上未完，糧同傷兵都要對過。" } }),
          opt("派人再探北岸", { prestige: 1 }, "p15_sun", { flags: ["probed_north"], afterLine: { who: "劉備", text: "對岸營未撤，船仍泊住。唔係殘軍逃路，係仲收得攏嘅兵。" } }),
          opt("先問周瑜點打算", { prestige: 1 }, "p15_sun", { flags: ["asked_yu_next"], afterLine: { who: "劉備", text: "聯軍仲在紙上。佢點打算，我要聽清楚。" } })
        ]
      },
      {
        id: "p15_sun",
        stage: 15,
        year: 208,
        follow: "p15_sun",
        character: "諸葛亮",
        title: "聯軍未散",
        setHere: "jiangxia",
        dialogue: "",
        scripts: {
          main: "柴桑來使到江夏。來書不是賀勝，係問你還打唔打。周瑜話：江上未完，北軍未潰，誰把呢一仗當做已經贏，誰就要自己負責下一場。帳裡有人要再出江，有人要先收兵。聯盟仲寫在先前那張紙上，可係兩邊已經各有算盤。",
          solo: "柴桑來使到江夏。來書不是賀勝，係問你還打唔打。使節等你一句：再出江、先守，定你先顧自己。",
          asked: "你先問過周瑜。回書來得快，語氣冷。柴桑來使到江夏。來書不是賀勝，係問你還打唔打。周瑜話：江上未完，北軍未潰，誰把呢一仗當做已經贏，誰就要自己負責下一場。帳裡有人要再出江，有人要先收兵。聯盟仲寫在先前那張紙上，可係兩邊已經各有算盤。",
          askedSolo: "你先問過周瑜。回書來得快，語氣冷。柴桑來使到江夏。來書不是賀勝，係問你還打唔打。使節等你一句：再出江、先守，定你先顧自己。",
          probed: "你已經派人探過：對岸營未散。使節亦知你不是兩眼一抹黑。",
          leads: "江上本係周瑜領。佢而家仍以主帥口吻來問，唔係同你平分一場未完嘅仗。",
          argued: "先前你同佢爭過令。呢一封書，比旁人所見更短、更硬。",
          soloWar: "江東本來就不是把全部兵借死俾你。今日呢封書，更見各算各。",
          broke: "來使補一句：開船前「荊州打完點分」，你沒有守。"
        },
        choices: [
          opt("答應再出江，等東吳一齊", { prestige: 1 }, "p15_city", { flags: ["pledged_second"], afterLine: { who: "劉備", text: "未分勝負，我就再打。等東吳船到，一齊出。" } }),
          opt("先守，唔好再折兵", { people: 1, food: 1 }, "p15_city", { flags: ["hold_first"], afterLine: { who: "劉備", text: "北軍未潰，我就先守江夏。再折一場，城門都未必開得住。" } }),
          opt("同東吳講清楚：我先顧自己座城", { prestige: -1 }, "p15_city", { flags: ["self_first"], afterLine: { who: "劉備", text: "盟還在，可係江夏同我自己嘅人，要先顧。下一場，各人先問自己夠唔夠打。" } })
        ]
      },
      {
        id: "p15_city",
        stage: 15,
        year: 208,
        follow: "p15_city",
        character: "劉備",
        title: "江夏的帳",
        setHere: "jiangxia",
        dialogue: "",
        scripts: {
          plain: "劉琦在江夏等你。糧要數，傷兵要安。城裡人問：仗打完未？你答唔出「完了」。北岸仲有營，東吳嘅書亦剛問過你。眼前呢座城，先要有一個說法。",
          held: "劉琦在江夏等你。糧要數，傷兵要安。城裡人問：仗打完未？你答唔出「完了」。新野來人另報：北軍未退盡，城要人守。江夏同新野，兩座城都在，人卻不夠同時鋪滿兩邊。",
          counted: "傷兵同餘糧你已經先數過一輪，帳是清楚的，只係唔樂觀。",
          pledged: "你已經答應東吳再出江。城裡再分兵，就要想清楚。",
          hold: "你已經向東吳表明，未必再立刻出江。城裡嘅人，聽咗，稍為定啲。"
        },
        choices: [
          opt("堅守江夏，糧先留城裡", { food: -2, people: 1 }, "p15_fork", { flags: ["defended_jx"], afterLine: { who: "劉備", text: "糧留城裡，人守門。江上未完，先唔好空城去賭。" } }),
          opt("分兵回新野，兩邊都要有人", { army: -300, food: -1 }, "p15_fork", { flags: ["split_xinye"], needFlags: ["held_xinye"], afterLine: { who: "劉備", text: "新野仲係我嘅。江夏要守，屋企亦不能空。" } }),
          opt("把剩餘兵力再集中，準備出江", { food: -1, prestige: 1 }, "p15_fork", { flags: ["massed_again"], afterLine: { who: "劉備", text: "城留必要嘅人。能出江嘅，先集中。" } })
        ]
      },
      {
        id: "p15_fork",
        stage: 15,
        year: 208,
        follow: "p15_fork",
        character: "諸葛亮",
        title: "再打定先守",
        setHere: "jiangxia",
        dialogue: "",
        scripts: {
          main: "探子、來書、城裡的帳，都擺在面前。曹軍仍有力量，聯軍未必再同心。你可以再出江，打過第二場——但唔好幻想對面已經係逃命嘅殘軍。你亦可以收兵守城，或者同東吳各守各岸，呢一段先到此。南面那些城，今次唔好伸手。",
          solo: "探子、來書、城裡的帳，都擺在面前。曹軍仍有力量，聯軍未必再同心。再出江、守城、定各守各岸，要而家定。再遠嘅地方，今次唔好伸手。",
          pledged: "你向東吳答應過再打。若而家收兵，盟旗未必撕，信卻會薄。",
          hold: "你已經同對方講過先守。再改口出江，仍來得切，只係城裡要再動員一輪。",
          self: "你先顧自己呢一句，東吳已經聽見。再出江，佢哋未必再把你當前軍；各守各岸，倒是順勢。",
          split: "一部分人已經回新野。江上若再打，人手會更薄。",
          massed: "能打嘅人已經集中。若要再出江，就係呢一隊。"
        },
        choices: [
          opt("再出江，打過第二場", { army: -200, prestige: 1 }, "p15_wave", { afterLine: { who: "劉備", text: "北軍未潰，我就再出一次。呢一場不是截敗兵，係再同佢對過。" } }),
          opt("收兵守城，呢一段先到此", { people: 1, food: 1 }, null, { ending: "liubei_true_hold", afterLine: { who: "劉備", text: "江夏先守住。勝負未分，我唔把人再送去江上。" } }),
          opt("同東吳各守各岸，不再強求一齊打", { prestige: -1, people: 1 }, null, { ending: "liubei_true_rift", afterLine: { who: "劉備", text: "盟旗未撕，往後各行各路。我守我嘅城，東吳收佢嘅兵。" } })
        ]
      },
      {
        id: "p15_wave",
        stage: 15,
        year: 208,
        follow: "p15_wave",
        character: "諸葛亮",
        title: "再出一場",
        setHere: "jiangxia",
        dialogue: "",
        scripts: {
          main: "你再出江。北岸曹營未散，船陣仍在。呢一場唔係截殘軍，係再同一個未敗嘅對手對過。周瑜的船在側，未必聽你調度。風不像那一晚再幫任何人。兩邊一交手，就知呢一仗仍未完。",
          fire: "先前燒過一陣，對岸有焦痕，可係營盤重整過，不是一面倒嘅火海。",
          raid: "烏林那一晚嘅亂，對面已經補過。再摸過去，唔會再有同樣嘅空檔。",
          melee: "又係船對船。雙方都識得對方嘅打法，冇人再當呢係第一場。",
          split: "分咗去新野嘅人，呢一場幫唔到你。",
          self: "東吳的船壓後，或者根本只守自己那一截水。你先顧自己呢一句，而家見效。"
        },
        choices: [
          opt("打一陣就收，保住江夏", { army: -300, people: 1 }, null, { ending: "liubei_true_press", afterLine: { who: "劉備", text: "傷已經夠。收兵回岸。勝負仍未分，城門還要在。" } }),
          opt("迫近北岸，再撞一回", { army: -500, prestige: 1 }, null, { ending: "liubei_true_press_gain", afterLine: { who: "劉備", text: "再迫一程。逼唔潰佢，至少要讓對岸知，我哋不是收工嗰種人。" } }),
          opt("等東吳先上，自己壓後", { prestige: -1, people: 1 }, null, { jlKind: "wave-wait", afterLine: { who: "劉備", text: "讓東吳先交手。我守住回航嘅路。" } })
        ]
      },
      {
        id: "p16_dawn",
        stage: 16,
        year: 208,
        follow: "p16_dawn",
        character: "劉備",
        title: "斷盟之後",
        setHere: "jiangling",
        dialogue: "",
        scripts: {
          a: "江陵城頭掛住你嘅旗。張飛在你身邊。沙摩柯若仍在，佢嘅人亦入咗城；武陵同江陵都在你手上。曹操後路斷過，北軍已經唔係眼前最大嘅事。可係東吳同你翻咗臉——周瑜喺江上收成，卻話呢座城本應係東吳用命換嘅。天亮之後，城是你的，盟已經沒有。",
          a2: "江陵城頭掛住你嘅旗。張飛在你身邊。沙摩柯攀城之後再沒有落返嚟。蠻兵仲喺城裡，首領不在。武陵同江陵仍在你手上。曹操後路斷過，北軍已經唔係眼前最大嘅事。可係東吳同你翻咗臉——周瑜喺江上收成，卻話呢座城本應係東吳用命換嘅。天亮之後，城是你的，盟已經沒有。",
          aDeadFei: "江陵城頭掛住你嘅旗。帳裡再沒有張飛。沙摩柯若仍在，佢嘅人亦入咗城；武陵同江陵都在你手上。曹操後路斷過，北軍已經唔係眼前最大嘅事。可係東吳同你翻咗臉——周瑜喺江上收成，卻話呢座城本應係東吳用命換嘅。天亮之後，城是你的，盟已經沒有。",
          aDeadBoth: "江陵城頭掛住你嘅旗。帳裡再沒有張飛。沙摩柯攀城之後再沒有落返嚟。蠻兵仲喺城裡，首領不在。武陵同江陵仍在你手上。曹操後路斷過，北軍已經唔係眼前最大嘅事。可係東吳同你翻咗臉——周瑜喺江上收成，卻話呢座城本應係東吳用命換嘅。天亮之後，城是你的，盟已經沒有。",
          b: "江陵同武陵你守住。曹操後路斷過，東吳同你翻咗臉，周瑜喺江上收成。帳裡空出一截位置——張飛人在城裡，卻不入帳，亦不再叫你大哥。十萬人做過餌那一筆，冇因為你佔住城就勾銷。天亮之後，要先面對細佬，定先面對東吳，都躲不開。",
          b2: "江陵同武陵你守住。曹操後路斷過，東吳同你翻咗臉，周瑜喺江上收成。細佬沒有活著回來。城是你的，帳裡卻再沒有人叫你大哥。天亮之後，要先面對東吳，都躲不開。",
          c: "江陵你守住。沙摩柯帶人返咗山，武陵不再歸你。五溪記住你趁山洪搶過倉。曹操後路斷過，東吳同你翻咗臉，周瑜喺江上收成。張飛還在你身邊，可係山界那一側，已經不是自己人。天亮之後，東吳要城，五溪記仇，兩頭都要顧。",
          d: "江陵你守住，可係帳裡再沒有結拜，亦沒有五溪的首領。沙摩柯返咗山，武陵不歸你；張飛不在你身邊。曹操後路斷過，東吳同你翻咗臉，周瑜喺江上收成。呢座搶來、守住嘅城，而家要你一個人頂。天亮之後，門同糧，都只係你的事。",
          warned: "你事前送過一句畀周瑜，話要攻江陵。佢而家當你係明刀搶城，來意更硬。",
          people: "東南那邊，當年被引開嘅人，有殘部捱到城下。糧若開，就係一筆；若不開，城門先聽見。",
          chase: "你追過曹操後路。帳裡仲有繳來的旗，同幾個唔肯說話嘅俘虜。北面一時未再壓大軍。",
          granary: "曹操嘅倉而家係你的。東吳亦盯住呢批米。",
          burned: "倉你燒過。城守得住，糧卻薄。",
          scaled: "城是攀門拿下的。牆還在，只係守嘅人，要重新排過。"
        },
        choices: [
          opt("先巡城，點清門同倉", { prestige: 1 }, "p16_house", { flags: ["toured_jl"], afterLine: { who: "劉備", text: "先數門、數糧、數仲肯守嘅人。東吳要城，我至少要知自己守嘅是什麼。" } }),
          opt("先寫回書畀東吳", { prestige: 1 }, "p16_house", { flags: ["wrote_wu"], afterLine: { who: "劉備", text: "盟已經沒有。書還是要回——城不會交，話卻要講在前。" } }),
          opt("先處理帳裡自己人", { people: 1 }, "p16_house", { flags: ["saw_own"], afterLine: { who: "劉備", text: "東吳未到之前，帳裡先不能自己裂開。" } })
        ]
      },
      {
        id: "p16_house",
        stage: 16,
        year: 208,
        follow: "p16_house",
        character: "劉備",
        title: "誰還入帳",
        setHere: "jiangling",
        dialogue: "",
        scripts: {
          a: "張飛入帳，矛靠在案邊。「東吳要城，就讓佢嚟。門交俾我。」沙摩柯若在，會問另一句：武陵的人喺呢座城，算客，定算自己人。漢兵同五溪的人要分門、分糧。呢一晚排得好，城就齊；排得不好，東吳未到，自己先爭。",
          a2: "張飛入帳，矛靠在案邊。「東吳要城，就讓佢嚟。門交俾我。」蠻兵還在城裡，首領不在。分門分糧，更要你親口定。",
          aDeadFei: "帳裡再沒有張飛入來。沙摩柯若在，會問：武陵的人喺呢座城，算客，定算自己人。漢兵同五溪的人要分門、分糧。要害那一門，要另外派人守。呢一晚排得好，城就齊；排得不好，東吳未到，自己先爭。",
          aDeadBoth: "帳裡再沒有張飛入來。蠻兵還在城裡，首領不在。分門分糧，更要你親口定。要害那一門，要另外派人守。",
          aSaw: "你先把帳裡的人召齊。",
          vanguard: "先前五溪為你做過前鋒。今日若把佢哋只當外兵，帳裡會有人記得。",
          named: "你對山裡講過要取江陵。城拿下了，呢句要有對應。",
          b: "你派人請張飛入帳。回話只有一句：唔入。有人見佢在南門坐住，矛在，人不喝兵，亦不喝你的號。城裡的將問你：門還交唔交俾佢？你可以自己去南門，可以把一門交出去讓佢獨立守，亦可以當佢暫時不在這支軍裡。十萬人那一筆，佢未勾銷，你亦勾銷唔到。",
          faced: "當日你對住佢，好耐先交得出印。而家你若再去，至少不是第一次不敢看佢。",
          bSaw: "你本想先處理帳裡自己人。帳裡卻缺咗最應該在嘅那一個。",
          c: "武陵方向夜間有人走動，不一定已經是劫營，可係城裡睡不穩。沙摩柯沒有派人來解釋。張飛按住矛：「山裡若再近，我就出去。」你可以送鹽同鐵上山，試試把刀暫時按下；可以出兵入山，把記仇變成明仗；亦可以先擱下山上，全力準備東吳。武陵不會因為你揀任何一項，就自動歸返。",
          toured: "你巡過倉。城裡的糧，夠守一陣，不夠同時養一場入山的仗同一場守城。",
          d: "帳裡只有你同還肯留下來的將。山上不來人，南門亦沒有細佬坐住。有人勸你送一批鹽鐵上山，換幾夜安寧；有人勸你關緊門，什麼都唔回；有人要你把僅餘的兵全部擺上城頭，等東吳。你沒有結拜可以交門，亦沒有五溪可以借路。"
        },
        choices: [
          opt("糧同門，漢兵五溪一齊守", { people: 1, prestige: 1 }, "p16_wu", { meet: "a", flags: ["shared_gates"], afterLine: { who: "劉備", text: "呢座城係一齊拿下的，就一齊守。糧按人分，門按隊輪。" } }),
          opt("要害交張飛，五溪守外圍", { prestige: 1 }, "p16_wu", {
            meet: "a",
            flags: ["fei_core"],
            need: "張飛",
            afterLine: { who: "張飛", text: "內門我守。大哥要五溪在外，我就認這一句。" },
            ifGone: gone("張飛已倒，呢招冇咗", {}, null, { lock: true })
          }),
          opt("先安五溪，免城裡再生事", { food: -2, people: 1 }, "p16_wu", { meet: "a", flags: ["man_settled"], afterLine: { who: "劉備", text: "糧先送到五溪那一營。城要守，自己人更不能先亂。" } }),
          opt("自己去南門找張飛", { people: 1, prestige: 1 }, "p16_wu", { meet: "b", flags: ["went_to_fei"], afterLine: { who: "張飛", text: "城裡有百姓。東吳若來，我斬東吳。你的帳，我仍不入。" } }),
          opt("把南門交俾佢獨立守，唔強求入帳", { prestige: 1 }, "p16_wu", { meet: "b", flags: ["gave_fei_gate"], afterLine: { who: "張飛", text: "我守呢一門。不是為你這聲大哥。" } }),
          opt("由得佢，先顧城裡其餘的人", { people: -1 }, "p16_wu", { meet: "b", flags: ["ignored_fei"], afterLine: { who: "劉備", text: "門我另外派人守。細佬若不肯回來，我先不追到城根。" } }),
          opt("送鹽鐵上山，先不入武陵", { food: -2, prestige: 1 }, "p16_wu", { meet: "c", flags: ["gift_wuxi"], afterLine: { who: "劉備", text: "倉我搶過，呢一筆我認。鹽同鐵先送返一截。人，我唔逼佢即刻回來。" } }),
          opt("出兵入山，先鎮夜襲", { army: -400, prestige: -1 }, "p16_wu", { meet: "c", flags: ["strike_wuxi"], afterLine: { who: "劉備", text: "山路就再添一筆血。五溪不會因此認你。" } }),
          opt("山界先擱下，全力備東吳", { people: 1 }, "p16_wu", { meet: "c", flags: ["leave_wuxi"], afterLine: { who: "劉備", text: "武陵暫時不是我的。東吳先到，我就先守江陵。" } }),
          opt("仍送鹽鐵上山，求山路暫時安靜", { food: -3, prestige: 1 }, "p16_wu", { meet: "d", flags: ["gift_wuxi"], afterLine: { who: "劉備", text: "人已經返山。禮物送到界上，算我未把路完全封死。" } }),
          opt("關緊門，山上同城外都先唔應", { people: -1 }, "p16_wu", { meet: "d", flags: ["leave_wuxi"], afterLine: { who: "劉備", text: "兩頭我都不先伸手。江陵呢座城，先閉好。" } }),
          opt("把僅餘的兵全部擺上城頭", { prestige: 1 }, "p16_wu", { meet: "d", flags: ["leave_wuxi"], afterLine: { who: "劉備", text: "能守門嘅，全部上城。山上同東吳，誰先到，誰先見呢排槍。" } })
        ]
      },
      {
        id: "p16_wu",
        stage: 16,
        year: 208,
        follow: "p16_wu",
        character: "劉備",
        title: "東吳索城",
        setHere: "jiangling",
        dialogue: "",
        scripts: {
          main: "東吳兵臨江陵外圍，尚未攻門，先來索城。來使帶周瑜的話：江上是東吳先頂住北軍，呢座城本應係戰利；你們半路取走，今日就要還。魯肅若在場，會另勸一句：盟已經破，可係兩家若在城下打穿，便宜只會留給還沒走遠的北人。城不會因為呢句勸而自己打開。交，定不交，仍要你答。",
          wrote: "你先寫過回書，話城不交。東吳兵還是到了，只係來使先把你那封書擲在案上。來使帶周瑜的話：江上是東吳先頂住北軍，呢座城本應係戰利；你們半路取走，今日就要還。魯肅若在場，會另勸一句：盟已經破，可係兩家若在城下打穿，便宜只會留給還沒走遠的北人。城不會因為呢句勸而自己打開。交，定不交，仍要你答。",
          shared: "城裡漢兵同五溪的人還沒有先亂。門排得齊，外軍看在眼裡。",
          core: "要害那一門，張飛在。東吳若先打那裡，會先碰到佢。",
          went: "張飛仍不入帳，可係東吳來了，佢沒有離城。",
          ignored: "南門那一側，張飛還坐不坐得住，而家沒有人敢向你保證。",
          gift: "山上那幾夜暫時安靜。鹽鐵送出去了，回音未到，至少未見火把下山。",
          strike: "你出過山。人還沒全部收回來，東吳已經到了。江陵這一邊，比昨夜更薄。",
          mainBroke: "東吳兵臨江陵外圍，尚未攻門，先來索城。來使帶周瑜的話：江上是東吳先頂住北軍。開船前你把分地推後，盟是你先鬆的。呢座城本應係戰利，今日就要還。魯肅若在場，只硬勸一句：北人還沒走遠。再把仗打穿，便宜不會留俾你。城不會因為呢句勸而自己打開。交，定不交，仍要你答。",
          wroteBroke: "你先寫過回書，話城不交。東吳兵還是到了，只係來使先把你那封書擲在案上。來使帶周瑜的話：江上是東吳先頂住北軍。開船前你把分地推後，盟是你先鬆的。呢座城本應係戰利，今日就要還。魯肅若在場，只硬勸一句：北人還沒走遠。再把仗打穿，便宜不會留俾你。城不會因為呢句勸而自己打開。交，定不交，仍要你答。"
        },
        choices: [
          opt("閉門死守，城不交", { food: -1, prestige: 1 }, "p16_gate", { flags: ["hold_vs_wu"], afterLine: { who: "劉備", text: "城是我守住的。門不開。誰要，就在城下自己去拿。" } }),
          opt("出城談判，唔交城，先換雙方收兵", { prestige: 1, people: 1 }, "p16_gate", { flags: ["parley_wu"], afterLine: { who: "劉備", text: "我出城見使。城不交，仗可以暫時不打穿。" } }),
          opt("先打一場，唔等人臨門", { army: -300, prestige: 1 }, "p16_gate", { flags: ["strike_wu"], afterLine: { who: "劉備", text: "與其等人圍實，不如我先出。盟已經沒有，呢一仗我就當自己的仗。" } })
        ]
      },
      {
        id: "p16_gate",
        stage: 16,
        year: 208,
        follow: "p16_gate",
        character: "劉備",
        title: "城下",
        setHere: "jiangling",
        dialogue: "",
        scripts: {
          hold: "門關住。東吳在城下紮營，箭可及牆，尚未堆土。糧按日在減。城裡的人望住你：守到對方退，還是守到自己先空。",
          parley: "你出到城外，魯肅把話講完：東吳可以先退一箭之地，條件是你開倉分一部分江陵的米，並且承認呢座城日後再議。周瑜的軍還在，時限不長。你沒有把城交出去的義務，可係呢一席話，可以換成暫時唔打，也可以談崩。",
          parleyBroke: "你出到城外。魯肅開口就提開船前那一句：分地你推後了，今日不是來同你講交情。東吳可以先退一箭之地，條件是你開倉，把江陵的米再多分一截出去，並且承認呢座城日後再議。周瑜的軍就在身後，時限更短。你仍沒有把城交出去的義務。呢一席話，可以換成暫時唔打，亦可以即刻談崩。",
          strike: "你先出城打了一場。東吳沒有潰，你亦沒有一鼓把人趕離江陵。兩邊在城外的坡上停住，都在等下一句：再衝，收兵，定改口去談。",
          raidHold: "你夜襲對方營栅。東吳亂過一陣，其後收遠。江陵門還在。",
          raidFall: "山上的人還沒全部收回來，你又把僅餘的兵送去襲營。回來時，城上一角已經失守。江陵守不住第二場。",
          throughHold: "你把仗壓出去。東吳沒有全潰，可係退出江陵視野。城頭還是你的旗。盟沒有回來，只是對方暫時拿不走城。",
          throughFall: "你把僅餘的兵壓出去，想一鼓逼退東吳。坡上先亂的是你這邊。回城時，門已經不在你原來的人手裡。江陵守不住第二場。"
        },
        choices: [
          opt("死守待變，等東吳先退", { food: -2, army: -300, prestige: 1 }, null, { gateGroup: "hold", jlKind: "hold", deathRoll: "jl", afterLine: { who: "劉備", text: "城上的旗沒有降。東吳攻過一輪，沒有破門，其後收遠一截。江陵還在。" } }),
          opt("夜間出襲對方營栅", { army: -500, prestige: 1 }, null, { gateGroup: "hold", jlKind: "raid" }),
          opt("開一小門放東南殘部入城，再繼續守", { food: -2, people: 2, prestige: 1 }, null, { gateGroup: "hold", jlKind: "open", needFlags: ["looked_back"], afterLine: { who: "劉備", text: "門開一縫，人入城，糧更緊，城裡卻少了一截罵聲。" } }),
          opt("開一小門放東南殘部入城，再繼續守", { food: -2, people: 2, prestige: 1 }, null, { gateGroup: "hold", jlKind: "open", needFlags: ["abandoned_people"], afterLine: { who: "劉備", text: "門開一縫，人入城，糧更緊，城裡卻少了一截罵聲。" } }),
          opt("開倉分米，城不交，換雙方收兵", { food: -3, people: 1, prestige: 1 }, null, { gateGroup: "parley", jlKind: "rice", afterLine: { who: "劉備", text: "米可以分一截。城，不寫在你的帳上。" } }),
          opt("米同城都不讓，談判到此為止", { prestige: 1 }, null, { gateGroup: "parley", jlKind: "hold", afterLine: { who: "劉備", text: "話我聽完。城同倉，我都不開。" } }),
          opt("承認日後再議，先換對方退兵", { prestige: -1, people: 1 }, null, { gateGroup: "parley", jlKind: "later", afterLine: { who: "劉備", text: "城今日是我的。明日怎麼寫，另算。你先退。" } }),
          opt("見好就收，退回城裡守", { army: -200, people: 1 }, null, { gateGroup: "strike", jlKind: "hold", afterLine: { who: "劉備", text: "打過就返。城門還要自己人守。" } }),
          opt("把仗打穿，逼對方離江陵", { army: -600, prestige: 2 }, null, { gateGroup: "strike", jlKind: "through", deathRoll: "jl" }),
          opt("打完改口去談，仍不交城", { prestige: 1 }, null, { gateGroup: "strike", jlKind: "talk", afterLine: { who: "劉備", text: "刀已經見過。而家講收兵。城，還是不交。" } })
        ]
      },
      wake("die_huarong_guan", 14, 208, "關羽華容戰死", "關羽在泥路最前，斬開殘騎之後，再冇退返來。", null, "兄弟暴怒，反撲一陣"),
      wake("die_huarong_fei", 14, 208, "張飛華容戰死", "張飛在泥路最前，斬開殘騎之後，再冇退返來。", null, "兄弟暴怒，反撲一陣"),
      wake("die_huarong_zhao", 14, 208, "趙雲華容戰死", "趙雲在泥路最前，斬開殘騎之後，再冇退返來。", null, "少咗子龍，逼住改打法"),
      wake("die_jl_fei", 16, 208, "張飛江陵戰死", "張飛守在江陵城下，東吳未退，人已經冇再返上城。", null, "兄弟暴怒，反撲一陣"),
      wake("die_jl_shamoke", 16, 208, "沙摩柯江陵戰死", "沙摩柯守在江陵城門，門還在，人冇再落返城腳。", null, "少咗首領，逼住改打法"),
      wake("die_jiangling_guan", 13, 208, "關羽追擊戰死", "關羽追曹操殘兵，人留在路上，再冇返到江陵。", "p16_dawn", "兄弟暴怒，反撲一陣"),
      wake("die_bowang_fei", 3, 208, "張飛追擊戰死", "張飛追出博望坡之後冇再返來。關羽聽到，刀都拔出一半。", "p3_after", "兄弟暴怒，反撲一陣"),
      wake("die_bowang_guan", 3, 208, "關羽夜襲戰死", "關羽夜襲後隊，人留喺坡外。張飛喺營門吼到沙啞。", "p3_after", "兄弟暴怒，反撲一陣"),
      wake("die_lei_bowang", 3, 208, "李鐵埋炮戰死", "土炮一響，李鐵自己被火雷掀低。火藥味仲留喺坡上。", "p3_after", "少咗匠人，逼住改打法"),
      wake("die_hu_bowang", 3, 208, "胡三醉誘戰死", "胡三裝醉引敵，酒葫蘆碎咗，人亦冇再返營。", "p3_after", "少咗奇人，逼住改打法"),
      wake("die_xinye_guan", 4, 208, "關羽白河戰死", "白河水一開，關羽冇再上到岸。營裡先靜咗好耐。", "p4_xiang", "兄弟暴怒，反撲一陣"),
      wake("die_xinye_fei", 4, 208, "張飛巷戰戰死", "張飛留喺新野巷口斷後，再冇人見佢出城。", "p4_xiang", "兄弟暴怒，反撲一陣"),
      wake("die_xinye_zhao", 4, 208, "趙雲斷後戰死", "趙雲分兵斷後，盾都碎埋，人冇跟住大隊。", "p4_xiang", "少咗子龍，逼住改打法"),
      wake("die_lei_xinye", 4, 208, "李鐵火雷戰死", "火雷炸開西門，李鐵企得太近，再冇走出新野。", "p4_xiang", "少咗匠人，逼住改打法"),
      wake("die_hu_xinye", 4, 208, "胡三守城戰死", "城牆守唔住。胡三留喺最後一排，再冇跟大隊。", "p4_xiang", "少咗奇人，逼住改打法"),
      wake("die_hu_hold", 4, 208, "胡三守城戰死", "胡三留喺城牆上面。亂陣擋完一輪，人就冇再落城。新野仲係你嘅。", "p4_hold_win", "少咗奇人，逼住改打法"),
      wake("die_lei_hold", 4, 208, "李鐵守城戰死", "李鐵留喺城牆上面。火器擋完一輪，人就冇再落城。新野仲係你嘅。", "p4_hold_win", "少咗匠人，逼住改打法"),
      wake("die_changban_zhao", 5, 208, "趙雲長坂戰死", "趙雲衝返亂軍之後，再冇抱住人出來。長坂少咗一面盾。", "p5_cross", "少咗子龍，逼住改打法"),
      wake("die_changban_fei", 5, 208, "張飛斷橋戰死", "張飛拆橋嗰陣被人圍住，橋斷咗，人亦留低。", "p5_cross", "兄弟暴怒，反撲一陣"),
      wake("die_changban_guan", 5, 208, "關羽硬闖戰死", "你帶人硬闖，關羽衝喺最前，再冇行到漢津口。", "p5_cross", "兄弟暴怒，反撲一陣"),
      wake("die_pang_oil", 9, 208, "龐統油船戰死", "油船硬撞連環，龐統嘅船先著火。帳裡少咗一個肯出險計嘅人。", "p9_ready", "少咗軍師，逼住改打法"),
      wake("die_huang_grain", 9, 208, "徐晃夜燒戰死", "徐晃夜燒烏林糧營，火未滅，人先倒。", "p9_ready", "少咗佢，逼住改打法"),
      wake("die_fa_fake", 9, 208, "法正詐降戰死", "假信送到一半，法正被截住，再冇逃返你船上。", "p9_ready", "少咗軍師，逼住改打法"),
      wake("die_lei_chibi", 9, 208, "李鐵斷索戰死", "土炮打斷鐵索嗰一下，炮身反彈，李鐵冇再企起身。", "p9_ready", "少咗匠人，逼住改打法"),
      wake("die_hu_chibi", 9, 208, "胡三醉船戰死", "醉船撞上連環，胡三連人帶葫蘆一齊沉咗落江。", "p9_ready", "少咗奇人，逼住改打法"),
      wake("die_xu_fire", 10, 208, "徐庶火攻戰死", "順風火一起，徐庶嘅船貼得太近，人冇再返到後隊。", "p10_end", "少咗軍師，逼住改打法"),
      wake("die_chibi_fei", 10, 208, "張飛撞船戰死", "船舷撞埋一齊，張飛跳過去就冇再跳返來。", "p10_end", "兄弟暴怒，反撲一陣"),
      wake("die_chibi_guan", 10, 208, "關羽死戰戰死", "關羽再衝一次，去到火最盡嘅地方，再冇退。", "p10_death", "兄弟暴怒，反撲一陣"),
      wake("die_liao_ambush", 10, 208, "張遼中伏戰死", "張遼摸入烏林先中伏，硬打出返來之前已經倒下。", "p10_end", "少咗佢，逼住改打法"),
      wake("die_chibi_zhao", 10, 208, "趙雲夜襲戰死", "趙雲衝到烏林最前，再冇人跟得切。", "p10_death", "少咗子龍，逼住改打法"),
      wake("die_han_zhao", 11, 208, "趙雲夜渡戰死", "趙雲喺漢水淺灘探路，水急，人冇再上到岸。精騎少咗開路嘅人。", "p11_shan", "少咗子龍，逼住改打法"),
      wake("die_shamoke", 13, 208, "沙摩柯攀城戰死", "沙摩柯攀上江陵城頭，門開咗，人就冇再落返嚟。蠻兵仲喺城裡。", "p13_pincer", "少咗首領，逼住改打法")
    ],
    scriptBeats: [
      {
        id: "beat_led_qi",
        beat: true,
        returnTo: "p6_qi",
        stage: 6,
        year: 208,
        character: "劉琦",
        title: "百姓舊願",
        dialogue: "劉琦望住跟你入城嘅街坊：「使君把人帶到江夏。當日應承過唔丟低佢哋。倉可以開一截，或者留一隊守住。你而家點落實。」",
        choices: [
          opt("開倉，先安頓跟到嘅人", { food: -2 }, null, {
            flags: ["led_debt_done"],
            afterLine: { who: "劉琦", text: "倉開一截。人先有口飯，城裡嘅米就緊咗。" }
          }),
          opt("留一隊，守住呢批人", { army: -200 }, null, {
            flags: ["led_debt_done"],
            afterLine: { who: "劉琦", text: "你留一隊喺城。街坊有人守，出江嘅人手就少一截。" }
          }),
          opt("先顧眼前，街坊以後再算", { people: -2, prestige: -1 }, null, {
            flags: ["led_debt_done"],
            afterLine: { who: "劉琦", text: "人你帶入嚟，安頓你卻推後。呢筆帳，江夏會記。" }
          })
        ]
      },
      {
        id: "beat_led_meet",
        beat: true,
        returnTo: "p6_meet",
        stage: 6,
        year: 208,
        character: "父老",
        title: "百姓舊願",
        dialogue: "城門口幾個跟到嚟嘅父老攔住：「使君，我哋跟你由新野走到呢度。倉開唔開，人留唔留，你當日有過一句。而家要有個實。」",
        choices: [
          opt("開倉，先安頓跟到嘅人", { food: -2 }, null, {
            flags: ["led_debt_done"],
            afterLine: { who: "父老", text: "倉門一開，跟到嘅人先肯住低。" }
          }),
          opt("留一隊，守住呢批人", { army: -200 }, null, {
            flags: ["led_debt_done"],
            afterLine: { who: "父老", text: "有兵守住營邊，我哋先敢歇。" }
          }),
          opt("先顧眼前，街坊以後再算", { people: -2, prestige: -1 }, null, {
            flags: ["led_debt_done"],
            afterLine: { who: "父老", text: "跟你走到呢度，原來倉亦不開，人亦不留。呢句說話，街坊記低咗。" }
          })
        ]
      },
      {
        id: "beat_ally_prep",
        beat: true,
        returnTo: "p8_prep",
        stage: 8,
        year: 208,
        character: "周瑜",
        title: "聯盟舊願",
        dialogue: "周瑜收起糧單，望你一眼：「廳上聯盟定咗。荊州若打下來，點分，你讓唔讓一步。而家要有一句。」",
        choices: [
          opt("照舊約，讓一步", { food: -2 }, null, {
            flags: ["alliance_debt_done"],
            afterLine: { who: "周瑜", text: "你讓呢一截。帥印仍在我度，糧卻先過到江東船上。" }
          }),
          opt("先出江，分地以後再算", { prestige: -2 }, null, {
            flags: ["alliance_debt_done", "broke_alliance"],
            afterLine: { who: "周瑜", text: "你當日稱過聯盟，而家卻把分地推後。呢句說話，往後入廳會再提起。" }
          })
        ]
      },
      {
        id: "beat_ally_cities",
        beat: true,
        returnTo: "p8_two_cities",
        stage: 8,
        year: 208,
        character: "魯肅",
        title: "聯盟舊願",
        dialogue: "魯肅喺船頭攔住：「當日廳上稱過聯盟。荊州打完點分，開船之前要有一句。」",
        choices: [
          opt("照舊約，讓一步", { food: -2 }, null, {
            flags: ["alliance_debt_done"],
            afterLine: { who: "魯肅", text: "你肯讓一步。聯盟二字，今日先有個實。" }
          }),
          opt("先出江，分地以後再算", { prestige: -2 }, null, {
            flags: ["alliance_debt_done", "broke_alliance"],
            afterLine: { who: "魯肅", text: "盟約掛在口，分地卻不肯先讓。往後再入廳，人會記得今日呢一句。" }
          })
        ]
      },
      {
        id: "beat_zhuge_prep",
        beat: true,
        returnTo: "p8_prep",
        stage: 8,
        year: 208,
        character: "諸葛亮",
        title: "歸帳",
        dialogue: "諸葛亮入帳，把扇一收：「江夏倉我理過一輪。該帶走嘅米，我帶返帳。」",
        beatResolve: { effect: { food: 2 }, rejoin: "諸葛亮", flags: ["zhuge_returned"] },
        choices: []
      },
      {
        id: "beat_zhuge_cities",
        beat: true,
        returnTo: "p8_two_cities",
        stage: 8,
        year: 208,
        character: "諸葛亮",
        title: "歸帳",
        dialogue: "諸葛亮入帳：「新野我守過。城頭嘅旗還在。該帶走嘅米，我帶返帳。」",
        beatResolve: { effect: { food: 2 }, rejoin: "諸葛亮", flags: ["zhuge_returned"] },
        choices: []
      }
    ],
    insertEvents: inserts
  };
})();
