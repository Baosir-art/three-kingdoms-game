/* 孫權劇本資料 */
window.SCENARIOS = window.SCENARIOS || {};

window.SCENARIOS.sunquan = {
  id: "sunquan",
  name: "孫權",
  faction: "吳",
  title: "吳大帝",
  initialStats: { army: 50, people: 50, food: 50, prestige: 50 },
  extremeEndings: {
    army_0: {
      id: "sunquan_army_0",
      title: "水師覆滅",
      desc: "樓船盡沒，江防空虛。建業震動，江東不能自保。"
    },
    army_100: {
      id: "sunquan_army_100",
      title: "長江天險",
      desc: "樓船蔽日，水師冠絕南北。千里江防固若金湯。"
    },
    people_0: {
      id: "sunquan_people_0",
      title: "江東離心",
      desc: "士族與山越並起，吳會騷然。孫氏號令不出府門。"
    },
    people_100: {
      id: "sunquan_people_100",
      title: "吳會歸心",
      desc: "顧陸朱張皆服，百姓樂業。江東子弟皆願效死。"
    },
    food_0: {
      id: "sunquan_food_0",
      title: "三吳大飢",
      desc: "漕運斷絕，歲收大歉。軍民皆饑，戰守兩難。"
    },
    food_100: {
      id: "sunquan_food_100",
      title: "三吳糧足",
      desc: "太湖歲稔，倉廩皆滿，足養十萬水師。"
    },
    prestige_0: {
      id: "sunquan_prestige_0",
      title: "見輕諸侯",
      desc: "四方皆視吳為附庸。盟約無人信守，名望墜地。"
    },
    prestige_100: {
      id: "sunquan_prestige_100",
      title: "江東虎踞",
      desc: "威名震於長江。北方名士亦承其為一方之主。"
    }
  },
  trueEnding: {
    id: "sunquan_true",
    title: "大帝偏安",
    desc: "孫權聯合劉備，赤壁破曹，其後白衣取荊、稱帝建業。周瑜早逝，合肥反覆，大吳終未能跨有天下，只得坐守長江，與魏蜀三分。"
  },
  hiddenEnding: {
    id: "sunquan_hidden",
    title: "跨有荊揚・大吳帝國",
    desc: "孫權拒降抗曹，公瑾柴桑養疾而起。合肥大勝，白衣渡江盡收荊州。及至稱帝，荊揚連成一片，水師出於峽口，大吳遂為帝國。",
    requireFlags: ["resist_cao", "zhouyu_alive", "hefei_victory", "raid_jingzhou", "wu_empire"]
  },
  events: [
    {
      id: "cao_south",
      stage: 1,
      year: 208,
      character: "張昭",
      dialogue: "曹操水陸並進，以天子為名，號稱八十萬眾。張昭進言：「江東六郡難以拒其鋒，不若遣使稱臣，以保宗廟。」魯肅立於帳側，目光望向主公。",
      requireFlags: [],
      choices: [
        {
          text: "拒降，聯劉備決一死戰",
          effect: { army: 6, people: 6, food: -10, prestige: 12 },
          setFlags: ["resist_cao", "meet_cao_at_chibi"],
          nextEventId: "red_cliffs_wu"
        },
        {
          text: "納張昭之言，修表稱臣",
          effect: { army: -6, people: -12, food: 6, prestige: -14 },
          setFlags: ["submit_cao"],
          nextEventId: "zhouyu_chaisang"
        },
        {
          text: "按兵觀望，遣魯肅再探虛實",
          effect: { army: 0, people: -2, food: -4, prestige: -4 },
          setFlags: ["wait_cao", "meet_cao_at_chibi"],
          nextEventId: "red_cliffs_wu"
        }
      ]
    },
    {
      id: "red_cliffs_wu",
      stage: 1,
      year: 208,
      character: "周瑜",
      dialogue: "周瑜請戰：「操軍遠來，舟船若連鎖，正犯兵家之忌。某請精兵三萬，以火攻破之。破曹之後，江東可安。」",
      requireFlags: ["meet_cao_at_chibi"],
      choices: [
        {
          text: "授周瑜都督，火燒赤壁",
          effect: { army: 8, people: 4, food: -8, prestige: 12 },
          setFlags: ["chibi_wu_victory"],
          nextEventId: "zhouyu_chaisang"
        },
        {
          text: "只守長江，不與曹軍爭鋒",
          effect: { army: -4, people: 2, food: 4, prestige: -6 },
          setFlags: ["chibi_wu_defend"],
          nextEventId: "zhouyu_chaisang"
        }
      ]
    },
    {
      id: "zhouyu_chaisang",
      stage: 2,
      year: 210,
      character: "周瑜",
      dialogue: "公瑾箭瘡復發，臥病柴桑。醫者曰：若靜養經年，或可再起；若強令西征，則此一病難起。都督仍上書，請取益州。",
      requireFlags: [],
      choices: [
        {
          text: "強留柴桑養傷，西征從緩",
          effect: { army: -2, people: 4, food: -4, prestige: -2 },
          setFlags: ["zhouyu_alive"],
          nextEventId: "jianye_move"
        },
        {
          text: "催公瑾帶病西征取蜀",
          effect: { army: 4, people: -4, food: -8, prestige: 4 },
          setFlags: ["zhouyu_dead"],
          nextEventId: "jianye_move"
        }
      ]
    },
    {
      id: "jianye_move",
      stage: 2,
      year: 211,
      character: "張紘",
      dialogue: "張紘上書：「秣陵山川形勝，有王者之氣。若遷治於此，上控長江，可圖久安。」主公是否自吳郡遷都建業？",
      requireFlags: [],
      choices: [
        {
          text: "遷治建業，經營王基",
          effect: { army: 2, people: 4, food: -4, prestige: 8 },
          setFlags: ["capital_jianye"],
          nextEventId: "hefei_battle"
        },
        {
          text: "仍鎮吳郡，不輕遷徙",
          effect: { army: 0, people: 2, food: 4, prestige: -2 },
          setFlags: ["stay_wu"],
          nextEventId: "hefei_battle"
        }
      ]
    },
    {
      id: "hefei_battle",
      stage: 3,
      year: 215,
      character: "呂蒙",
      dialogue: "曹操臨合肥，張遼突襲逍遙津，吳軍前鋒已亂。呂蒙請示：「主公若親臨，可定軍心；若退，則淮南不復為吳有。」",
      requireFlags: [],
      choices: [
        {
          text: "親督諸將，與張遼決戰",
          effect: { army: 6, people: -2, food: -8, prestige: 10 },
          setFlags: ["hefei_victory"],
          nextEventId: "jingzhou_scheme"
        },
        {
          text: "撤圍合肥，退保江南",
          effect: { army: -6, people: 4, food: 6, prestige: -6 },
          setFlags: ["hefei_retreat"],
          nextEventId: "jingzhou_scheme"
        },
        {
          text: "以水師斷巢湖，圍而不攻",
          effect: { army: 2, people: 0, food: -4, prestige: 2 },
          setFlags: ["hefei_stalemate"],
          nextEventId: "jingzhou_scheme"
        }
      ]
    },
    {
      id: "jingzhou_scheme",
      stage: 3,
      year: 219,
      character: "呂蒙",
      dialogue: "呂蒙密陳：「關羽遠攻樊城，荊州空虛。某願白衣渡江，襲取南郡。若主公念赤壁之盟，則當聯劉北向，不取同仇之土。」",
      requireFlags: [],
      choices: [
        {
          text: "白衣渡江，襲取荊州",
          effect: { army: 10, people: -8, food: 6, prestige: 4 },
          setFlags: ["raid_jingzhou"],
          nextEventId: "wu_empire"
        },
        {
          text: "聯劉抗曹，不奪荊州",
          effect: { army: -4, people: 8, food: -4, prestige: 8 },
          setFlags: ["liu_alliance"],
          nextEventId: "wu_empire"
        }
      ]
    },
    {
      id: "wu_empire",
      stage: 4,
      year: 229,
      character: "陸遜",
      dialogue: "陸遜奏曰：「魏蜀皆已稱帝。江東據有揚州，荊州得失已見分曉。主公若正位號，當以何等規模立國？」",
      requireFlags: [],
      choices: [
        {
          text: "即皇帝位，以荊揚立大吳",
          effect: { army: 6, people: 4, food: -6, prestige: 12 },
          setFlags: ["wu_empire"],
          nextEventId: null
        },
        {
          text: "稱王不帝，世守江東",
          effect: { army: 0, people: 6, food: 6, prestige: 2 },
          setFlags: ["wu_king"],
          nextEventId: null
        }
      ]
    }
  ]
};
