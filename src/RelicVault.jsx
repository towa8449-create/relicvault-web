import React, { useState, useMemo, useEffect, useCallback } from "react";
import { storage } from "./storage.js";
import { Star, Search, Moon, Trash2 } from "lucide-react";

/* ---------- フォント ---------- */
const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;800&family=Noto+Serif+JP:wght@400;500;600&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap');
  `}</style>
);

/* ---------- 遺物データ (relic_name, s1,d1,s2,d2,s3,d3, id) ---------- */
const DEFAULT_RAW = [];

/* ---------- 属性辞書 ---------- */
const SLOT_PREFIX = { "壮大な": 3, "端正な": 2, "繊細な": 1 };
const COLORS = ["燃える", "滴る", "輝く", "静まる"];
const COLOR_STYLE = {
  "燃える": { fg: "#D97A5C", bg: "rgba(180,85,58,0.16)", ring: "#B4553A" },
  "滴る": { fg: "#7FB4D9", bg: "rgba(74,122,158,0.16)", ring: "#4A7A9E" },
  "輝く": { fg: "#E0C24E", bg: "rgba(201,162,39,0.18)", ring: "#C9A227" },
  "静まる": { fg: "#8FC49A", bg: "rgba(92,138,98,0.16)", ring: "#5C8A62" },
  "固有": { fg: "#B3A3E8", bg: "rgba(139,126,200,0.16)", ring: "#8B7EC8" },
};

/* 特殊アイテム（ストーリー・イベント入手の固有遺物）データベース：日本語名 -> {色, スキル一覧, 英語名}
   ※「獣の夜」等、Night/Dark Nightで日本語表記が同名になるものは色を確定できないため未収録 */
const SPECIAL_ITEMS_DB = {"忌み鬼の呪物":{"color":"滴る","skills":["武器の持ち替え時、物理攻撃力上昇","投擲ナイフの攻撃力上昇","生命力+1"]},"古びた懐中時計":{"color":"静まる","skills":["攻撃連続時、FP回復","技量+3"]},"薄汚れたフレーム":{"color":"滴る","skills":["攻撃を受けると攻撃力上昇","信仰+3"]},"にび色の砥石":{"color":"燃える","skills":["【追跡者】スキル使用時、通常攻撃で炎を纏った追撃を行う（大剣のみ）","物理攻撃力上昇"]},"銀の雫":{"color":"燃える","skills":["【追跡者】アビリティ発動時、アーツゲージ増加","アーツゲージ自然蓄積+3","神秘+3"]},"追跡者の耳飾り":{"color":"燃える","skills":["【追跡者】アーツ発動時、周囲を延焼","【追跡者】スキルの使用回数+1","攻撃命中時、スタミナ回復"]},"石の杭":{"color":"燃える","skills":["【守護者】スキルの持続時間延長","スキルクールタイム軽減+3"]},"三冊目の本":{"color":"燃える","skills":["【守護者】斧槍タメ攻撃時、つむじ風が発生","斧槍の攻撃でHP回復"]},"魔女のブローチ":{"color":"滴る","skills":["【守護者】アーツ発動時、周囲の味方HPを徐々に回復","【守護者】アビリティ発動中、ガード成功時、衝撃波が発生","生命力+3"]},"割れた封蝋":{"color":"輝く","skills":["【鉄の目】弱点の持続時間を延長させる","致命の一撃で、ルーンを取得"]},"聖律の刃":{"color":"輝く","skills":["【鉄の目】アーツ発動後、刺突カウンター強化","出撃時の武器に聖攻撃力を付加","弓の攻撃力上昇"]},"金色の露":{"color":"輝く","skills":["【レディ】スキルのダメージ上昇","属性攻撃力が付加された時、属性攻撃力上昇"]},"頭冠のメダル":{"color":"静まる","skills":["【レディ】短剣による攻撃連続時、周囲の敵に、直近の出来事を再演","短剣の攻撃力上昇"]},"祝福された鉄貨":{"color":"静まる","skills":["【レディ】アーツ発動中、敵撃破で攻撃力上昇","HP持続回復","生命力+3"]},"ちぎれた組み紐":{"color":"滴る","skills":["【無頼漢】スキル中に攻撃を受けると攻撃力と最大スタミナ上昇","筋力+3"]},"黒爪の首飾り":{"color":"輝く","skills":["トーテム・ステラの周囲で敵を倒した時、HP回復","敵を倒した時、アーツゲージ増加","強靭度+3"]},"小さな化粧道具":{"color":"滴る","skills":["【復讐者】ファミリーと共闘中の間、自身を強化","自身と味方の取得ルーン増加"]},"古びたミニアチュール":{"color":"滴る","skills":["【復讐者】アーツ発動時、霊炎の爆発を発生","【復讐者】アーツ発動時、自身のHPと引き換えに周囲の味方のHPを全回復","敵を倒した時、アーツゲージ増加"]},"夜の痕跡":{"color":"静まる","skills":["【隠者】属性痕を集めた時、「魔術の地」が発動","魔力攻撃力上昇+2"]},"骨のような石":{"color":"静まる","skills":["【隠者】アーツ発動時、最大HP上昇","【隠者】アーツ発動時、自身が出血状態になり、攻撃力上昇","知力+3"]},"祝福された花":{"color":"静まる","skills":["【執行者】スキル中、妖刀が解放状態になるとHP回復","技量+3"]},"黄金の萌芽":{"color":"燃える","skills":["【執行者】アーツ発動中、咆哮でHP回復","HP低下時、周囲の味方を含めHPをゆっくりと回復","ガード成功時、HP回復"]},"清浄の雫":{"color":"燃える","skills":["【学者】アーツでリンクした敵対象に、継続ダメージ","敵を倒した時、アーツゲージ増加","属性カット率上昇"]},"記録「後継者へ」":{"color":"輝く","skills":["【学者】スキルの進捗率の低下を抑制","【学者】スキル使用時、対象に含まれた味方の攻撃力上昇","スキルクールタイム軽減+3"]},"片眼鏡の革袋":{"color":"滴る","skills":["【葬儀屋】祈祷を使用して、自身に補助効果発生時物理攻撃力上昇","魔術/祈祷、効果時間延長","物理攻撃力+2"]},"ガラスの首飾り":{"color":"静まる","skills":["【葬儀屋】アーツ発動時、攻撃力上昇","攻撃連続時、攻撃力上昇","アーツゲージ自然蓄積+3"]},"獣の夜":{"color":"静まる","skills":["攻撃命中時、スタミナ回復+1","出撃時の武器に炎攻撃力を付加"]},"爵の夜":{"color":"滴る","skills":["致命の一撃強化+1","致命の一撃で、アーツゲージ増加","致命の一撃で、スタミナ回復速度上昇"]},"識の夜":{"color":"輝く","skills":["最大FP上昇","出撃時の武器に毒の状態異常を付加","周囲で毒／腐敗状態の発生時、攻撃力上昇"]},"深海の夜":{"color":"燃える","skills":["最大HP上昇","聖杯瓶の回復を、周囲の味方に分配","アイテムの効果が周囲の味方にも発動"]},"魔の夜":{"color":"燃える","skills":["出撃中、ショップでの購入に必要なルーンが大割引","ジェスチャー「あぐら」により、発狂が蓄積","発狂状態になると、FP持続回復"]},"狩人の夜":{"color":"静まる","skills":["最大スタミナ上昇","ガードカウンターに、自身の現在HPの一部を加える","刺突カウンター発生時、HP回復"]},"霞の夜":{"color":"輝く","skills":["周囲で凍傷状態の発生時、自身の姿を隠す","出撃時の武器の戦技を「冷気の霧」にする","※適用可能な武器種のみ","凍傷状態の敵に対する攻撃を強化"]},"王の夜":{"color":"滴る","skills":["武器の持ち替え時、いずれかの属性攻撃力を付加","属性攻撃力が付加された時、属性攻撃力上昇","武器の持ち替え時、物理攻撃力上昇"]},"安寧者の遺志":{"color":"滴る","skills":["近接攻撃力上昇","戦技攻撃力上昇","FP持続回復"]},"瓦礫の夜":{"color":"燃える","skills":["状態異常ゲージがある時、徐々に攻撃力上昇","被ダメージ時、腐敗の状態異常を付加","周囲で腐敗状態の発生時、HP持続回復"]},"獣の暗き夜":{"color":"輝く","skills":["攻撃命中時、スタミナ回復+1","攻撃を受けると攻撃力上昇","炎攻撃力上昇+2"]},"爵の暗き夜":{"color":"燃える","skills":["致命の一撃強化+1","致命の一撃強化","致命の一撃で、ルーンを取得"]},"識の暗き夜":{"color":"静まる","skills":["最大FP上昇","攻撃連続時、FP回復","魔術師塔の仕掛けが解除される度、最大FP上昇"]},"深海の暗き夜":{"color":"滴る","skills":["最大HP上昇","HP持続回復","HP低下時、周囲の味方を含めHPをゆっくりと回復"]},"魔の暗き夜":{"color":"滴る","skills":["攻撃を受けると攻撃力上昇","ジェスチャー「あぐら」により、発狂が蓄積","発狂状態になると、FP持続回復"]},"狩人の暗き夜":{"color":"輝く","skills":["最大スタミナ上昇","属性攻撃力が付加された時、属性攻撃力上昇","敵を倒した時、アーツゲージ増加"]},"霞の暗き夜":{"color":"静まる","skills":["周囲で凍傷状態の発生時、自身の姿を隠す","出撃時の武器に冷気の状態異常を付加","物理カット率上昇"]},"砕けた魔女のブローチ":{"color":"滴る","skills":["【守護者】アーツ発動時、周囲の味方HPを徐々に回復","【守護者】アビリティ発動中、ガード成功時、衝撃波が発生","生命力+3"]},"安寧の意志":{"color":"燃える","skills":["近接攻撃力上昇","戦技攻撃力上昇","カット率低下時、稀に敵から受ける攻撃を無効化"]}};
// ゲーム内で同じ遺物が2つの名前を持ちうるもの（幽霊カード表示時のみ1枚にまとめる。実在するカードは名前を変えず、まとめない）
const SPECIAL_ITEM_NAME_GROUPS = [["魔女のブローチ", "砕けた魔女のブローチ"]];

function parseRelic(name) {
  let rest = name;
  let slot = null;
  for (const p of Object.keys(SLOT_PREFIX)) {
    if (rest.startsWith(p)) { slot = SLOT_PREFIX[p]; rest = rest.slice(p.length); break; }
  }
  let color = null;
  for (const c of COLORS) {
    if (rest.startsWith(c)) { color = c; rest = rest.slice(c.length); break; }
  }
  let depth = null;
  let special = false;
  if (rest === "景色") depth = "景色";
  else if (rest === "昏景") depth = "昏景";
  else { special = true; depth = "景色"; } // 固有遺物は深度を持たないため、通常遺物の「景色」と同等として扱う

  // 固有遺物として認識できなかった場合、既知の特殊アイテムDBから色を補完する
  if (special && !color) {
    const known = SPECIAL_ITEMS_DB[name];
    if (known) color = known.color;
  }
  return { slot, color, depth, special };
}

/* ---------- 数値効果（攻撃力・ステータス等）のパース ---------- */
const NUMERIC_RE = /^(.+?)[+＋](\d+)$/;
const STAT_ORDER = ["生命力", "精神力", "持久力", "筋力", "技量", "知力", "信仰", "神秘"];

function categoryOf(base) {
  if (STAT_ORDER.includes(base)) return "stat";
  if (base.includes("攻撃力")) return "attack";
  return "other";
}

function parseNumeric(text) {
  const m = text.match(NUMERIC_RE);
  if (!m) return null;
  const base = m[1];
  const value = parseInt(m[2], 10);
  return { base, value, category: categoryOf(base) };
}

/* ---------- 数値効果の実際の上昇率（％等）変換テーブル 出典：神攻略Wiki(kamikouryaku.net) ---------- */
const PERCENT_MAP = {"物理攻撃力上昇":{"unit":"%","normal":{"0":4,"1":5,"2":6},"deep":{"0":4,"1":5,"2":6,"3":10.5,"4":12}},"魔力攻撃力上昇":{"unit":"%","normal":{"0":4,"1":5,"2":6},"deep":{"0":4,"1":5,"2":6,"3":10,"4":12}},"炎攻撃力上昇":{"unit":"%","normal":{"0":4,"1":5,"2":6},"deep":{"0":4,"1":5,"2":6,"3":10.5,"4":12}},"雷攻撃力上昇":{"unit":"%","normal":{"0":4,"1":5,"2":6},"deep":{"0":4,"1":5,"2":6,"3":10.5,"4":12}},"聖攻撃力上昇":{"unit":"%","normal":{"0":4,"1":5,"2":6},"deep":{"0":4,"1":5,"2":6,"3":10.5,"4":12}},"属性攻撃力上昇":{"unit":"%","deep":{"0":5,"1":8,"2":10}},"脂アイテム使用時、追加で物理攻撃力上昇":{"unit":"%","normal":{"0":10},"deep":{"0":10,"1":17,"2":20}},"毒状態の敵に対する攻撃を強化":{"unit":"%","normal":{"0":10},"deep":{"0":10,"1":16,"2":20}},"腐敗状態の敵に対する攻撃を強化":{"unit":"%","normal":{"0":10},"deep":{"0":10,"1":16,"2":20}},"凍傷状態の敵に対する攻撃を強化":{"unit":"%","normal":{"0":10},"deep":{"0":10,"1":16,"2":20}},"周囲で睡眠状態の発生時、攻撃力上昇":{"unit":"%","deep":{"0":12,"1":22}},"周囲で発狂状態の発生時、攻撃力上昇":{"unit":"%","deep":{"0":12,"1":22}},"ガードカウンター強化":{"unit":"%","normal":{"0":17},"deep":{"0":17,"1":25,"2":29}},"致命の一撃強化":{"unit":"%","normal":{"0":17,"1":24}},"攻撃命中時、スタミナ回復":{"unit":"","normal":{"0":2,"1":3}},"魔術強化":{"unit":"%","normal":{"0":12},"deep":{"0":4,"1":8,"2":10}},"祈祷強化":{"unit":"%","normal":{"0":12},"deep":{"0":5,"1":8.5,"2":10}},"物理カット率上昇":{"unit":"%","normal":{"0":8},"deep":{"1":10,"2":13}},"属性カット率上昇":{"unit":"%","deep":{"0":7,"1":12,"2":14}},"雷カット率上昇":{"unit":"%","deep":{"0":10,"1":16,"2":18}},"毒耐性上昇":{"unit":"","normal":{"0":75,"1":150,"2":225},"deep":{"0":75,"1":110}},"腐敗耐性上昇":{"unit":"","normal":{"0":75,"1":150,"2":225},"deep":{"0":75,"1":110}},"出血耐性上昇":{"unit":"","normal":{"0":75,"1":150,"2":225},"deep":{"0":75,"1":110}},"冷気耐性上昇":{"unit":"","normal":{"0":75,"1":150,"2":225},"deep":{"0":75,"1":110}},"睡眠耐性上昇":{"unit":"","normal":{"0":75,"1":150,"2":225},"deep":{"0":75,"1":110}},"発狂耐性上昇":{"unit":"","normal":{"0":75,"1":150,"2":225},"deep":{"0":75,"1":110}},"抗死耐性上昇":{"unit":"","normal":{"0":75,"1":150,"2":225},"deep":{"0":75,"1":110}},"刺突カウンター発生時、HP回復":{"unit":"%","normal":{"0":2.5},"deep":{"0":2.5,"1":3.3}},"苔薬などのアイテム使用でHP回復":{"unit":"","normal":{"0":50},"deep":{"0":50,"1":80}},"致命の一撃で、スタミナ回復速度上昇":{"unit":"%","normal":{"0":15},"deep":{"0":15,"1":25}},"敵を倒した時、アーツゲージ増加":{"unit":"%","normal":{"0":5},"deep":{"0":5,"1":6.5}},"致命の一撃で、アーツゲージ増加":{"unit":"%","normal":{"0":5},"deep":{"0":5,"1":6.5}},"ガード成功時、アーツゲージ増加":{"unit":"%","normal":{"0":1},"deep":{"0":1,"1":1.5}},"調香術強化":{"unit":"%","normal":{"0":14},"deep":{"0":14,"1":30}},"投擲ナイフの攻撃力上昇":{"unit":"%","normal":{"0":14},"deep":{"0":14,"1":30}},"投擲壺の攻撃力上昇":{"unit":"%","normal":{"0":15},"deep":{"0":15,"1":30}},"輝石、重力石アイテムの攻撃力上昇":{"unit":"%","normal":{"0":15},"deep":{"0":15,"1":30}},"アーツゲージ自然蓄積":{"unit":"%","normal":{"1":5,"2":7.5,"3":10}},"スキルクールタイム軽減":{"unit":"%","normal":{"1":5,"2":7.5,"3":10}},"強靭度":{"unit":"%","normal":{"1":5,"2":10,"3":15}},"生命力":{"unit":"HP","normal":{"1":20,"2":40,"3":60}},"精神力":{"unit":"FP","normal":{"1":5,"2":10,"3":15}},"持久力":{"unit":"スタミナ","normal":{"1":2,"2":4,"3":6}}};
const DEMERIT_MAP = {"生命力と神秘が低下":{"value":-3,"label":"ずつ"},"筋力と知力が低下":{"value":-3,"label":"ずつ"},"技量と信仰が低下":{"value":-3,"label":"ずつ"},"知力と技量が低下":{"value":-3,"label":"ずつ"},"信仰と筋力が低下":{"value":-3,"label":"ずつ"},"取得ルーン減少":{"value":-10,"label":"%"},"HP持続減少":{"value":-2,"label":"/秒"},"すべての状態異常耐性低下":{"value":-80,"label":""},"聖杯瓶使用時、カット率低下":{"value":-45,"label":"%"},"回避直後、カット率低下":{"value":-45,"label":"%"},"回避連続時、カット率低下":{"value":-35,"label":"%"},"被ダメージ時、毒を蓄積":{"value":65,"label":"/ヒット"},"被ダメージ時、腐敗を蓄積":{"value":55,"label":"/ヒット"},"被ダメージ時、出血を蓄積":{"value":55,"label":"/ヒット"},"被ダメージ時、冷気を蓄積":{"value":55,"label":"/ヒット"},"被ダメージ時、睡眠を蓄積":{"value":50,"label":"/ヒット"},"被ダメージ時、発狂を蓄積":{"value":50,"label":"/ヒット"},"被ダメージ時、死を蓄積":{"value":40,"label":"/ヒット"},"聖杯瓶の回復量低下":{"value":-15,"label":"%"},"アーツゲージ蓄積鈍化":{"value":-15,"label":"%"},"HP最大未満時、攻撃力低下":{"value":-10,"label":"%"},"HP最大未満時、毒が蓄積":{"value":2,"label":"/秒"},"HP最大未満時、腐敗が蓄積":{"value":2,"label":"/秒"},"瀕死時、最大HP低下":{"value":-25,"label":"%"}};
// デメリットはEFFECT_TABLEには含めていない（別データのため）。Excel上の掲載順だけここに保持する
const DEMERIT_SORT_ORDER = ["生命力と神秘が低下","筋力と知力が低下","技量と信仰が低下","知力と技量が低下","信仰と筋力が低下","取得ルーン減少","HP持続減少","すべての状態異常耐性低下","聖杯瓶使用時、カット率低下","回避直後、カット率低下","回避連続時、カット率低下","被ダメージ時、毒を蓄積","被ダメージ時、腐敗を蓄積","被ダメージ時、出血を蓄積","被ダメージ時、冷気を蓄積","被ダメージ時、睡眠を蓄積","被ダメージ時、発狂を蓄積","被ダメージ時、死を蓄積","聖杯瓶の回復量低下","アーツゲージ蓄積鈍化","HP最大未満時、攻撃力低下","HP最大未満時、毒が蓄積","HP最大未満時、腐敗が蓄積","瀕死時、最大HP低下"];
// 条件付き効果の「発動条件」を、実プレイ上ほぼ同じ瞬間として扱えるグループにまとめたもの。
// 同じグループの条件同士だけを合算して表示する（例：「敵を倒した時」と「致命の一撃時」は別グループなので合算しない）
const CONDITION_GROUP = {"魔術師塔が解除される度":"魔術師塔","小砦の強敵を倒す度":"小砦","大教会の強敵を倒す度":"大教会","大野営地の強敵を倒す度":"大野営地","遺跡の強敵を倒す度":"遺跡","両手持ち時":"両手持ち","二刀持ち時":"二刀持ち","武器持ち替え時":"武器持ち替え時","属性攻撃力が付加された時":"付与","攻撃を受けた時":"被ダメ","状態異常ゲージがある時":"自らが状態異常時","封牢の囚を倒す度":"封牢","夜の侵入者を倒す度":"夜侵入","脂アイテム使用時":"付与","敵を倒した時":"敵倒","致命の一撃時":"致命","ガード成功時":"ガード","HP低下時":"被ダメ","ダメージで吹き飛ばされた時":"被ダメ","刺突カウンター時":"刺突","被ダメージ直後の攻撃時":"被ダメ","対象アイテム使用時":"アイテム","周囲で腐敗発生時":"腐敗発生時","攻撃連続時":"連続攻撃時","発狂時":"自らが発狂時","攻撃命中時":"攻撃時","被ダメージ時":"被ダメ","ガード中":"ガード","あぐら時":"あぐら","カット率低下時":"被ダメ","毒状態の敵に対して攻撃":"敵を毒にしたとき","腐敗状態の敵に対して攻撃":"敵を腐敗にしたとき","凍傷状態の敵に対して攻撃":"敵を凍傷にしたとき","周囲で毒,腐敗発生時":"毒発生時","周囲で凍傷発生時":"凍傷発生時","周囲で睡眠発生時":"睡眠発生時","周囲で発狂発狂時":"発狂発生時","アビリティ発動時":"追跡者のアビリティ発動時"};
function conditionGroupOf(condition) {
  if (!condition) return "";
  return CONDITION_GROUP[condition] || condition; // 未登録の条件は条件文そのものをグループとして扱う（誤って合算しない安全側）
}



/* ---------- 効果量データ（出典：ユーザー提供の検証済みデータ 遺物効果量.xlsx） ----------
   name: 遺物スキル文言と完全一致する名称（+N付き）
   stackable: 重ね掛け可否（true/false/null=不明）
   calc: 計算方式（"乗算"|"加算"|null）
   amount: 実際の効果量（人が読める文字列）
   note: 補足・注意事項 */
const EFFECT_TABLE = [{"name":"最大HP上昇","amount":"最大HP+100","calc":"加算","stackable":false,"target":"最大HP","conditional":false,"condition":null,"importance":10,"note":"「最大HP上昇（通常遺物）」を参照（要：深層版との出し分け対応）","tags":["HP","生存"],"occurrence":null,"sortOrder":0,"category":"能力値"},{"name":"最大FP上昇","amount":"最大FP+25","calc":"加算","stackable":false,"target":"最大FP","conditional":false,"condition":null,"importance":10,"note":"「最大FP上昇（通常遺物）」を参照（要：深層版との出し分け対応）","tags":["FP","魔術","祈祷","隠者","レディ","復讐者","葬儀屋","戦技"],"occurrence":null,"sortOrder":1,"category":"能力値"},{"name":"最大スタミナ上昇","amount":"最大スタミナ+10","calc":"加算","stackable":false,"target":"最大スタミナ","conditional":false,"condition":null,"importance":10,"note":"「最大スタミナ上昇（通常遺物）」を参照（要：深層版との出し分け対応）","tags":["スタミナ","攻撃連続","近接","リゲイン"],"occurrence":null,"sortOrder":2,"category":"能力値"},{"name":"最大HP上昇（通常遺物）","amount":"最大HP+100","calc":"加算","stackable":false,"target":"最大HP","conditional":false,"condition":"-","importance":10,"note":"生命力+との重複可　深層の遺物の同名効果とは別物","tags":["HP","生存"],"occurrence":"通常のみ","sortOrder":3,"category":"能力値"},{"name":"最大FP上昇（通常遺物）","amount":"最大FP+25","calc":"加算","stackable":false,"target":"最大FP","conditional":false,"condition":"-","importance":10,"note":"精神力+との重複可　深層の遺物の同名効果とは別物","tags":["FP","魔術","祈祷","隠者","レディ","復讐者","葬儀屋","戦技"],"occurrence":"通常のみ","sortOrder":4,"category":"能力値"},{"name":"最大スタミナ上昇（通常遺物）","amount":"最大スタミナ+10","calc":"加算","stackable":false,"target":"最大スタミナ","conditional":false,"condition":"-","importance":10,"note":"持久力+との重複可　深層の遺物の同名効果とは別物","tags":["スタミナ","攻撃連続","近接","リゲイン"],"occurrence":"通常のみ","sortOrder":5,"category":"能力値"},{"name":"最大HP上昇（深層遺物）","amount":"条件のない固定値増加計算後のHP最大値の10％増加","calc":"加算","stackable":true,"target":"最大HP","conditional":false,"condition":"-","importance":10,"note":"「最大HP上昇」「最大FP上昇」「最大スタミナ上昇」について 同名の通常の遺物効果とは別物。 上昇量は、通常の遺物効果は固定値だが、深層の遺物効果は最大値に対する割合。 通常の遺物効果と深層の遺物効果を同時に付けた場合、通常の遺物効果で上昇した最大値に対する割合で計算される。 通常の遺物効果は重ね掛け不可だが、深層の遺物効果のほうは重ね掛け可能。","tags":["HP","生存"],"occurrence":"深層のみ","sortOrder":6,"category":"能力値"},{"name":"最大FP上昇（深層遺物）","amount":"条件のない固定値増加計算後のFP最大値の15％増加","calc":"加算","stackable":true,"target":"最大FP","conditional":false,"condition":"-","importance":10,"note":"「最大HP上昇」「最大FP上昇」「最大スタミナ上昇」について 同名の通常の遺物効果とは別物。 上昇量は、通常の遺物効果は固定値だが、深層の遺物効果は最大値に対する割合。 通常の遺物効果と深層の遺物効果を同時に付けた場合、通常の遺物効果で上昇した最大値に対する割合で計算される。 通常の遺物効果は重ね掛け不可だが、深層の遺物効果のほうは重ね掛け可能。","tags":["FP","魔術","祈祷","隠者","レディ","復讐者","葬儀屋","戦技"],"occurrence":"深層のみ","sortOrder":7,"category":"能力値"},{"name":"最大スタミナ上昇（深層遺物）","amount":"条件のない固定値増加計算後のスタミナ最大値12％増加","calc":"加算","stackable":true,"target":"最大スタミナ","conditional":false,"condition":"-","importance":10,"note":"「最大HP上昇」「最大FP上昇」「最大スタミナ上昇」について 同名の通常の遺物効果とは別物。 上昇量は、通常の遺物効果は固定値だが、深層の遺物効果は最大値に対する割合。 通常の遺物効果と深層の遺物効果を同時に付けた場合、通常の遺物効果で上昇した最大値に対する割合で計算される。 通常の遺物効果は重ね掛け不可だが、深層の遺物効果のほうは重ね掛け可能。","tags":["スタミナ","攻撃連続","近接","リゲイン"],"occurrence":"深層のみ","sortOrder":8,"category":"能力値"},{"name":"生命力+1","amount":"最大HP+20","calc":"加算","stackable":true,"target":"最大HP","conditional":false,"condition":"-","importance":6,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["HP","生存"],"occurrence":"通常のみ","sortOrder":9,"category":"能力値"},{"name":"生命力+2","amount":"最大HP+40","calc":"加算","stackable":true,"target":"最大HP","conditional":false,"condition":"-","importance":8,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["HP","生存"],"occurrence":"通常のみ","sortOrder":10,"category":"能力値"},{"name":"生命力+3","amount":"最大HP+60","calc":"加算","stackable":true,"target":"最大HP","conditional":false,"condition":"-","importance":10,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["HP","生存"],"occurrence":"通常のみ","sortOrder":11,"category":"能力値"},{"name":"精神力+1","amount":"最大FP+5","calc":"加算","stackable":true,"target":"最大FP","conditional":false,"condition":"-","importance":6,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["FP","魔術","祈祷","戦技","隠者","レディ","復讐者","葬儀屋"],"occurrence":"通常のみ","sortOrder":12,"category":"能力値"},{"name":"精神力+2","amount":"最大FP+10","calc":"加算","stackable":true,"target":"最大FP","conditional":false,"condition":"-","importance":7,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["FP","魔術","祈祷","戦技","隠者","レディ","復讐者","葬儀屋"],"occurrence":"通常のみ","sortOrder":13,"category":"能力値"},{"name":"精神力+3","amount":"最大FP+15","calc":"加算","stackable":true,"target":"最大FP","conditional":false,"condition":"-","importance":8,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["FP","魔術","祈祷","戦技","隠者","レディ","復讐者","葬儀屋"],"occurrence":"通常のみ","sortOrder":14,"category":"能力値"},{"name":"持久力+1","amount":"最大スタミナ+2","calc":"加算","stackable":true,"target":"最大スタミナ","conditional":false,"condition":"-","importance":3,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["スタミナ","攻撃連続","近接","リゲイン"],"occurrence":"通常のみ","sortOrder":15,"category":"能力値"},{"name":"持久力+2","amount":"最大スタミナ+4","calc":"加算","stackable":true,"target":"最大スタミナ","conditional":false,"condition":"-","importance":4,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["スタミナ","攻撃連続","近接","リゲイン"],"occurrence":"通常のみ","sortOrder":16,"category":"能力値"},{"name":"持久力+3","amount":"最大スタミナ+6","calc":"加算","stackable":true,"target":"最大スタミナ","conditional":false,"condition":"-","importance":6,"note":"増加量はキャラクターやレベルを問わず固定値","tags":["スタミナ","攻撃連続","近接","リゲイン"],"occurrence":"通常のみ","sortOrder":17,"category":"能力値"},{"name":"筋力+1","amount":null,"calc":"加算","stackable":true,"target":"筋力","conditional":false,"condition":"-","importance":1,"note":null,"tags":["筋力","無頼漢","追跡者","葬儀屋"],"occurrence":"通常のみ","sortOrder":18,"category":"能力値"},{"name":"筋力+2","amount":null,"calc":"加算","stackable":true,"target":"筋力","conditional":false,"condition":"-","importance":2,"note":null,"tags":["筋力","無頼漢","追跡者","葬儀屋"],"occurrence":"通常のみ","sortOrder":19,"category":"能力値"},{"name":"筋力+3","amount":null,"calc":"加算","stackable":true,"target":"筋力","conditional":false,"condition":"-","importance":3,"note":null,"tags":["筋力","無頼漢","追跡者","葬儀屋"],"occurrence":"通常のみ","sortOrder":20,"category":"能力値"},{"name":"技量+1","amount":null,"calc":"加算","stackable":true,"target":"技量","conditional":false,"condition":"-","importance":1,"note":null,"tags":["技量","レディ","鉄の目","神秘"],"occurrence":"通常のみ","sortOrder":21,"category":"能力値"},{"name":"技量+2","amount":null,"calc":"加算","stackable":true,"target":"技量","conditional":false,"condition":"-","importance":2,"note":null,"tags":["技量","レディ","鉄の目","神秘"],"occurrence":"通常のみ","sortOrder":22,"category":"能力値"},{"name":"技量+3","amount":null,"calc":"加算","stackable":true,"target":"技量","conditional":false,"condition":"-","importance":3,"note":null,"tags":["技量","レディ","鉄の目","神秘"],"occurrence":"通常のみ","sortOrder":23,"category":"能力値"},{"name":"知力+1","amount":null,"calc":"加算","stackable":true,"target":"知力","conditional":false,"condition":"-","importance":1,"note":null,"tags":["FP","魔術","隠者","レディ"],"occurrence":"通常のみ","sortOrder":24,"category":"能力値"},{"name":"知力+2","amount":null,"calc":"加算","stackable":true,"target":"知力","conditional":false,"condition":"-","importance":2,"note":null,"tags":["FP","魔術","隠者","レディ"],"occurrence":"通常のみ","sortOrder":25,"category":"能力値"},{"name":"知力+3","amount":null,"calc":"加算","stackable":true,"target":"知力","conditional":false,"condition":"-","importance":3,"note":null,"tags":["FP","魔術","隠者","レディ"],"occurrence":"通常のみ","sortOrder":26,"category":"能力値"},{"name":"信仰+1","amount":null,"calc":"加算","stackable":true,"target":"信仰","conditional":false,"condition":"-","importance":1,"note":"信仰+3で信仰補正武器の攻撃力が12上がる","tags":["FP","祈祷","復讐者","葬儀屋"],"occurrence":"通常のみ","sortOrder":27,"category":"能力値"},{"name":"信仰+2","amount":null,"calc":"加算","stackable":true,"target":"信仰","conditional":false,"condition":"-","importance":2,"note":null,"tags":["FP","祈祷","復讐者","葬儀屋"],"occurrence":"通常のみ","sortOrder":28,"category":"能力値"},{"name":"信仰+3","amount":null,"calc":"加算","stackable":true,"target":"信仰","conditional":false,"condition":"-","importance":3,"note":null,"tags":["FP","祈祷","復讐者","葬儀屋"],"occurrence":"通常のみ","sortOrder":29,"category":"能力値"},{"name":"神秘+1","amount":null,"calc":"加算","stackable":true,"target":"神秘","conditional":false,"condition":"-","importance":1,"note":null,"tags":["神秘","技量","近接","レディ","鉄の目"],"occurrence":"通常のみ","sortOrder":30,"category":"能力値"},{"name":"神秘+2","amount":null,"calc":"加算","stackable":true,"target":"神秘","conditional":false,"condition":"-","importance":2,"note":null,"tags":["神秘","技量","近接","レディ","鉄の目"],"occurrence":"通常のみ","sortOrder":31,"category":"能力値"},{"name":"神秘+3","amount":null,"calc":"加算","stackable":true,"target":"神秘","conditional":false,"condition":"-","importance":3,"note":null,"tags":["神秘","技量","近接","レディ","鉄の目"],"occurrence":"通常のみ","sortOrder":32,"category":"能力値"},{"name":"強靭度+1","amount":"強靭+5%","calc":"加算","stackable":true,"target":"強靭度","conditional":false,"condition":"-","importance":1,"note":null,"tags":["強靭","筋力","近接","無頼漢","追跡者","葬儀屋","執行者"],"occurrence":"両方あり","sortOrder":33,"category":"能力値"},{"name":"強靭度+2","amount":"強靭+10%","calc":"加算","stackable":true,"target":"強靭度","conditional":false,"condition":"-","importance":2,"note":null,"tags":["強靭","筋力","近接","無頼漢","追跡者","葬儀屋","執行者"],"occurrence":"両方あり","sortOrder":34,"category":"能力値"},{"name":"強靭度+3","amount":"強靭+15%","calc":"加算","stackable":true,"target":"強靭度","conditional":false,"condition":"-","importance":3,"note":null,"tags":["強靭","筋力","近接","無頼漢","追跡者","葬儀屋","執行者"],"occurrence":"両方あり","sortOrder":35,"category":"能力値"},{"name":"魔術師塔の仕掛けが解除される度、最大FP上昇","amount":"1か所につき最大FP+18%","calc":"乗算","stackable":false,"target":"最大FP","conditional":true,"condition":"魔術師塔が解除される度","importance":10,"note":"毎回乗算,永続","tags":["FP","魔術","戦技","祈祷","隠者","レディ","復讐者","葬儀屋"],"occurrence":"通常のみ","sortOrder":36,"category":"能力値"},{"name":"小砦の強敵を倒す度、取得ルーン増加、発見力上昇","amount":"強敵を倒す度、取得ルーン+5.5%","calc":"乗算","stackable":false,"target":"取得ルーン,発見力","conditional":true,"condition":"小砦の強敵を倒す度","importance":6,"note":null,"tags":["発見力","復讐者","葬儀屋","学者"],"occurrence":"深層のみ","sortOrder":37,"category":"能力値"},{"name":"大教会の強敵を倒す度、最大HP上昇","amount":"強敵を倒す度、最大HP+5%","calc":"乗算","stackable":false,"target":"最大HP","conditional":true,"condition":"大教会の強敵を倒す度","importance":10,"note":null,"tags":["HP","生存"],"occurrence":"深層のみ","sortOrder":38,"category":"能力値"},{"name":"大野営地の強敵を倒す度、最大スタミナ上昇","amount":"強敵を倒す度、最大スタミナ+7.5%","calc":"乗算","stackable":false,"target":"最大スタミナ","conditional":true,"condition":"大野営地の強敵を倒す度","importance":8,"note":null,"tags":["スタミナ","攻撃連続","近接","リゲイン"],"occurrence":"深層のみ","sortOrder":39,"category":"能力値"},{"name":"遺跡の強敵を倒す度、神秘上昇","amount":"強敵を倒すたび神秘+4","calc":"加算","stackable":false,"target":"神秘","conditional":true,"condition":"遺跡の強敵を倒す度","importance":7,"note":null,"tags":["神秘","技量","近接","レディ","鉄の目","学者"],"occurrence":"深層のみ","sortOrder":40,"category":"能力値"},{"name":"物理攻撃力上昇","amount":"物理攻撃力+4%","calc":"乗算","stackable":true,"target":"物理攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["物理攻撃","妖刀","近接"],"occurrence":"両方あり","sortOrder":41,"category":"攻撃力"},{"name":"物理攻撃力上昇+1","amount":"物理攻撃力+5%","calc":"乗算","stackable":true,"target":"物理攻撃力","conditional":false,"condition":"-","importance":5,"note":null,"tags":["物理攻撃","妖刀","近接"],"occurrence":"両方あり","sortOrder":42,"category":"攻撃力"},{"name":"物理攻撃力上昇+2","amount":"物理攻撃力+6%","calc":"乗算","stackable":true,"target":"物理攻撃力","conditional":false,"condition":"-","importance":8,"note":null,"tags":["物理攻撃","妖刀","近接"],"occurrence":"両方あり","sortOrder":43,"category":"攻撃力"},{"name":"物理攻撃力上昇+3","amount":"物理攻撃力+10.5%","calc":"乗算","stackable":true,"target":"物理攻撃力","conditional":false,"condition":"-","importance":9,"note":null,"tags":["物理攻撃","妖刀","近接"],"occurrence":"深層のみ","sortOrder":44,"category":"攻撃力"},{"name":"物理攻撃力上昇+4","amount":"物理攻撃力+12%","calc":"乗算","stackable":true,"target":"物理攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["物理攻撃","妖刀","近接"],"occurrence":"深層のみ","sortOrder":45,"category":"攻撃力"},{"name":"属性攻撃力上昇","amount":"属性攻撃力+5%","calc":"乗算","stackable":true,"target":"属性攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["属性攻撃"],"occurrence":"深層のみ","sortOrder":46,"category":"攻撃力"},{"name":"属性攻撃力上昇+1","amount":"属性攻撃力+8%","calc":"乗算","stackable":true,"target":"属性攻撃力","conditional":false,"condition":"-","importance":8,"note":null,"tags":["属性攻撃"],"occurrence":"深層のみ","sortOrder":47,"category":"攻撃力"},{"name":"属性攻撃力上昇+2","amount":"属性攻撃力+10%","calc":"乗算","stackable":true,"target":"属性攻撃力","conditional":false,"condition":"-","importance":9,"note":null,"tags":["属性攻撃"],"occurrence":"深層のみ","sortOrder":48,"category":"攻撃力"},{"name":"魔力攻撃力上昇","amount":"魔力攻撃力+4%","calc":"乗算","stackable":true,"target":"魔力攻撃力","conditional":false,"condition":"-","importance":3,"note":null,"tags":["魔力攻撃","魔術","隠者","レディ"],"occurrence":"両方あり","sortOrder":49,"category":"攻撃力"},{"name":"魔力攻撃力上昇+1","amount":"魔力攻撃力+5%","calc":"乗算","stackable":true,"target":"魔力攻撃力","conditional":false,"condition":"-","importance":5,"note":null,"tags":["魔力攻撃","魔術","隠者","レディ"],"occurrence":"両方あり","sortOrder":50,"category":"攻撃力"},{"name":"魔力攻撃力上昇+2","amount":"魔力攻撃力+6%","calc":"乗算","stackable":true,"target":"魔力攻撃力","conditional":false,"condition":"-","importance":8,"note":null,"tags":["魔力攻撃","魔術","隠者","レディ"],"occurrence":"両方あり","sortOrder":51,"category":"攻撃力"},{"name":"魔力攻撃力上昇+3","amount":"魔力攻撃力+10%","calc":"乗算","stackable":true,"target":"魔力攻撃力","conditional":false,"condition":"-","importance":9,"note":null,"tags":["魔力攻撃","魔術","隠者","レディ"],"occurrence":"深層のみ","sortOrder":52,"category":"攻撃力"},{"name":"魔力攻撃力上昇+4","amount":"魔力攻撃力+12%","calc":"乗算","stackable":true,"target":"魔力攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["魔力攻撃","魔術","隠者","レディ"],"occurrence":"深層のみ","sortOrder":53,"category":"攻撃力"},{"name":"炎攻撃力上昇","amount":"炎攻撃力+4%","calc":"乗算","stackable":true,"target":"炎攻撃力","conditional":false,"condition":"-","importance":3,"note":null,"tags":["炎攻撃"],"occurrence":"両方あり","sortOrder":54,"category":"攻撃力"},{"name":"炎攻撃力上昇+1","amount":"炎攻撃力+5%","calc":"乗算","stackable":true,"target":"炎攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["炎攻撃"],"occurrence":"両方あり","sortOrder":55,"category":"攻撃力"},{"name":"炎攻撃力上昇+2","amount":"炎攻撃力+6%","calc":"乗算","stackable":true,"target":"炎攻撃力","conditional":false,"condition":"-","importance":8,"note":null,"tags":["炎攻撃"],"occurrence":"両方あり","sortOrder":56,"category":"攻撃力"},{"name":"炎攻撃力上昇+3","amount":"炎攻撃力+10.5%","calc":"乗算","stackable":true,"target":"炎攻撃力","conditional":false,"condition":"-","importance":9,"note":null,"tags":["炎攻撃"],"occurrence":"深層のみ","sortOrder":57,"category":"攻撃力"},{"name":"炎攻撃力上昇+4","amount":"炎攻撃力+12%","calc":"乗算","stackable":true,"target":"炎攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["炎攻撃"],"occurrence":"深層のみ","sortOrder":58,"category":"攻撃力"},{"name":"雷攻撃力上昇","amount":"雷攻撃力+4%","calc":"乗算","stackable":true,"target":"雷攻撃力","conditional":false,"condition":"-","importance":3,"note":null,"tags":["雷攻撃"],"occurrence":"両方あり","sortOrder":59,"category":"攻撃力"},{"name":"雷攻撃力上昇+1","amount":"雷攻撃力+5%","calc":"乗算","stackable":true,"target":"雷攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["雷攻撃"],"occurrence":"両方あり","sortOrder":60,"category":"攻撃力"},{"name":"雷攻撃力上昇+2","amount":"雷攻撃力+6%","calc":"乗算","stackable":true,"target":"雷攻撃力","conditional":false,"condition":"-","importance":8,"note":null,"tags":["雷攻撃"],"occurrence":"両方あり","sortOrder":61,"category":"攻撃力"},{"name":"雷攻撃力上昇+3","amount":"雷攻撃力+10.5%","calc":"乗算","stackable":true,"target":"雷攻撃力","conditional":false,"condition":"-","importance":9,"note":null,"tags":["雷攻撃"],"occurrence":"深層のみ","sortOrder":62,"category":"攻撃力"},{"name":"雷攻撃力上昇+4","amount":"雷攻撃力+12%","calc":"乗算","stackable":true,"target":"雷攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["雷攻撃"],"occurrence":"深層のみ","sortOrder":63,"category":"攻撃力"},{"name":"聖攻撃力上昇","amount":"聖攻撃力+4%","calc":"乗算","stackable":true,"target":"聖攻撃力","conditional":false,"condition":"-","importance":3,"note":null,"tags":["聖攻撃"],"occurrence":"両方あり","sortOrder":64,"category":"攻撃力"},{"name":"聖攻撃力上昇+1","amount":"聖攻撃力+5%","calc":"乗算","stackable":true,"target":"聖攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["聖攻撃"],"occurrence":"両方あり","sortOrder":65,"category":"攻撃力"},{"name":"聖攻撃力上昇+2","amount":"聖攻撃力+6%","calc":"乗算","stackable":true,"target":"聖攻撃力","conditional":false,"condition":"-","importance":8,"note":null,"tags":["聖攻撃"],"occurrence":"両方あり","sortOrder":66,"category":"攻撃力"},{"name":"聖攻撃力上昇+3","amount":"聖攻撃力+10.5%","calc":"乗算","stackable":true,"target":"聖攻撃力","conditional":false,"condition":"-","importance":9,"note":null,"tags":["聖攻撃"],"occurrence":"深層のみ","sortOrder":67,"category":"攻撃力"},{"name":"聖攻撃力上昇+4","amount":"聖攻撃力+12%","calc":"乗算","stackable":true,"target":"聖攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["聖攻撃"],"occurrence":"深層のみ","sortOrder":68,"category":"攻撃力"},{"name":"近接攻撃力上昇","amount":"近接攻撃力+5%","calc":"乗算","stackable":true,"target":"近接攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["近接"],"occurrence":"通常のみ","sortOrder":69,"category":"攻撃力"},{"name":"戦技攻撃力上昇","amount":"戦技攻撃力+15%","calc":"乗算","stackable":true,"target":"戦技攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["戦技","妖刀"],"occurrence":"通常のみ","sortOrder":70,"category":"攻撃力"},{"name":"通常攻撃の1段目強化","amount":"通常攻撃1段目+15%","calc":"乗算","stackable":true,"target":"通常攻撃の1段目","conditional":false,"condition":"-","importance":10,"note":"弓の通常攻撃も対象.\n対象外：強攻撃、タメ攻撃、ガード攻撃、大弓、クロスボウ、バリスタ","tags":["近接","弓"],"occurrence":"両方あり","sortOrder":71,"category":"攻撃力"},{"name":"致命の一撃強化","amount":"致命の一撃の攻撃力+17%","calc":"乗算","stackable":true,"target":"致命の一撃の攻撃力","conditional":false,"condition":"-","importance":5,"note":null,"tags":["致命","近接","妖刀"],"occurrence":"両方あり","sortOrder":72,"category":"攻撃力"},{"name":"致命の一撃強化+1","amount":"致命の一撃の攻撃力+24%","calc":"乗算","stackable":true,"target":"致命の一撃の攻撃力","conditional":false,"condition":"-","importance":6,"note":null,"tags":["致命","近接","妖刀"],"occurrence":"両方あり","sortOrder":73,"category":"攻撃力"},{"name":"魔術強化","amount":"魔術強化+4.0%","calc":"乗算","stackable":true,"target":"魔術強化","conditional":false,"condition":"-","importance":5,"note":null,"tags":["魔術","魔力攻撃","FP"],"occurrence":"深層のみ","sortOrder":74,"category":"攻撃力"},{"name":"魔術強化+1","amount":"魔術強化+8.0%","calc":"乗算","stackable":true,"target":"魔術強化","conditional":false,"condition":"-","importance":8,"note":null,"tags":["魔術","魔力攻撃","FP"],"occurrence":"深層のみ","sortOrder":75,"category":"攻撃力"},{"name":"魔術強化+2","amount":"魔術強化+10.0%","calc":"乗算","stackable":true,"target":"魔術強化","conditional":false,"condition":"-","importance":9,"note":null,"tags":["魔術","魔力攻撃","FP"],"occurrence":"深層のみ","sortOrder":76,"category":"攻撃力"},{"name":"祈祷強化","amount":"祈祷強化+5.0%","calc":"乗算","stackable":true,"target":"祈祷強化","conditional":false,"condition":"-","importance":5,"note":null,"tags":["祈祷","FP"],"occurrence":"深層のみ","sortOrder":77,"category":"攻撃力"},{"name":"祈祷強化+1","amount":"祈祷強化+8.5%","calc":"乗算","stackable":true,"target":"祈祷強化","conditional":false,"condition":"-","importance":8,"note":null,"tags":["祈祷","FP"],"occurrence":"深層のみ","sortOrder":78,"category":"攻撃力"},{"name":"祈祷強化+2","amount":"祈祷強化+10.0%","calc":"乗算","stackable":true,"target":"祈祷強化","conditional":false,"condition":"-","importance":9,"note":null,"tags":["祈祷","FP"],"occurrence":"深層のみ","sortOrder":79,"category":"攻撃力"},{"name":"咆哮とブレス強化","amount":"咆哮とブレス+15%","calc":"乗算","stackable":true,"target":"咆哮とブレスの攻撃力","conditional":false,"condition":"-","importance":7,"note":"隠者の混成魔法、執行者のアーツによる咆哮も対象","tags":["咆哮","ブレス","祈祷","戦技"],"occurrence":"通常のみ","sortOrder":80,"category":"攻撃力"},{"name":"両手持ちの、体勢を崩す力上昇","amount":"体勢を崩す力+5%","calc":"乗算","stackable":true,"target":"体勢を崩す力","conditional":true,"condition":"両手持ち時","importance":4,"note":"射撃・魔術・祈祷全般無効。両手持ち操作で二刀持ちになる武器には無効。【執行者】スキルの「妖刀」にも有効だが、弾きには無効","tags":["体制崩し","筋力","妖刀"],"occurrence":"通常のみ","sortOrder":81,"category":"攻撃力"},{"name":"二刀持ちの、体勢を崩す力上昇","amount":"体勢を崩す力+5%","calc":"乗算","stackable":true,"target":"体勢を崩す力","conditional":true,"condition":"二刀持ち時","importance":4,"note":"射撃・魔術・祈祷全般無効。両手持ち操作で二刀持ちになる武器にも有効","tags":["体制崩し","筋力","二刀"],"occurrence":"通常のみ","sortOrder":82,"category":"攻撃力"},{"name":"武器の持ち替え時、物理攻撃力上昇","amount":"物理攻撃力+10%","calc":"乗算","stackable":false,"target":"物理攻撃力","conditional":true,"condition":"武器持ち替え時","importance":7,"note":"武器の持ち替えから10秒。【執行者】スキル「妖刀」は持ち替えに該当しない","tags":["物理攻撃","近接","弓"],"occurrence":"通常のみ","sortOrder":83,"category":"攻撃力"},{"name":"属性攻撃力が付加された時、属性攻撃力上昇","amount":"属性攻撃力+10%","calc":"乗算","stackable":true,"target":"属性攻撃力","conditional":true,"condition":"属性攻撃力が付加された時","importance":8,"note":"武器、エンチャント、戦技、道具、アーツが対象。エンチャント以外の魔術・祈祷は対象外","tags":["属性攻撃","近接","脂"],"occurrence":"通常のみ","sortOrder":84,"category":"攻撃力"},{"name":"攻撃を受けると攻撃力上昇","amount":"攻撃力+15%（10秒）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"攻撃を受けた時","importance":6,"note":"属性攻撃をガードした時の貫通ダメージでも発動。自傷ダメージや0以下の被ダメは発動しない。「夜巫女の霧」は他者からの攻撃扱いなので自己誘発可能","tags":["被ダメージ","近接","リゲイン"],"occurrence":"通常のみ","sortOrder":85,"category":"攻撃力"},{"name":"状態異常ゲージがある時、徐々に攻撃力上昇","amount":"1スタックごとに攻撃力+3.8%（最大10スタック,最大約45%）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"状態異常ゲージがある時","importance":7,"note":"最初に状態異常ゲージが出た瞬間、スタックを1にしつつタイマーを発動。以降、20秒ごとにゲージを確認し、ゲージがあればスタック数が1増加、なければ0になる","tags":["近接","神秘","状態異常"],"occurrence":"通常のみ","sortOrder":86,"category":"攻撃力"},{"name":"封牢の囚を倒す度、攻撃力上昇","amount":"封牢の囚1体につき攻撃力+5%（永続）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"封牢の囚を倒す度","importance":10,"note":"魔術・祈祷・アイテムにも効果あり（杖の魔術補正・聖印の祈祷補正には反映されない）","tags":["封牢"],"occurrence":"通常のみ","sortOrder":87,"category":"攻撃力"},{"name":"夜の侵入者を倒す度、攻撃力上昇","amount":"災域の罪人1体につき攻撃力+7%（永続）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"夜の侵入者を倒す度","importance":10,"note":"魔術・祈祷・アイテムにも効果あり（杖の魔術補正・聖印の祈祷補正には反映されない）","tags":[],"occurrence":"通常のみ","sortOrder":88,"category":"攻撃力"},{"name":"ガードカウンター強化","amount":"ガードカウンターの攻撃力+17%","calc":"乗算","stackable":true,"target":"ガードカウンターの攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["ガードカウンター","ガード"],"occurrence":"両方あり","sortOrder":89,"category":"攻撃力"},{"name":"ガードカウンター強化+1","amount":"ガードカウンター強化+25%","calc":"乗算","stackable":true,"target":"ガードカウンターの攻撃力","conditional":false,"condition":"-","importance":6,"note":null,"tags":["ガードカウンター","ガード"],"occurrence":"深層のみ","sortOrder":90,"category":"攻撃力"},{"name":"ガードカウンター強化+2","amount":"ガードカウンター強化+29%","calc":"乗算","stackable":true,"target":"ガードカウンターの攻撃力","conditional":false,"condition":"-","importance":9,"note":null,"tags":["ガードカウンター","ガード"],"occurrence":"深層のみ","sortOrder":91,"category":"攻撃力"},{"name":"ガードカウンターに、自身の現在HPの一部を加える","amount":"最大HPの5%をガードカウンターのダメージに追加","calc":"乗算","stackable":false,"target":"ガードカウンターの攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["ガードカウンター","ガード"],"occurrence":"両方あり","sortOrder":92,"category":"攻撃力"},{"name":"脂アイテム使用時、追加で物理攻撃力上昇","amount":"物理攻撃力+10%（約30秒）","calc":"乗算","stackable":false,"target":"物理攻撃力","conditional":true,"condition":"脂アイテム使用時","importance":7,"note":"キャラクター自体に物理攻撃力上昇（魔術・祈祷には適用されない）のバフが掛かる。脂のエンチャントとは別の独立したバフなので、武器を切り替えて脂の効果が切れても継続する。脂アイテムであれば盾脂でも発動する。効果時間の長い竜傷脂・盾脂では遺物効果の方が先に切れる","tags":["脂","アイテム","物理攻撃"],"occurrence":"両方あり","sortOrder":93,"category":"攻撃力"},{"name":"脂アイテム使用時、追加で物理攻撃力上昇+1","amount":"物理攻撃力+17%（約30秒）","calc":"乗算","stackable":false,"target":"物理攻撃力","conditional":true,"condition":"脂アイテム使用時","importance":8,"note":null,"tags":["脂","アイテム","物理攻撃"],"occurrence":"深層のみ","sortOrder":94,"category":"攻撃力"},{"name":"脂アイテム使用時、追加で物理攻撃力上昇+2","amount":"物理攻撃力+20%（約30秒）","calc":"乗算","stackable":false,"target":"物理攻撃力","conditional":true,"condition":"脂アイテム使用時","importance":9,"note":null,"tags":["脂","アイテム","物理攻撃"],"occurrence":"深層のみ","sortOrder":95,"category":"攻撃力"},{"name":"投擲壺の攻撃力上昇","amount":"投擲壺の攻撃力+約15%","calc":"乗算","stackable":true,"target":"投擲壺の攻撃力","conditional":false,"condition":"-","importance":8,"note":"対象は毒壺、腐敗壺、眠り壺、誘い壺、獣誘いの壺以外の投擲壺","tags":["壺","アイテム"],"occurrence":"両方あり","sortOrder":96,"category":"攻撃力"},{"name":"投擲壺の攻撃力上昇+1","amount":"投擲壺の攻撃力+30.0%","calc":"乗算","stackable":true,"target":"投擲壺の攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["壺","アイテム"],"occurrence":"深層のみ","sortOrder":97,"category":"攻撃力"},{"name":"投擲ナイフの攻撃力上昇","amount":"投擲ナイフの攻撃力+14%","calc":"乗算","stackable":true,"target":"投擲ナイフの攻撃力","conditional":false,"condition":"-","importance":8,"note":"対象は骨の毒投げ矢、結晶投げ矢、スローイングダガー、ククリ、扇投暗器","tags":["ナイフ","アイテム"],"occurrence":"両方あり","sortOrder":98,"category":"攻撃力"},{"name":"投擲ナイフの攻撃力上昇+1","amount":"投擲ナイフの攻撃力+30.0%","calc":"乗算","stackable":true,"target":"投擲ナイフの攻撃力","conditional":false,"condition":"-","importance":10,"note":null,"tags":["ナイフ","アイテム"],"occurrence":"深層のみ","sortOrder":99,"category":"攻撃力"},{"name":"輝石、重力石アイテムの攻撃力上昇","amount":"輝石・重力石アイテムの攻撃力+15%","calc":"乗算","stackable":true,"target":"輝石、重力石アイテムの攻撃力","conditional":false,"condition":"-","importance":3,"note":"対象は屑輝石、大きな屑輝石、カッコウの輝石、扇の重力石、塊の重力石","tags":["石","アイテム"],"occurrence":"両方あり","sortOrder":100,"category":"攻撃力"},{"name":"輝石、重力石アイテムの攻撃力上昇+1","amount":"輝石、重力石アイテムの攻撃力+30.0%","calc":"乗算","stackable":true,"target":"輝石、重力石アイテムの攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["石","アイテム"],"occurrence":"深層のみ","sortOrder":101,"category":"攻撃力"},{"name":"調香術強化","amount":"火花の香りの攻撃力+14%","calc":"乗算","stackable":true,"target":"火花の香りの攻撃力","conditional":false,"condition":"-","importance":1,"note":"対象は火花の香りのみ","tags":["調香術","火花の香り","アイテム"],"occurrence":"両方あり","sortOrder":102,"category":"攻撃力"},{"name":"調香術強化+1","amount":"火花の香りの攻撃力+30.0%","calc":"乗算","stackable":true,"target":"火花の香りの攻撃力","conditional":false,"condition":"-","importance":4,"note":null,"tags":["調香術","火花の香り","アイテム"],"occurrence":"深層のみ","sortOrder":103,"category":"攻撃力"},{"name":"スキルクールタイム軽減+1","amount":"スキルクールタイム-約5%","calc":"乗算","stackable":true,"target":"スキルクールタイム","conditional":false,"condition":"-","importance":4,"note":"クールタイムの基本値はキャラクターによって異なる。","tags":["スキル","スキルリキャスト"],"occurrence":"通常のみ","sortOrder":104,"category":"スキル/アーツ"},{"name":"スキルクールタイム軽減+2","amount":"スキルクールタイム-約7.5%","calc":"乗算","stackable":true,"target":"スキルクールタイム","conditional":false,"condition":"-","importance":5,"note":"クールタイムの基本値はキャラクターによって異なる。","tags":["スキル","スキルリキャスト"],"occurrence":"通常のみ","sortOrder":105,"category":"スキル/アーツ"},{"name":"スキルクールタイム軽減+3","amount":"スキルクールタイム-約10%","calc":"乗算","stackable":true,"target":"スキルクールタイム","conditional":false,"condition":"-","importance":6,"note":"クールタイムの基本値はキャラクターによって異なる。","tags":["スキル","スキルリキャスト"],"occurrence":"通常のみ","sortOrder":106,"category":"スキル/アーツ"},{"name":"アーツゲージ自然蓄積+1","amount":"毎秒のアーツゲージ自然蓄積量+約5%","calc":"乗算","stackable":true,"target":"アーツゲージ自然蓄積量","conditional":false,"condition":"-","importance":7,"note":"※1参照.敵対峙時に自然回復する蓄積量が増加する。遺物効果なしでの基本所要時間は約335秒。","tags":["アーツ"],"occurrence":"通常のみ","sortOrder":107,"category":"スキル/アーツ"},{"name":"アーツゲージ自然蓄積+2","amount":"毎秒のアーツゲージ自然蓄積量+約7.5%","calc":"乗算","stackable":true,"target":"アーツゲージ自然蓄積量","conditional":false,"condition":"-","importance":8,"note":"敵対峙時に自然回復する蓄積量が増加する。遺物効果なしでの基本所要時間は約335秒。","tags":["アーツ"],"occurrence":"通常のみ","sortOrder":108,"category":"スキル/アーツ"},{"name":"アーツゲージ自然蓄積+3","amount":"毎秒のアーツゲージ自然蓄積量+約10%","calc":"乗算","stackable":true,"target":"アーツゲージ自然蓄積量","conditional":false,"condition":"-","importance":9,"note":"敵対峙時に自然回復する蓄積量が増加する。遺物効果なしでの基本所要時間は約335秒。","tags":["アーツ"],"occurrence":"通常のみ","sortOrder":109,"category":"スキル/アーツ"},{"name":"敵を倒した時、アーツゲージ増加","amount":"敵撃破時のアーツゲージ+約5%","calc":"乗算","stackable":false,"target":"アーツゲージ","conditional":true,"condition":"敵を倒した時","importance":5,"note":"1体当たり自然回復で約16.75秒短縮相当。+1とは重ね掛け可能。クールタイムはなく、複数の敵を倒した場合もそれぞれの分だけ発動する。自分以外が倒した敵にも有効","tags":["敵を倒した時","アーツ"],"occurrence":"両方あり","sortOrder":110,"category":"スキル/アーツ"},{"name":"敵を倒した時、アーツゲージ増加+1","amount":"敵撃破時のアーツゲージ+約6.5%","calc":"乗算","stackable":false,"target":"アーツゲージ","conditional":true,"condition":"敵を倒した時","importance":8,"note":"無印とは重ね掛け可能。クールタイムはなく、複数の敵を倒した場合もそれぞれの分だけ発動する。自分以外が倒した敵にも有効","tags":["敵を倒した時","アーツ"],"occurrence":"深層のみ","sortOrder":111,"category":"スキル/アーツ"},{"name":"致命の一撃で、アーツゲージ増加","amount":"アーツゲージ+約5%","calc":"乗算","stackable":false,"target":"アーツゲージ","conditional":true,"condition":"致命の一撃時","importance":3,"note":"1回あたり自然回復で約16.75秒短縮相当。+1とは重ね掛け可能。致命の一撃モーション開始時に固定5%加算され、その後、致命の一撃による通常のアーツゲージ蓄積が入る","tags":["致命","アーツ","妖刀","近接"],"occurrence":"両方あり","sortOrder":112,"category":"スキル/アーツ"},{"name":"致命の一撃で、アーツゲージ増加+1","amount":"アーツゲージ+約6.5%","calc":"乗算","stackable":false,"target":"アーツゲージ","conditional":true,"condition":"致命の一撃時","importance":4,"note":"無印とは重ね掛け可能。致命の一撃モーション開始時に固定5%加算され、その後、致命の一撃による通常のアーツゲージ蓄積が入る","tags":["致命","アーツ","妖刀","近接"],"occurrence":"深層のみ","sortOrder":113,"category":"スキル/アーツ"},{"name":"ガード成功時、アーツゲージ増加","amount":"アーツゲージ+約1%","calc":"乗算","stackable":false,"target":"アーツゲージ","conditional":true,"condition":"ガード成功時","importance":7,"note":"1回あたり自然回復で約3.35秒短縮相当。+1とは重ね掛け可能。クールタイムはなく、連続攻撃をガードした場合もそれぞれの分だけ発動する。【執行者】スキルの弾きでも発動するが、ガードを崩された場合は発動しない","tags":["ガード","アーツ","守護者"],"occurrence":"両方あり","sortOrder":114,"category":"スキル/アーツ"},{"name":"ガード成功時、アーツゲージ増加+1","amount":"アーツゲージ+約1.5%","calc":"乗算","stackable":false,"target":"アーツゲージ","conditional":true,"condition":"ガード成功時","importance":8,"note":"無印とは重ね掛け可能。クールタイムはなく、連続攻撃をガードした場合もそれぞれの分だけ発動する。【執行者】スキルの弾きでも発動するが、ガードを崩された場合は発動しない","tags":["ガード","アーツ","守護者"],"occurrence":"深層のみ","sortOrder":115,"category":"スキル/アーツ"},{"name":"魔術/祈祷、効果時間延長","amount":"効果時間+50%","calc":"加算","stackable":false,"target":"魔術/祈祷、効果時間","conditional":false,"condition":"-","importance":2,"note":"付帯効果や潜在する力の同効果と重複可(加算式)","tags":["魔術","祈祷","FP"],"occurrence":"通常のみ","sortOrder":116,"category":"魔術/祈祷"},{"name":"輝剣の魔術を強化","amount":"輝剣の魔術を強化+12.0%","calc":"乗算","stackable":true,"target":"輝剣の魔術を強化","conditional":false,"condition":"-","importance":6,"note":null,"tags":["魔術","FP","輝剣","魔力攻撃"],"occurrence":"両方あり","sortOrder":117,"category":"魔術/祈祷"},{"name":"石掘りの魔術を強化","amount":"石掘りの魔術を強化+12.0%","calc":"乗算","stackable":true,"target":"石掘りの魔術を強化","conditional":false,"condition":"-","importance":2,"note":null,"tags":["魔術","FP","魔力攻撃","石堀"],"occurrence":"両方あり","sortOrder":118,"category":"魔術/祈祷"},{"name":"カーリアの剣の魔術を強化","amount":"カーリアの剣の魔術を強化+12.0%","calc":"乗算","stackable":true,"target":"カーリアの剣の魔術を強化","conditional":false,"condition":"-","importance":10,"note":null,"tags":["魔術","FP","魔力攻撃","カーリア"],"occurrence":"両方あり","sortOrder":119,"category":"魔術/祈祷"},{"name":"不可視の魔術を強化","amount":"不可視の魔術を強化+12.0%","calc":"乗算","stackable":true,"target":"不可視の魔術を強化","conditional":false,"condition":"-","importance":6,"note":null,"tags":["魔術","FP","魔力攻撃","不可視の魔術"],"occurrence":"両方あり","sortOrder":120,"category":"魔術/祈祷"},{"name":"結晶人の魔術を強化","amount":"結晶人の魔術を強化+12.0%","calc":"乗算","stackable":true,"target":"結晶人の魔術を強化","conditional":false,"condition":"-","importance":10,"note":null,"tags":["魔術","FP","魔力攻撃","結晶"],"occurrence":"両方あり","sortOrder":121,"category":"魔術/祈祷"},{"name":"重力の魔術を強化","amount":"重力の魔術を強化+12.0%","calc":"乗算","stackable":true,"target":"重力の魔術を強化","conditional":false,"condition":"-","importance":6,"note":null,"tags":["魔術","FP","魔力攻撃","重力"],"occurrence":"両方あり","sortOrder":122,"category":"魔術/祈祷"},{"name":"茨の魔術を強化","amount":"茨の魔術を強化+12.0%","calc":"乗算","stackable":true,"target":"茨の魔術を強化","conditional":false,"condition":"-","importance":2,"note":null,"tags":["魔術","FP","茨","神秘","出血","出血耐性"],"occurrence":"両方あり","sortOrder":123,"category":"魔術/祈祷"},{"name":"黄金律原理主義の祈祷を強化","amount":"黄金律原理主義の祈祷を強化+12.0%","calc":"乗算","stackable":true,"target":"黄金律原理主義の祈祷を強化","conditional":false,"condition":"-","importance":10,"note":null,"tags":["祈祷","FP","聖攻撃","黄金律"],"occurrence":"両方あり","sortOrder":124,"category":"魔術/祈祷"},{"name":"王都古竜信仰の祈祷を強化","amount":"王都古竜信仰の祈祷を強化+12.0%","calc":"乗算","stackable":true,"target":"王都古竜信仰の祈祷を強化","conditional":false,"condition":"-","importance":10,"note":null,"tags":["祈祷","FP","雷攻撃","王都古竜"],"occurrence":"両方あり","sortOrder":125,"category":"魔術/祈祷"},{"name":"巨人の火の祈祷を強化","amount":"巨人の火の祈祷を強化+12.0%","calc":"乗算","stackable":true,"target":"巨人の火の祈祷を強化","conditional":false,"condition":"-","importance":10,"note":null,"tags":["祈祷","FP","炎攻撃","巨人の火"],"occurrence":"両方あり","sortOrder":126,"category":"魔術/祈祷"},{"name":"神狩りの祈祷を強化","amount":"神狩りの祈祷を強化+12.0%","calc":"乗算","stackable":true,"target":"神狩りの祈祷を強化","conditional":false,"condition":"-","importance":3,"note":null,"tags":["祈祷","FP","炎攻撃","神狩り"],"occurrence":"両方あり","sortOrder":127,"category":"魔術/祈祷"},{"name":"獣の祈祷を強化","amount":"獣の祈祷を強化+12.0%","calc":"乗算","stackable":true,"target":"獣の祈祷を強化","conditional":false,"condition":"-","importance":10,"note":null,"tags":["祈祷","FP","物理攻撃","獣爪"],"occurrence":"両方あり","sortOrder":128,"category":"魔術/祈祷"},{"name":"狂い火の祈祷を強化","amount":"狂い火の祈祷を強化+12.0%","calc":"乗算","stackable":true,"target":"狂い火の祈祷を強化","conditional":false,"condition":"-","importance":10,"note":null,"tags":["祈祷","FP","炎攻撃","神秘","発狂","発狂耐性"],"occurrence":"両方あり","sortOrder":129,"category":"魔術/祈祷"},{"name":"竜餐の祈祷を強化","amount":"竜餐の祈祷を強化+12.0%","calc":"乗算","stackable":true,"target":"竜餐の祈祷を強化","conditional":false,"condition":"-","importance":3,"note":null,"tags":["祈祷","FP","物理攻撃","魔力攻撃","竜餐"],"occurrence":"両方あり","sortOrder":130,"category":"魔術/祈祷"},{"name":"物理カット率上昇","amount":"物理属性カット率+8%","calc":"乗算","stackable":true,"target":"物理カット率","conditional":false,"condition":"-","importance":1,"note":null,"tags":["カット","物理カット"],"occurrence":"通常のみ","sortOrder":131,"category":"カット率"},{"name":"物理カット率上昇+1","amount":"物理属性カット率+10%","calc":"乗算","stackable":true,"target":"物理カット率","conditional":false,"condition":"-","importance":2,"note":null,"tags":["カット","物理カット"],"occurrence":"深層のみ","sortOrder":132,"category":"カット率"},{"name":"物理カット率上昇+2","amount":"物理属性カット率+13%","calc":"乗算","stackable":true,"target":"物理カット率","conditional":false,"condition":"-","importance":3,"note":null,"tags":["カット","物理カット"],"occurrence":"深層のみ","sortOrder":133,"category":"カット率"},{"name":"属性カット率上昇","amount":"属性カット率+7%","calc":"乗算","stackable":true,"target":"属性カット率","conditional":false,"condition":"-","importance":1,"note":null,"tags":["カット","属性カット"],"occurrence":"両方あり","sortOrder":134,"category":"カット率"},{"name":"属性カット率上昇+1","amount":"属性カット率+12%","calc":"乗算","stackable":true,"target":"属性カット率","conditional":false,"condition":"-","importance":2,"note":null,"tags":["カット","属性カット"],"occurrence":"深層のみ","sortOrder":135,"category":"カット率"},{"name":"属性カット率上昇+2","amount":"属性カット率+14%","calc":"乗算","stackable":true,"target":"属性カット率","conditional":false,"condition":"-","importance":3,"note":null,"tags":["カット","属性カット"],"occurrence":"深層のみ","sortOrder":136,"category":"カット率"},{"name":"魔力カット率上昇","amount":"魔力属性カット率+10%","calc":"乗算","stackable":true,"target":"魔力カット率","conditional":false,"condition":"-","importance":1,"note":null,"tags":["カット","魔力カット","グノスター","マリス"],"occurrence":"両方あり","sortOrder":137,"category":"カット率"},{"name":"魔力カット率上昇+1","amount":"魔力属性カット率+16%","calc":"乗算","stackable":true,"target":"魔力カット率","conditional":false,"condition":"-","importance":2,"note":null,"tags":["カット","魔力カット","グノスター","マリス"],"occurrence":"深層のみ","sortOrder":138,"category":"カット率"},{"name":"魔力カット率上昇+2","amount":"魔力属性カット率+18%","calc":"乗算","stackable":true,"target":"魔力カット率","conditional":false,"condition":"-","importance":3,"note":null,"tags":["カット","魔力カット","グノスター","マリス"],"occurrence":"深層のみ","sortOrder":139,"category":"カット率"},{"name":"炎カット率上昇","amount":"炎属性カット率+10%","calc":"乗算","stackable":true,"target":"炎カット率","conditional":false,"condition":"-","importance":1,"note":null,"tags":["カット","炎カット","グラディウス"],"occurrence":"両方あり","sortOrder":140,"category":"カット率"},{"name":"炎カット率上昇+1","amount":"炎属性カット率+16%","calc":"乗算","stackable":true,"target":"炎カット率","conditional":false,"condition":"-","importance":2,"note":null,"tags":["カット","炎カット","グラディウス"],"occurrence":"深層のみ","sortOrder":141,"category":"カット率"},{"name":"炎カット率上昇+2","amount":"炎属性カット率+18%","calc":"乗算","stackable":true,"target":"炎カット率","conditional":false,"condition":"-","importance":3,"note":null,"tags":["カット","炎カット","グラディウス"],"occurrence":"深層のみ","sortOrder":142,"category":"カット率"},{"name":"雷カット率上昇","amount":"雷属性カット率+10%","calc":"乗算","stackable":true,"target":"雷カット率","conditional":false,"condition":"-","importance":1,"note":null,"tags":["カット","雷カット","フルゴール"],"occurrence":"両方あり","sortOrder":143,"category":"カット率"},{"name":"雷カット率上昇+1","amount":"雷属性カット率+16%","calc":"乗算","stackable":true,"target":"雷カット率","conditional":false,"condition":"-","importance":2,"note":null,"tags":["カット","雷カット","フルゴール"],"occurrence":"深層のみ","sortOrder":144,"category":"カット率"},{"name":"雷カット率上昇+2","amount":"雷属性カット率+18%","calc":"乗算","stackable":true,"target":"雷カット率","conditional":false,"condition":"-","importance":3,"note":null,"tags":["カット","雷カット","フルゴール"],"occurrence":"深層のみ","sortOrder":145,"category":"カット率"},{"name":"聖カット率上昇","amount":"聖属性カット率+10%","calc":"乗算","stackable":true,"target":"聖カット率","conditional":false,"condition":"-","importance":1,"note":null,"tags":["カット","聖カット","リブラ"],"occurrence":"両方あり","sortOrder":146,"category":"カット率"},{"name":"聖カット率上昇+1","amount":"聖属性カット率+16%","calc":"乗算","stackable":true,"target":"聖カット率","conditional":false,"condition":"-","importance":2,"note":null,"tags":["カット","聖カット","リブラ"],"occurrence":"深層のみ","sortOrder":147,"category":"カット率"},{"name":"聖カット率上昇+2","amount":"聖属性カット率+18%","calc":"乗算","stackable":true,"target":"聖カット率","conditional":false,"condition":"-","importance":3,"note":null,"tags":["カット","聖カット","リブラ"],"occurrence":"深層のみ","sortOrder":148,"category":"カット率"},{"name":"HP低下時、カット率上昇","amount":"全属性カット率+15%","calc":"乗算","stackable":true,"target":"全属性カット率","conditional":true,"condition":"HP低下時","importance":4,"note":"特殊効果には「物理カット率上昇」と出るが、実際には全属性のカット率が上昇.HP40%未満の状態でのみ発動.HP40%未満である限り永続","tags":["低下時","カット"],"occurrence":"両方あり","sortOrder":149,"category":"カット率"},{"name":"ダメージで吹き飛ばされた時、強靭度とカット率上昇","amount":"全属性カット率+20%,強靭度+20%(20秒)","calc":"カット率：乗算\n強靭度：加算","stackable":false,"target":"全属性カット率,強靭度","conditional":true,"condition":"ダメージで吹き飛ばされた時","importance":4,"note":"ダメージの有無に関わらず盾受け時の吹き飛びでは発動しない.吹き飛ばし効果のある攻撃を受けても、戦技「我慢」などを使用して吹き飛ばなかった場合は効果が発動しない.無頼漢のスキル使用時のみ、吹き飛ばし効果のある攻撃を受けて吹き飛ばなかった場合にも発動","tags":["カット","強靭","被ダメージ"],"occurrence":"両方あり","sortOrder":150,"category":"カット率"},{"name":"毒耐性上昇","amount":"毒耐性+75","calc":"加算","stackable":true,"target":"毒耐性","conditional":false,"condition":"-","importance":1,"note":"加算で計算","tags":["状態異常耐性","毒耐性","グノスター"],"occurrence":"両方あり","sortOrder":151,"category":"状態異常耐性"},{"name":"毒耐性上昇+1","amount":"毒耐性+110","calc":"加算","stackable":true,"target":"毒耐性","conditional":false,"condition":"-","importance":2,"note":"加算で計算","tags":["状態異常耐性","毒耐性","グノスター"],"occurrence":"深層のみ","sortOrder":152,"category":"状態異常耐性"},{"name":"腐敗耐性上昇","amount":"腐敗耐性+75","calc":"加算","stackable":true,"target":"腐敗耐性","conditional":false,"condition":"-","importance":1,"note":"加算で計算","tags":["状態異常耐性","腐敗耐性","ストラゲス"],"occurrence":"両方あり","sortOrder":153,"category":"状態異常耐性"},{"name":"腐敗耐性上昇+1","amount":"腐敗耐性+110","calc":"加算","stackable":true,"target":"腐敗耐性","conditional":false,"condition":"-","importance":2,"note":"加算で計算","tags":["状態異常耐性","腐敗耐性","ストラゲス"],"occurrence":"深層のみ","sortOrder":154,"category":"状態異常耐性"},{"name":"出血耐性上昇","amount":"出血耐性+75","calc":"加算","stackable":true,"target":"出血耐性","conditional":false,"condition":"-","importance":3,"note":"加算で計算","tags":["状態異常耐性","出血耐性","エデレ"],"occurrence":"両方あり","sortOrder":155,"category":"状態異常耐性"},{"name":"出血耐性上昇+1","amount":"出血耐性+110","calc":"加算","stackable":true,"target":"出血耐性","conditional":false,"condition":"-","importance":3,"note":"加算で計算","tags":["状態異常耐性","出血耐性","エデレ"],"occurrence":"深層のみ","sortOrder":156,"category":"状態異常耐性"},{"name":"冷気耐性上昇","amount":"冷気耐性+75","calc":"加算","stackable":true,"target":"冷気耐性","conditional":false,"condition":"-","importance":1,"note":"加算で計算","tags":["状態異常耐性","冷気耐性","カリゴ"],"occurrence":"両方あり","sortOrder":157,"category":"状態異常耐性"},{"name":"冷気耐性上昇+1","amount":"冷気耐性+110","calc":"加算","stackable":true,"target":"冷気耐性","conditional":false,"condition":"-","importance":2,"note":"加算で計算","tags":["状態異常耐性","冷気耐性","カリゴ"],"occurrence":"深層のみ","sortOrder":158,"category":"状態異常耐性"},{"name":"睡眠耐性上昇","amount":"睡眠耐性+75","calc":"加算","stackable":true,"target":"睡眠耐性","conditional":false,"condition":"-","importance":3,"note":"加算で計算","tags":["状態異常耐性","睡眠耐性","マリス"],"occurrence":"両方あり","sortOrder":159,"category":"状態異常耐性"},{"name":"睡眠耐性上昇+1","amount":"睡眠耐性+110","calc":"加算","stackable":true,"target":"睡眠耐性","conditional":false,"condition":"-","importance":3,"note":"加算で計算","tags":["状態異常耐性","睡眠耐性","マリス"],"occurrence":"深層のみ","sortOrder":160,"category":"状態異常耐性"},{"name":"発狂耐性上昇","amount":"発狂耐性+75","calc":"加算","stackable":true,"target":"発狂耐性","conditional":false,"condition":"-","importance":1,"note":"加算で計算","tags":["状態異常耐性","発狂耐性","リブラ"],"occurrence":"両方あり","sortOrder":161,"category":"状態異常耐性"},{"name":"発狂耐性上昇+1","amount":"発狂耐性+110","calc":"加算","stackable":true,"target":"発狂耐性","conditional":false,"condition":"-","importance":2,"note":"加算で計算","tags":["状態異常耐性","発狂耐性","リブラ"],"occurrence":"深層のみ","sortOrder":162,"category":"状態異常耐性"},{"name":"抗死耐性上昇","amount":"抗死耐性+75","calc":"加算","stackable":true,"target":"抗死耐性","conditional":false,"condition":"-","importance":1,"note":"加算で計算","tags":["状態異常耐性","抗死耐性"],"occurrence":"両方あり","sortOrder":163,"category":"状態異常耐性"},{"name":"抗死耐性上昇+1","amount":"抗死耐性+110","calc":"加算","stackable":true,"target":"抗死耐性","conditional":false,"condition":"-","importance":2,"note":"加算で計算","tags":["状態異常耐性","抗死耐性"],"occurrence":"深層のみ","sortOrder":164,"category":"状態異常耐性"},{"name":"HP持続回復","amount":"毎秒2のHP回復","calc":"加算","stackable":true,"target":"HP","conditional":false,"condition":"-","importance":7,"note":null,"tags":["HP","リゲイン","生存"],"occurrence":"通常のみ","sortOrder":165,"category":"回復"},{"name":"HP低下時、周囲の味方を含めHPをゆっくりと回復","amount":"毎秒([最大HPの0.5%]+1)HP回復(50秒)","calc":"計算しない","stackable":false,"target":"HP","conditional":true,"condition":"HP低下時","importance":6,"note":"残りHP40%以下時、自身と周囲の味方にHP持続回復。発動後はHPが40%以上になっても持続","tags":["HP","低下時","リゲイン","味方"],"occurrence":"両方あり","sortOrder":166,"category":"回復"},{"name":"ガード成功時、HP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"ガード成功時","importance":7,"note":"クールタイムあり。【執行者】スキルの弾きでも発動する。潜在する力の同効果とは重複可能","tags":["HP","ガード","リゲイン"],"occurrence":"両方あり","sortOrder":167,"category":"回復"},{"name":"刺突カウンター発生時、HP回復","amount":"最大HPの2.5%分HP回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"刺突カウンター時","importance":4,"note":"弓や投げ矢などの飛び道具でも発動する.※+値が違えば重複可","tags":["HP","刺突カウンター","リゲイン"],"occurrence":"両方あり","sortOrder":168,"category":"回復"},{"name":"刺突カウンター発生時、HP回復+1","amount":"最大HPの3.3%分HP回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"刺突カウンター時","importance":5,"note":"弓や投げ矢などの飛び道具でも発動する.※+値が違えば重複可","tags":["HP","刺突カウンター","リゲイン"],"occurrence":"深層のみ","sortOrder":169,"category":"回復"},{"name":"ダメージを受けた直後、攻撃によりHPの一部を回復","amount":"HP回復+回復量の0%追加で回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"被ダメージ直後の攻撃時","importance":5,"note":"※+値が違えば重複可.無印はリゲイン有効化のみのため無印との重複は無意味","tags":["HP","被ダメージ","リゲイン"],"occurrence":"両方あり","sortOrder":170,"category":"回復"},{"name":"ダメージを受けた直後、攻撃によりHPの一部を回復+1","amount":"HP回復+回復量の25%追加で回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"被ダメージ直後の攻撃時","importance":6,"note":"※+値が違えば重複可.無印はリゲイン有効化のみのため無印との重複は無意味","tags":["HP","被ダメージ","リゲイン"],"occurrence":"深層のみ","sortOrder":171,"category":"回復"},{"name":"ダメージを受けた直後、攻撃によりHPの一部を回復+2","amount":"HP回復+回復量の35%追加で回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"被ダメージ直後の攻撃時","importance":10,"note":"※+値が違えば重複可.無印はリゲイン有効化のみのため無印との重複は無意味","tags":["HP","被ダメージ","リゲイン"],"occurrence":"深層のみ","sortOrder":172,"category":"回復"},{"name":"苔薬などのアイテム使用でHP回復","amount":"HPを50回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"対象アイテム使用時","importance":4,"note":"※+値が違えば重複可.対象は苔薬7種、鳥脚2種、ゆで2種、亀首漬け、勇者の肉塊","tags":["HP","アイテム","リゲイン"],"occurrence":"両方あり","sortOrder":173,"category":"回復"},{"name":"苔薬などのアイテム使用でHP回復+1","amount":"HPを80回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"対象アイテム使用時","importance":5,"note":"※+値が違えば重複可.対象は苔薬7種、鳥脚2種、ゆで3種、亀首漬け、勇者の肉塊","tags":["HP","アイテム","リゲイン"],"occurrence":"深層のみ","sortOrder":174,"category":"回復"},{"name":"周囲で腐敗状態の発生時、HP持続回復","amount":"毎秒([最大HPの0.15%]+15)HP回復(15秒)","calc":"計算しない","stackable":false,"target":"HP","conditional":true,"condition":"周囲で腐敗発生時","importance":4,"note":"周囲で腐敗状態が発生した時に発動する（計11回）","tags":["HP","腐敗","リゲイン","ストラゲス"],"occurrence":"通常のみ","sortOrder":175,"category":"回復"},{"name":"聖杯瓶の回復量上昇","amount":"聖杯瓶の回復量+10%","calc":"乗算","stackable":true,"target":"聖杯瓶の回復量","conditional":false,"condition":"-","importance":6,"note":null,"tags":["HP","聖杯瓶","リゲイン"],"occurrence":"深層のみ","sortOrder":176,"category":"回復"},{"name":"消費FP軽減","amount":"消費FPより-7%","calc":"乗算","stackable":true,"target":"消費FP","conditional":false,"condition":"-","importance":10,"note":"重ね掛けた分だけ消費量に0.93を乗算. 小数点以下が0.23以上なら繰り上げ(0.23未満なら切り捨て)","tags":["FP","魔術","祈祷","戦技"],"occurrence":"深層のみ","sortOrder":177,"category":"回復"},{"name":"FP持続回復","amount":"5秒ごとにFPを1回復","calc":"加算","stackable":false,"target":"FP","conditional":false,"condition":"-","importance":5,"note":null,"tags":["FP","魔術","祈祷"],"occurrence":"通常のみ","sortOrder":178,"category":"回復"},{"name":"攻撃連続時、FP回復","amount":"最大FPの5%分FP回復","calc":"計算しない","stackable":null,"target":"FP","conditional":true,"condition":"攻撃連続時","importance":7,"note":"射撃・魔術・祈祷・飛び道具などは対象外。/射撃・魔術・祈祷・飛び道具などは対象外。","tags":["FP","攻撃連続","近接","曲剣"],"occurrence":"通常のみ","sortOrder":179,"category":"回復"},{"name":"発狂状態になると、FP持続回復","amount":"25秒間、毎秒FPを2ずつ回復（合計50FP回復）","calc":"加算","stackable":true,"target":"FP","conditional":true,"condition":"発狂時","importance":1,"note":"発狂時のFPダメージは免除されない。魔の夜と魔の暗き夜で重ね掛け可能（合計100回復）","tags":["FP","発狂","リブラ"],"occurrence":"通常のみ","sortOrder":180,"category":"回復"},{"name":"攻撃命中時、スタミナ回復","amount":"スタミナを2回復","calc":"加算","stackable":false,"target":"スタミナ","conditional":true,"condition":"攻撃命中時","importance":6,"note":"魔術・祈祷・混成魔法以外のすべての攻撃で発動する。※+値が違えば重複可.","tags":["スタミナ","近接","攻撃連続","リゲイン"],"occurrence":"両方あり","sortOrder":181,"category":"回復"},{"name":"攻撃命中時、スタミナ回復+1","amount":"スタミナを3回復","calc":"加算","stackable":false,"target":"スタミナ","conditional":true,"condition":"攻撃命中時","importance":5,"note":"魔術・祈祷・混成魔法以外のすべての攻撃で発動する。※+値が違えば重複可.","tags":["スタミナ","近接","攻撃連続","リゲイン"],"occurrence":"両方あり","sortOrder":182,"category":"回復"},{"name":"致命の一撃で、スタミナ回復速度上昇","amount":"15秒間スタミナ回復速度+約15%","calc":"乗算","stackable":false,"target":"スタミナ回復速度","conditional":true,"condition":"致命の一撃時","importance":4,"note":"致命の一撃モーション開始時から付与される.※+値が違えば重複可.","tags":["スタミナ","致命","リゲイン"],"occurrence":"両方あり","sortOrder":183,"category":"回復"},{"name":"致命の一撃で、スタミナ回復速度上昇+1","amount":"15秒間スタミナ回復速度+約25%","calc":"乗算","stackable":false,"target":"スタミナ回復速度","conditional":true,"condition":"致命の一撃時","importance":4,"note":"致命の一撃モーション開始時から付与される.※+値が違えば重複可.","tags":["スタミナ","致命","リゲイン"],"occurrence":"深層のみ","sortOrder":184,"category":"回復"},{"name":"致命の一撃で、ルーンを取得","amount":"600ルーン取得（1回ごと）","calc":"加算","stackable":false,"target":"ルーン","conditional":true,"condition":"致命の一撃時","importance":4,"note":null,"tags":["致命","ルーン"],"occurrence":"両方あり","sortOrder":185,"category":"アクション"},{"name":"武器の持ち替え時、いずれかの属性攻撃力を付加","amount":"魔力・炎・雷・聖のいずれかの属性攻撃力+10（10秒）","calc":"乗算","stackable":false,"target":"いずれかの攻撃力","conditional":true,"condition":"武器持ち替え時","importance":3,"note":"武器を切り替えた時に発動する。【執行者】スキル「妖刀」はエンチャントできない","tags":["属性攻撃","持ち替え"],"occurrence":"通常のみ","sortOrder":186,"category":"アクション"},{"name":"被ダメージ時、腐敗の状態異常を付加","amount":"右手武器に腐敗蓄積量+25（12.5秒）","calc":"加算","stackable":false,"target":"右手武器の腐敗蓄積量","conditional":true,"condition":"被ダメージ時","importance":7,"note":"被ダメージ時に発動する","tags":["被ダメージ","腐敗","神秘"],"occurrence":"通常のみ","sortOrder":187,"category":"アクション"},{"name":"ガード中、敵に狙われやすくなる","amount":"約0.5秒以上のガード継続で敵に狙われやすくなる","calc":"計算しない","stackable":false,"target":"狙われやすさ","conditional":true,"condition":"ガード中","importance":5,"note":"盾・武器でのガード、ハイガード、ガード攻撃が対象。ガードが途切れると約4秒後に解除される。祈祷「シャブリリの叫び」と重ね掛け可能","tags":["ガード","狙われやすさ"],"occurrence":"両方あり","sortOrder":188,"category":"アクション"},{"name":"ジェスチャー「あぐら」により、発狂が蓄積","amount":"姿勢を戻すまで発狂を高速蓄積","calc":"計算しない","stackable":true,"target":"発狂蓄積量","conditional":true,"condition":"あぐら時","importance":1,"note":"「あぐら」は小壺商人から購入できる。執行者LV15では、使用から蓄積開始まで約5秒、発症まで約1秒の合計約6秒","tags":["あぐら","発狂"],"occurrence":"通常のみ","sortOrder":189,"category":"アクション"},{"name":"カット率低下時、稀に敵から受ける攻撃を無効化","amount":"確率で被ダメージを無効化","calc":"計算しない","stackable":false,"target":"まれに敵の攻撃無効化","conditional":true,"condition":"カット率低下時","importance":10,"note":"常時発動型のカット率低下や、水場の雷カット率低下などの地形効果も対象。","tags":["カット","低下時"],"occurrence":"通常のみ","sortOrder":190,"category":"アクション"},{"name":"毒状態の敵に対する攻撃を強化","amount":"攻撃力+10%（20秒）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"毒状態の敵に対して攻撃","importance":8,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","毒","状態異常","鉄の目","エデレ"],"occurrence":"両方あり","sortOrder":191,"category":"アクション"},{"name":"毒状態の敵に対する攻撃を強化+1","amount":"攻撃力+16%（20秒）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"毒状態の敵に対して攻撃","importance":9,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","毒","状態異常","鉄の目","エデレ"],"occurrence":"深層のみ","sortOrder":192,"category":"アクション"},{"name":"毒状態の敵に対する攻撃を強化+2","amount":"攻撃力+20%（20秒）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"毒状態の敵に対して攻撃","importance":10,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","毒","状態異常","鉄の目","エデレ"],"occurrence":"深層のみ","sortOrder":193,"category":"アクション"},{"name":"腐敗状態の敵に対する攻撃を強化","amount":"攻撃力+10%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"腐敗状態の敵に対して攻撃","importance":4,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","腐敗","状態異常"],"occurrence":"両方あり","sortOrder":194,"category":"アクション"},{"name":"腐敗状態の敵に対する攻撃を強化+1","amount":"攻撃力+16%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"腐敗状態の敵に対して攻撃","importance":4,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","腐敗","状態異常"],"occurrence":"深層のみ","sortOrder":195,"category":"アクション"},{"name":"腐敗状態の敵に対する攻撃を強化+2","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"腐敗状態の敵に対して攻撃","importance":5,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","腐敗","状態異常"],"occurrence":"深層のみ","sortOrder":196,"category":"アクション"},{"name":"凍傷状態の敵に対する攻撃を強化","amount":"攻撃力+10%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"凍傷状態の敵に対して攻撃","importance":6,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","冷気","状態異常","鉄の目"],"occurrence":"両方あり","sortOrder":197,"category":"アクション"},{"name":"凍傷状態の敵に対する攻撃を強化+1","amount":"攻撃力+16%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"凍傷状態の敵に対して攻撃","importance":7,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","冷気","状態異常","鉄の目"],"occurrence":"深層のみ","sortOrder":198,"category":"アクション"},{"name":"凍傷状態の敵に対する攻撃を強化+2","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"凍傷状態の敵に対して攻撃","importance":8,"note":"※+値が違えば重複可.魔術・祈祷や属性攻撃も対象","tags":["近接","冷気","状態異常","鉄の目"],"occurrence":"深層のみ","sortOrder":199,"category":"アクション"},{"name":"周囲で毒/腐敗状態の発生時、攻撃力上昇","amount":"攻撃力+12%（20秒）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"周囲で毒,腐敗発生時","importance":7,"note":"周囲で毒または腐敗状態が発生した時に発動する","tags":["近接","毒","腐敗","状態異常","ストラゲス"],"occurrence":"通常のみ","sortOrder":200,"category":"アクション"},{"name":"周囲で凍傷状態の発生時、自身の姿を隠す","amount":"敵から見えにくくなり、足音を完全に消す（約6秒）","calc":"計算しない","stackable":false,"target":"-","conditional":true,"condition":"周囲で凍傷発生時","importance":8,"note":"周囲で凍傷状態が発生した時に発動する","tags":["冷気","状態異常","隠密","カリゴ"],"occurrence":"通常のみ","sortOrder":201,"category":"アクション"},{"name":"周囲で睡眠状態の発生時、攻撃力上昇","amount":"攻撃力+12.0%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"周囲で睡眠発生時","importance":1,"note":null,"tags":["睡眠","状態異常","マリス"],"occurrence":"両方あり","sortOrder":202,"category":"アクション"},{"name":"周囲で睡眠状態の発生時、攻撃力上昇+1","amount":"攻撃力+22.0%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"周囲で睡眠発生時","importance":2,"note":null,"tags":["睡眠","状態異常","マリス"],"occurrence":"深層のみ","sortOrder":203,"category":"アクション"},{"name":"周囲で発狂状態の発生時、攻撃力上昇","amount":"攻撃力+約12%（20秒）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"周囲で発狂発狂時","importance":4,"note":null,"tags":["発狂","状態異常","リブラ"],"occurrence":"両方あり","sortOrder":204,"category":"アクション"},{"name":"周囲で発狂状態の発生時、攻撃力上昇+1","amount":"攻撃力+約22%（20秒）","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"周囲で発狂発狂時","importance":5,"note":null,"tags":["発狂","状態異常","リブラ"],"occurrence":"深層のみ","sortOrder":205,"category":"アクション"},{"name":"出撃時の武器の戦技を「我慢」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["戦技","ガード"],"occurrence":"通常のみ","sortOrder":206,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「クイックステップ」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["戦技","回避"],"occurrence":"通常のみ","sortOrder":207,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「嵐脚」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["戦技","近接"],"occurrence":"通常のみ","sortOrder":208,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「デターミネーション」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["戦技","バフ"],"occurrence":"通常のみ","sortOrder":209,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「輝剣の円陣」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["戦技","魔力攻撃"],"occurrence":"通常のみ","sortOrder":210,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「グラビタス」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["戦技","魔力攻撃"],"occurrence":"通常のみ","sortOrder":211,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「炎撃」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":9,"note":null,"tags":["戦技","炎攻撃","カリゴ"],"occurrence":"通常のみ","sortOrder":212,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「溶岩噴火」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["戦技","炎攻撃","カリゴ"],"occurrence":"通常のみ","sortOrder":213,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「落雷」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["戦技","雷攻撃","フルゴール"],"occurrence":"通常のみ","sortOrder":214,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「雷撃斬」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["戦技","雷攻撃","フルゴール"],"occurrence":"通常のみ","sortOrder":215,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「聖なる刃」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["戦技","聖攻撃","グラディウス"],"occurrence":"通常のみ","sortOrder":216,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「祈りの一撃」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["戦技","聖攻撃","グラディウス"],"occurrence":"通常のみ","sortOrder":217,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「毒の霧」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["戦技","毒","神秘","エデレ"],"occurrence":"通常のみ","sortOrder":218,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「毒蛾は二度舞う」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["戦技","毒","神秘","エデレ"],"occurrence":"通常のみ","sortOrder":219,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「血の刃」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["戦技","出血","神秘"],"occurrence":"通常のみ","sortOrder":220,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「切腹」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["戦技","出血","神秘"],"occurrence":"通常のみ","sortOrder":221,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「冷気の霧」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["戦技","冷気","神秘"],"occurrence":"通常のみ","sortOrder":222,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「霜踏み」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":null,"tags":["戦技","冷気","神秘"],"occurrence":"通常のみ","sortOrder":223,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「白い影の誘い」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["戦技","隠密"],"occurrence":"通常のみ","sortOrder":224,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器の戦技を「アローレイン」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["戦技","弓","遠隔"],"occurrence":"通常のみ","sortOrder":225,"category":"出撃時の武器（戦技）"},{"name":"出撃時の武器に魔力攻撃力を付加","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["魔力攻撃"],"occurrence":"通常のみ","sortOrder":226,"category":"出撃時の武器（付加）"},{"name":"出撃時の武器に炎攻撃力を付加","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["炎攻撃"],"occurrence":"通常のみ","sortOrder":227,"category":"出撃時の武器（付加）"},{"name":"出撃時の武器に雷攻撃力を付加","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["雷攻撃"],"occurrence":"通常のみ","sortOrder":228,"category":"出撃時の武器（付加）"},{"name":"出撃時の武器に聖攻撃力を付加","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["聖攻撃"],"occurrence":"通常のみ","sortOrder":229,"category":"出撃時の武器（付加）"},{"name":"出撃時の武器に毒の状態異常を付加","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":null,"tags":["毒"],"occurrence":"通常のみ","sortOrder":230,"category":"出撃時の武器（付加）"},{"name":"出撃時の武器に出血の状態異常を付加","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":null,"tags":["出血"],"occurrence":"通常のみ","sortOrder":231,"category":"出撃時の武器（付加）"},{"name":"出撃時の武器に冷気の状態異常を付加","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":null,"tags":["冷気"],"occurrence":"通常のみ","sortOrder":232,"category":"出撃時の武器（付加）"},{"name":"出撃時の武器の魔術を「魔術の輝剣」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["魔術","FP","魔力攻撃","輝剣"],"occurrence":"通常のみ","sortOrder":233,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の魔術を「カーリアの大剣」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["魔術","FP","魔力攻撃","カーリア"],"occurrence":"通常のみ","sortOrder":234,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の魔術を「夜のつぶて」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["魔術","FP","魔力攻撃","不可視"],"occurrence":"通常のみ","sortOrder":235,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の魔術を「溶岩弾」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["魔術","FP","炎攻撃"],"occurrence":"通常のみ","sortOrder":236,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の魔術を「罰の茨」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["魔術","FP","出血","神秘","茨","出血耐性"],"occurrence":"通常のみ","sortOrder":237,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の祈祷を「黄金の怒り」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["祈祷","FP","聖攻撃","黄金律","グラディウス"],"occurrence":"通常のみ","sortOrder":238,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の祈祷を「雷の槍」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["祈祷","FP","雷攻撃","王都古竜","フルゴール","マリス"],"occurrence":"通常のみ","sortOrder":239,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の祈祷を「火よ！」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["祈祷","FP","炎攻撃","巨人の火","神狩り"],"occurrence":"通常のみ","sortOrder":240,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の祈祷を「獣爪」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":null,"tags":["祈祷","FP","物理攻撃","獣爪"],"occurrence":"通常のみ","sortOrder":241,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時の武器の祈祷を「竜炎」にする","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["祈祷","FP","炎攻撃","竜餐"],"occurrence":"通常のみ","sortOrder":242,"category":"出撃時の武器（魔術/祈祷）"},{"name":"出撃時に「星光の欠片」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["FP","アイテム"],"occurrence":"通常のみ","sortOrder":243,"category":"出撃時のアイテム"},{"name":"出撃時に「火炎壺」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["炎攻撃","アイテム","壺"],"occurrence":"通常のみ","sortOrder":244,"category":"出撃時のアイテム"},{"name":"出撃時に「魔力壺」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["アイテム","壺"],"occurrence":"通常のみ","sortOrder":245,"category":"出撃時のアイテム"},{"name":"出撃時に「雷壺」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["アイテム","壺"],"occurrence":"通常のみ","sortOrder":246,"category":"出撃時のアイテム"},{"name":"出撃時に「聖水壺」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["アイテム","壺"],"occurrence":"通常のみ","sortOrder":247,"category":"出撃時のアイテム"},{"name":"出撃時に「骨の毒投げ矢」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["毒","アイテム","ナイフ"],"occurrence":"通常のみ","sortOrder":248,"category":"出撃時のアイテム"},{"name":"出撃時に「結晶投げ矢」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["アイテム","ナイフ"],"occurrence":"通常のみ","sortOrder":249,"category":"出撃時のアイテム"},{"name":"出撃時に「スローイングダガー」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["物理攻撃","アイテム","ナイフ"],"occurrence":"通常のみ","sortOrder":250,"category":"出撃時のアイテム"},{"name":"出撃時に「屑輝石」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["魔力攻撃","アイテム","石"],"occurrence":"通常のみ","sortOrder":251,"category":"出撃時のアイテム"},{"name":"出撃時に「塊の重力石」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["魔力攻撃","アイテム","石"],"occurrence":"通常のみ","sortOrder":252,"category":"出撃時のアイテム"},{"name":"出撃時に「誘惑の枝」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["アイテム","誘惑の枝"],"occurrence":"通常のみ","sortOrder":253,"category":"出撃時のアイテム"},{"name":"出撃時に「火花の香り」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["炎攻撃","アイテム","調香術"],"occurrence":"深層のみ","sortOrder":254,"category":"出撃時のアイテム"},{"name":"出撃時に「毒の噴霧」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["毒","アイテム"],"occurrence":"深層のみ","sortOrder":255,"category":"出撃時のアイテム"},{"name":"出撃時に「鉄壺の香薬」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["カット","アイテム"],"occurrence":"深層のみ","sortOrder":256,"category":"出撃時のアイテム"},{"name":"出撃時に「高揚の香り」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":9,"note":null,"tags":["バフ","アイテム"],"occurrence":"深層のみ","sortOrder":257,"category":"出撃時のアイテム"},{"name":"出撃時に「酸の噴霧」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["カット","アイテム"],"occurrence":"深層のみ","sortOrder":258,"category":"出撃時のアイテム"},{"name":"出撃時に「狂熱の香薬」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["近接","アイテム"],"occurrence":"深層のみ","sortOrder":259,"category":"出撃時のアイテム"},{"name":"出撃時に「呪霊喚びの鈴」を持つ","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["魔力攻撃","FP","アイテム"],"occurrence":"通常のみ","sortOrder":260,"category":"出撃時のアイテム"},{"name":"出撃時に「火脂」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["炎攻撃","アイテム","脂"],"occurrence":"通常のみ","sortOrder":261,"category":"出撃時のアイテム"},{"name":"出撃時に「魔力脂」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["魔力攻撃","アイテム","脂"],"occurrence":"通常のみ","sortOrder":262,"category":"出撃時のアイテム"},{"name":"出撃時に「雷脂」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["雷攻撃","アイテム","脂"],"occurrence":"通常のみ","sortOrder":263,"category":"出撃時のアイテム"},{"name":"出撃時に「聖脂」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["聖攻撃","アイテム","脂"],"occurrence":"通常のみ","sortOrder":264,"category":"出撃時のアイテム"},{"name":"出撃時に「盾脂」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["ガード","アイテム","脂"],"occurrence":"通常のみ","sortOrder":265,"category":"出撃時のアイテム"},{"name":"出撃時に「小さなポーチ」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["アイテム","ポーチ"],"occurrence":"両方あり","sortOrder":266,"category":"出撃時のアイテム"},{"name":"出撃時に「石剣の鍵」を持つ","amount":"記載しない","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["アイテム","封牢"],"occurrence":"両方あり","sortOrder":267,"category":"出撃時のアイテム"},{"name":"出撃時に「緋色の結晶雫」を持つ","amount":"最大HPの70%回復","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","HP"],"occurrence":"深層のみ","sortOrder":268,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「緋溢れの結晶雫」を持つ","amount":"最大HP1.2倍（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","HP"],"occurrence":"深層のみ","sortOrder":269,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「緋湧きの結晶雫」を持つ","amount":"毎秒7ずつHP回復（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","HP"],"occurrence":"深層のみ","sortOrder":270,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「青色の結晶雫」を持つ","amount":"FPを全回復","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","FP","魔術","祈祷"],"occurrence":"深層のみ","sortOrder":271,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「緑溢れの結晶雫」を持つ","amount":"最大スタミナ15%増加（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","スタミナ","リゲイン"],"occurrence":"深層のみ","sortOrder":272,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「緑湧きの結晶雫」を持つ","amount":"毎秒15ずつスタミナ回復","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","スタミナ","リゲイン"],"occurrence":"深層のみ","sortOrder":273,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「真珠色の硬雫」を持つ","amount":"被ダメージ15%カット","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","カット"],"occurrence":"深層のみ","sortOrder":274,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「斑彩色の硬雫」を持つ","amount":"状態異常耐性上昇（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","状態異常耐性"],"occurrence":"深層のみ","sortOrder":275,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「鉛色の硬雫」を持つ","amount":"怯まなくなる（10秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["出撃時アイテム","結晶雫","強靭"],"occurrence":"深層のみ","sortOrder":276,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「魔力纏いの割れ雫」を持つ","amount":"魔力攻撃力+20%（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","魔力攻撃"],"occurrence":"深層のみ","sortOrder":277,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「炎纏いの割れ雫」を持つ","amount":"炎攻撃力+20%（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","炎攻撃"],"occurrence":"深層のみ","sortOrder":278,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「雷纏いの割れ雫」を持つ","amount":"雷攻撃力+20%（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","雷攻撃"],"occurrence":"深層のみ","sortOrder":279,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「聖纏いの割れ雫」を持つ","amount":"聖攻撃力+20%（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","聖攻撃"],"occurrence":"深層のみ","sortOrder":280,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「岩棘の割れ雫」を持つ","amount":"強靭削り+30%（30秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","体勢崩し"],"occurrence":"深層のみ","sortOrder":281,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「大棘の割れ雫」を持つ","amount":"溜め攻撃+15%","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":"魔術/祈祷/戦技には効果なし","tags":["出撃時アイテム","結晶雫","溜め攻撃"],"occurrence":"深層のみ","sortOrder":282,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「連棘の割れ雫」を持つ","amount":"攻撃連続時、3段階（9%,13%,20%）で攻撃力増加","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["出撃時アイテム","結晶雫","攻撃連続"],"occurrence":"深層のみ","sortOrder":283,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「細枝の割れ雫」を持つ","amount":"死亡時ルーンを落とさず、レベルダウンも回避（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":3,"note":"蘇生ゲージ増加あり","tags":["出撃時アイテム","結晶雫","ルーン"],"occurrence":"深層のみ","sortOrder":284,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「風の結晶雫」を持つ","amount":"回避性能上昇、被ダメージ10%上昇","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["出撃時アイテム","結晶雫","回避"],"occurrence":"深層のみ","sortOrder":285,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「緋色の泡雫」を持つ","amount":"HP20%未満時、1度だけHP30%回復（180秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["出撃時アイテム","結晶雫","HP","低下時"],"occurrence":"深層のみ","sortOrder":286,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「緋色渦の泡雫」を持つ","amount":"属性ダメージ無効化、最大HPの5%を毎秒回復（15秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":8,"note":"物理ダメージは無効化できず、通常通りダメージを受ける。\n物理を含む複合属性攻撃の場合、属性部分のダメージ無効化、物理部分のダメージは通常通り受ける。","tags":["出撃時アイテム","結晶雫","HP","被ダメージ"],"occurrence":"深層のみ","sortOrder":287,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「真珠色の泡雫」を持つ","amount":"1度だけ被ダメージ90%カット（120秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","カット","生存"],"occurrence":"深層のみ","sortOrder":288,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「青色の秘雫」を持つ","amount":"すべてのFP消費がゼロになる（15秒）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["出撃時アイテム","結晶雫","カット","生存"],"occurrence":"深層のみ","sortOrder":289,"category":"出撃時のアイテム（結晶の雫）"},{"name":"出撃時に「破裂した結晶雫」を持つ","amount":"3秒後に自爆（900ダメージ）。（被ダメージ300）","calc":"計算しない","stackable":true,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["出撃時アイテム","結晶雫"],"occurrence":"深層のみ","sortOrder":290,"category":"出撃時のアイテム（結晶の雫）"},{"name":"埋もれ宝の位置を地図に表示","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["マップ","探索"],"occurrence":"両方あり","sortOrder":291,"category":"マップ環境"},{"name":"出撃中、ショップでの購入に必要なルーンが割引","amount":"10%割引（割引併用28%引き）","calc":"加算","stackable":false,"target":"割引ルーン","conditional":false,"condition":"-","importance":4,"note":null,"tags":["ルーン","ショップ"],"occurrence":"両方あり","sortOrder":292,"category":"マップ環境"},{"name":"出撃中、ショップでの購入に必要なルーンが大割引","amount":"20%割引（割引併用28%引き）","calc":"加算","stackable":false,"target":"割引ルーン","conditional":false,"condition":"-","importance":5,"note":null,"tags":["ルーン","ショップ"],"occurrence":"両方あり","sortOrder":293,"category":"マップ環境"},{"name":"自身と味方の取得ルーン増加","amount":"自身と味方の取得ルーン+3.5%","calc":"加算","stackable":true,"target":"自身と味方の取得ルーン","conditional":false,"condition":"-","importance":6,"note":null,"tags":["ルーン","味方"],"occurrence":"両方あり","sortOrder":294,"category":"チームメンバー"},{"name":"自身を除く、周囲の味方のスタミナ回復速度上昇","amount":"周囲の味方のスタミナ回復速度+4/秒","calc":"計算しない","stackable":false,"target":"周囲の味方のスタミナ回復速度","conditional":false,"condition":"-","importance":6,"note":"自身は対象外。効果範囲はローリング約3回分","tags":["スタミナ","味方","リゲイン"],"occurrence":"両方あり","sortOrder":295,"category":"チームメンバー"},{"name":"聖杯瓶の回復を、周囲の味方に分配","amount":"自身の聖杯瓶回復量-10%、味方は最大HPの30%回復","calc":"計算しない","stackable":false,"target":"聖杯瓶の回復量","conditional":false,"condition":"-","importance":7,"note":"復讐者の霊体も対象。効果範囲はローリング約4回分。聖杯瓶の回復量上昇は自身と分配先に各自の効果を適用。ゆっくり回復も分配され、その場合は自身が最大HPの80%、味方が最大HPの40%を回復する。ゆっくり回復時は本効果の-10%を含む聖杯瓶回復量の増減を受けない","tags":["聖杯瓶","味方","リゲイン"],"occurrence":"両方あり","sortOrder":296,"category":"チームメンバー"},{"name":"敵を倒した時、自身を除く周囲の味方のHPを回復","amount":"敵撃破ごとに周囲の味方のHPを20回復","calc":"計算しない","stackable":false,"target":"-","conditional":true,"condition":"敵を倒した時","importance":8,"note":"自身は対象外。自分以外が敵を倒した場合も発動","tags":["HP","味方","敵を倒した時"],"occurrence":"両方あり","sortOrder":297,"category":"チームメンバー"},{"name":"アイテムの効果が周囲の味方にも発動","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":"調香瓶・霊薬のバフ、脂系エンチャントは対象外。効果範囲はローリング約4回分。使用モーションが長くなるが、苔薬と星光の欠片は変化しない。星光の欠片による味方のFP回復量は最大FPの30%（通常60%）","tags":["アイテム","味方"],"occurrence":"両方あり","sortOrder":298,"category":"チームメンバー"},{"name":"【追跡者】アビリティ発動時、アーツゲージ増加","amount":"アビリティ回避発動後、アーツ+30％","calc":null,"stackable":false,"target":"アーツゲージ","conditional":true,"condition":"アビリティ発動時","importance":10,"note":null,"tags":[],"occurrence":"通常のみ","sortOrder":299,"category":"追跡者"},{"name":"【追跡者】スキル使用時、通常攻撃で炎を纏った追撃を行う（大剣のみ）","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["追跡者","炎攻撃","大剣"],"occurrence":"通常のみ","sortOrder":300,"category":"追跡者"},{"name":"【追跡者】スキルの使用回数+1","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["追跡者","スキル回数"],"occurrence":"通常のみ","sortOrder":301,"category":"追跡者"},{"name":"【追跡者】アーツ発動時、周囲を延焼","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["追跡者","炎攻撃","アーツ"],"occurrence":"通常のみ","sortOrder":302,"category":"追跡者"},{"name":"【追跡者】精神力上昇、生命力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["追跡者","FP","HP"],"occurrence":"両方あり","sortOrder":303,"category":"追跡者"},{"name":"【追跡者】知力/信仰上昇、筋力/技量低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["追跡者","知力","信仰","筋力","技量"],"occurrence":"両方あり","sortOrder":304,"category":"追跡者"},{"name":"【追跡者】スキルに、出血の状態異常を付加","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["追跡者","出血"],"occurrence":"通常のみ","sortOrder":305,"category":"追跡者"},{"name":"【守護者】アビリティ発動中、ガード成功時、衝撃波が発生","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["守護者","ガード"],"occurrence":"通常のみ","sortOrder":306,"category":"守護者"},{"name":"【守護者】スキルの持続時間延長","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["守護者","スキル"],"occurrence":"通常のみ","sortOrder":307,"category":"守護者"},{"name":"【守護者】アーツ発動時、周囲の味方HPを徐々に回復","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["守護者","HP","味方","リゲイン","アーツ"],"occurrence":"通常のみ","sortOrder":308,"category":"守護者"},{"name":"【守護者】斧槍タメ攻撃時、つむじ風が発生","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["守護者","斧槍"],"occurrence":"通常のみ","sortOrder":309,"category":"守護者"},{"name":"【守護者】筋力/技量上昇、生命力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["守護者","筋力","技量","HP"],"occurrence":"両方あり","sortOrder":310,"category":"守護者"},{"name":"【守護者】精神力/信仰上昇、生命力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["守護者","FP","信仰","HP"],"occurrence":"両方あり","sortOrder":311,"category":"守護者"},{"name":"【守護者】スキル使用時、周囲の味方のカット率上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["守護者","カット","味方"],"occurrence":"深層のみ","sortOrder":312,"category":"守護者"},{"name":"【鉄の目】スキルの使用回数+1","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["鉄の目","スキル回数"],"occurrence":"通常のみ","sortOrder":313,"category":"鉄の目"},{"name":"【鉄の目】アーツのタメ発動時、毒の状態異常を付加","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["鉄の目","毒","アーツ"],"occurrence":"通常のみ","sortOrder":314,"category":"鉄の目"},{"name":"【鉄の目】アーツ発動後、刺突カウンター強化","amount":"刺突カウンターを強化+20.0%","calc":"乗算","stackable":false,"target":"刺突カウンターを強化","conditional":false,"condition":null,"importance":10,"note":null,"tags":["鉄の目","刺突カウンター","アーツ"],"occurrence":"通常のみ","sortOrder":315,"category":"鉄の目"},{"name":"【鉄の目】弱点の持続時間を延長させる","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["鉄の目","弱点"],"occurrence":"通常のみ","sortOrder":316,"category":"鉄の目"},{"name":"【鉄の目】生命力/筋力上昇、技量低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["鉄の目","HP","筋力","技量"],"occurrence":"両方あり","sortOrder":317,"category":"鉄の目"},{"name":"【鉄の目】神秘上昇、技量低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["鉄の目","神秘","技量"],"occurrence":"両方あり","sortOrder":318,"category":"鉄の目"},{"name":"【鉄の目】スキルに毒の状態異常を付加して毒状態の敵に大ダメージ","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["鉄の目","毒"],"occurrence":"通常のみ","sortOrder":319,"category":"鉄の目"},{"name":"【レディ】スキルのダメージ上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["レディ","スキル","HP","FP","技量","攻撃連続","魔術","魔力攻撃","カーリア","結晶","短剣","アーツ","生存"],"occurrence":"通常のみ","sortOrder":320,"category":"レディ"},{"name":"【レディ】アーツ発動中、敵撃破で攻撃力上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["レディ","スキル","HP","FP","技量","攻撃連続","魔術","魔力攻撃","カーリア","結晶","短剣","アーツ","生存"],"occurrence":"通常のみ","sortOrder":321,"category":"レディ"},{"name":"【レディ】短剣による最終攻撃命中時、周囲の敵に、直近の出来事を再演","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["レディ","スキル","HP","FP","技量","攻撃連続","魔術","魔力攻撃","カーリア","結晶","短剣","アーツ","生存"],"occurrence":"通常のみ","sortOrder":322,"category":"レディ"},{"name":"【レディ】背後からの致命の一撃後、自身の姿を見え難くし、足音を消す","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["レディ","スキル","HP","FP","技量","攻撃連続","魔術","魔力攻撃","カーリア","結晶","短剣","アーツ","生存","致命","隠密"],"occurrence":"通常のみ","sortOrder":323,"category":"レディ"},{"name":"【レディ】生命力/筋力上昇、精神力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["レディ","スキル","HP","FP","技量","攻撃連続","短剣","アーツ","生存","筋力"],"occurrence":"両方あり","sortOrder":324,"category":"レディ"},{"name":"【レディ】精神力/信仰上昇、知力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["レディ","スキル","HP","FP","技量","攻撃連続","短剣","アーツ","生存","祈祷"],"occurrence":"両方あり","sortOrder":325,"category":"レディ"},{"name":"【レディ】スキル使用時、僅かに無敵","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["レディ","スキル","HP","FP","技量","攻撃連続","魔術","魔力攻撃","カーリア","結晶","短剣","アーツ","生存"],"occurrence":"深層のみ","sortOrder":326,"category":"レディ"},{"name":"【無頼漢】スキル中に攻撃を受けると攻撃力と最大スタミナ上昇","amount":"すべての攻撃を強化+10.0%","calc":"乗算","stackable":false,"target":"すべての攻撃を強化","conditional":false,"condition":null,"importance":10,"note":null,"tags":["無頼漢","被ダメージ","スタミナ","筋力","強靭","低下時","リゲイン","攻撃連続","体制崩し"],"occurrence":"通常のみ","sortOrder":327,"category":"無頼漢"},{"name":"【無頼漢】アーツの効果時間延長","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["無頼漢","アーツ"],"occurrence":"通常のみ","sortOrder":328,"category":"無頼漢"},{"name":"トーテム・ステラの周囲で敵を倒した時、HP回復","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":4,"note":null,"tags":["無頼漢","HP","リゲイン"],"occurrence":"通常のみ","sortOrder":329,"category":"無頼漢"},{"name":"トーテム・ステラの周囲で、強靭度上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":6,"note":null,"tags":["無頼漢","強靭"],"occurrence":"通常のみ","sortOrder":330,"category":"無頼漢"},{"name":"【無頼漢】精神力/知力上昇、生命力/持久力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["無頼漢","FP","知力","HP","スタミナ"],"occurrence":"両方あり","sortOrder":331,"category":"無頼漢"},{"name":"【無頼漢】神秘上昇、生命力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["無頼漢","神秘","HP"],"occurrence":"両方あり","sortOrder":332,"category":"無頼漢"},{"name":"【無頼漢】スキル命中時、敵の攻撃力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["無頼漢","スキル"],"occurrence":"深層のみ","sortOrder":333,"category":"無頼漢"},{"name":"【復讐者】アーツ発動時、霊炎の爆発を発生","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["復讐者","炎攻撃","アーツ"],"occurrence":"通常のみ","sortOrder":334,"category":"復讐者"},{"name":"【復讐者】アーツ発動時、自身のHPと引き換えに周囲の味方のHPを全回復","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["復讐者","HP","味方","リゲイン","アーツ"],"occurrence":"通常のみ","sortOrder":335,"category":"復讐者"},{"name":"【復讐者】アーツ発動時、ファミリーと味方を強化","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["復讐者","味方","アーツ"],"occurrence":"通常のみ","sortOrder":336,"category":"復讐者"},{"name":"【復讐者】ファミリーと共闘中の間、自身を強化","amount":"すべての攻撃を強化+10.0%","calc":"乗算","stackable":false,"target":"すべての攻撃を強化","conditional":false,"condition":null,"importance":10,"note":null,"tags":["復讐者","召喚","バフ"],"occurrence":"通常のみ","sortOrder":337,"category":"復讐者"},{"name":"【復讐者】生命力/持久力上昇、精神力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["復讐者","HP","スタミナ","FP"],"occurrence":"両方あり","sortOrder":338,"category":"復讐者"},{"name":"【復讐者】筋力上昇、信仰低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["復讐者","筋力","信仰"],"occurrence":"両方あり","sortOrder":339,"category":"復讐者"},{"name":"【復讐者】アビリティ発動時、最大FP上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["復讐者","FP"],"occurrence":"深層のみ","sortOrder":340,"category":"復讐者"},{"name":"【隠者】アーツ発動時、自身が出血状態になり、攻撃力上昇","amount":"すべての攻撃を強化+16.0%","calc":"乗算","stackable":false,"target":"すべての攻撃を強化","conditional":false,"condition":null,"importance":10,"note":null,"tags":["隠者","HP","FP","魔術","魔力攻撃","カーリア","結晶","アーツ","出血"],"occurrence":"通常のみ","sortOrder":341,"category":"隠者"},{"name":"【隠者】アーツ発動時、最大HP上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["隠者","HP","FP","魔術","魔力攻撃","カーリア","結晶","アーツ","生存"],"occurrence":"通常のみ","sortOrder":342,"category":"隠者"},{"name":"【隠者】属性痕を集めた時、「魔術の地」が発動","amount":"魔力攻撃力を強化+22.5%","calc":"乗算","stackable":false,"target":"魔力攻撃力を強化","conditional":false,"condition":null,"importance":10,"note":null,"tags":["隠者","HP","FP","魔術","魔力攻撃","カーリア","結晶","アーツ"],"occurrence":"通常のみ","sortOrder":343,"category":"隠者"},{"name":"【隠者】生命力/持久力/技量上昇、知力/信仰低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["隠者","HP","FP","魔術","魔力攻撃","カーリア","結晶","アーツ","出血"],"occurrence":"両方あり","sortOrder":344,"category":"隠者"},{"name":"【隠者】知力/信仰上昇、精神力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["隠者","HP","FP","魔術","魔力攻撃","カーリア","結晶","アーツ","祈祷"],"occurrence":"両方あり","sortOrder":345,"category":"隠者"},{"name":"【隠者】属性痕を集めた時、対応する属性カット率上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["隠者","HP","FP","魔術","魔力攻撃","カーリア","結晶","アーツ"],"occurrence":"深層のみ","sortOrder":346,"category":"隠者"},{"name":"【執行者】スキル中の攻撃力上昇、攻撃時にカット率低下","amount":"妖刀の攻撃力+35.0%","calc":"乗算","stackable":false,"target":"妖刀の攻撃力","conditional":false,"condition":null,"importance":10,"note":null,"tags":["執行者","技神","刀","曲剣","二刀","妖刀","ガード","両手持ち","連続時","神秘","状態異常","近接","スタミナ","カット","アーツ","リゲイン","咆哮"],"occurrence":"通常のみ","sortOrder":347,"category":"執行者"},{"name":"【執行者】スキル中、妖刀が解放状態になるとHP回復","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["執行者","技神","刀","曲剣","二刀","妖刀","ガード","両手持ち","連続時","神秘","状態異常","近接","スタミナ","カット","アーツ","リゲイン","咆哮"],"occurrence":"通常のみ","sortOrder":348,"category":"執行者"},{"name":"【執行者】アーツ発動中、咆哮でHP回復","amount":null,"calc":null,"stackable":false,"target":null,"conditional":true,"condition":null,"importance":10,"note":null,"tags":["執行者","技神","刀","曲剣","二刀","妖刀","ガード","両手持ち","連続時","神秘","状態異常","近接","スタミナ","カット","アーツ","リゲイン","咆哮"],"occurrence":"通常のみ","sortOrder":349,"category":"執行者"},{"name":"【執行者】生命力/持久力上昇、神秘低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["執行者","技神","刀","曲剣","二刀","妖刀","ガード","両手持ち","連続時","神秘","状態異常","近接","スタミナ","カット","アーツ","リゲイン","咆哮"],"occurrence":"両方あり","sortOrder":350,"category":"執行者"},{"name":"【執行者】技量/神秘上昇、生命力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["執行者","技神","刀","曲剣","二刀","妖刀","ガード","両手持ち","連続時","神秘","状態異常","近接","スタミナ","カット","アーツ","リゲイン","咆哮"],"occurrence":"両方あり","sortOrder":351,"category":"執行者"},{"name":"【執行者】アビリティ発動時、HPをゆっくりと回復","amount":"毎秒最大HP×0.0025+3の回復（60秒）","calc":null,"stackable":false,"target":"アビリティ発動時","conditional":true,"condition":null,"importance":10,"note":null,"tags":["執行者","技神","刀","曲剣","二刀","妖刀","ガード","両手持ち","連続時","神秘","状態異常","近接","スタミナ","カット","アーツ","リゲイン","咆哮"],"occurrence":"深層のみ","sortOrder":352,"category":"執行者"},{"name":"【学者】スキルの進捗率の低下を抑制","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["学者#HP","神秘","技量","状態異常","アイテム","ポーチ","味方","敵を倒したとき","ルーン#アーツ","スキル"],"occurrence":"通常のみ","sortOrder":353,"category":"学者"},{"name":"【学者】スキル使用時、対象に含まれた味方の攻撃力上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["学者#HP","神秘","技量","状態異常","アイテム","ポーチ","味方","敵を倒したとき","ルーン#アーツ","スキル"],"occurrence":"通常のみ","sortOrder":354,"category":"学者"},{"name":"【学者】スキルによる標本が増える度、ルーンを取得","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["学者#HP","神秘","技量","状態異常","アイテム","ポーチ","味方","敵を倒したとき","ルーン#アーツ","スキル"],"occurrence":"通常のみ","sortOrder":355,"category":"学者"},{"name":"【学者】アーツでリンクした敵対象に、継続ダメージ","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["学者#HP","神秘","技量","状態異常","アイテム","ポーチ","味方","敵を倒したとき","ルーン#アーツ","スキル"],"occurrence":"通常のみ","sortOrder":356,"category":"学者"},{"name":"【学者】精神力上昇、生命力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["技神学者","学者","HP","神秘","技量","状態異常","アイテム","ポーチ","味方","敵を倒したとき","ルーン#アーツ","スキル","FP"],"occurrence":"深層のみ","sortOrder":357,"category":"学者"},{"name":"【学者】持久力/技量上昇、知力/神秘低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["学者#HP","神秘","技量","状態異常","アイテム","ポーチ","味方","敵を倒したとき","ルーン#アーツ","スキル","スタミナ"],"occurrence":"深層のみ","sortOrder":358,"category":"学者"},{"name":"【学者】スキルを自身に使用時、FP消費軽減","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["学者#HP","神秘","技量","状態異常","アイテム","ポーチ","味方","敵を倒したとき","ルーン","アーツ","スキル","FP"],"occurrence":"深層のみ","sortOrder":359,"category":"学者"},{"name":"【葬儀屋】アーツ発動時、攻撃力上昇","amount":"すべての攻撃を強化+18.0%","calc":"乗算","stackable":false,"target":"すべての攻撃を強化","conditional":false,"condition":null,"importance":10,"note":null,"tags":["葬儀屋","近接","アーツ"],"occurrence":"通常のみ","sortOrder":360,"category":"葬儀屋"},{"name":"【葬儀屋】アーツ発動時、触れた味方のHP回復","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["葬儀屋","HP","味方","リゲイン","アーツ"],"occurrence":"通常のみ","sortOrder":361,"category":"葬儀屋"},{"name":"【葬儀屋】連撃の最終攻撃命中時、攻撃力上昇","amount":"すべての攻撃を強化+16.0%","calc":"乗算","stackable":false,"target":"すべての攻撃を強化","conditional":false,"condition":null,"importance":10,"note":null,"tags":["葬儀屋","近接","攻撃連続"],"occurrence":"通常のみ","sortOrder":362,"category":"葬儀屋"},{"name":"【葬儀屋】祈祷を使用して、自身に補助効果発生時物理攻撃力上昇","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["葬儀屋","祈祷","物理攻撃"],"occurrence":"通常のみ","sortOrder":363,"category":"葬儀屋"},{"name":"【葬儀屋】技量上昇、生命力/信仰低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["葬儀屋","技量","HP","信仰"],"occurrence":"両方あり","sortOrder":364,"category":"葬儀屋"},{"name":"【葬儀屋】精神力/信仰上昇、筋力低下","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["葬儀屋","FP","信仰","筋力"],"occurrence":"両方あり","sortOrder":365,"category":"葬儀屋"},{"name":"【葬儀屋】アーツ発動後、スキル再使用可能","amount":null,"calc":null,"stackable":false,"target":null,"conditional":false,"condition":null,"importance":10,"note":null,"tags":["葬儀屋","アーツ","スキル"],"occurrence":"深層のみ","sortOrder":366,"category":"葬儀屋"},{"name":"短剣の攻撃力上昇","amount":"短剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"短剣の攻撃力","conditional":true,"condition":"短剣の攻撃時","importance":8,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["短剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":367,"category":"武器：短剣"},{"name":"短剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"短剣の攻撃時","importance":6,"note":"クールタイムは約1秒。","tags":["短剣","近接","HP"],"occurrence":"両方あり","sortOrder":368,"category":"武器：短剣"},{"name":"短剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"短剣の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["短剣","近接","FP"],"occurrence":"両方あり","sortOrder":369,"category":"武器：短剣"},{"name":"短剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"短剣を3つ以上所持時","importance":9,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["短剣","近接","近接攻撃"],"occurrence":"両方あり","sortOrder":370,"category":"武器：短剣"},{"name":"潜在する力から、短剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["短剣","発見力"],"occurrence":"両方あり","sortOrder":371,"category":"武器：短剣"},{"name":"直剣の攻撃力上昇","amount":"直剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"直剣の攻撃力","conditional":true,"condition":"直剣の攻撃時","importance":6,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["直剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":372,"category":"武器：直剣"},{"name":"直剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"直剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["直剣","近接","HP"],"occurrence":"両方あり","sortOrder":373,"category":"武器：直剣"},{"name":"直剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"直剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["直剣","近接","FP"],"occurrence":"両方あり","sortOrder":374,"category":"武器：直剣"},{"name":"直剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"直剣を3つ以上所持時","importance":8,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["直剣","近接","近接攻撃"],"occurrence":"両方あり","sortOrder":375,"category":"武器：直剣"},{"name":"潜在する力から、直剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["直剣","発見力","探索"],"occurrence":"両方あり","sortOrder":376,"category":"武器：直剣"},{"name":"大剣の攻撃力上昇","amount":"大剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"大剣の攻撃力","conditional":true,"condition":"大剣の攻撃時","importance":8,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["大剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":377,"category":"武器：大剣"},{"name":"大剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"大剣の攻撃時","importance":6,"note":"クールタイムは約1秒。","tags":["大剣","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":378,"category":"武器：大剣"},{"name":"大剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"大剣の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["大剣","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":379,"category":"武器：大剣"},{"name":"大剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"大剣を3つ以上所持時","importance":9,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["大剣","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":380,"category":"武器：大剣"},{"name":"潜在する力から、大剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["大剣","発見力","探索"],"occurrence":"両方あり","sortOrder":381,"category":"武器：大剣"},{"name":"特大剣の攻撃力上昇","amount":"特大剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"特大剣の攻撃力","conditional":true,"condition":"特大剣の攻撃時","importance":7,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["特大剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":382,"category":"武器：特大剣"},{"name":"特大剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"特大剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["特大剣","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":383,"category":"武器：特大剣"},{"name":"特大剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"特大剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["特大剣","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":384,"category":"武器：特大剣"},{"name":"特大剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"特大剣を3つ以上所持時","importance":8,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["特大剣","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":385,"category":"武器：特大剣"},{"name":"潜在する力から、特大剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["特大剣","発見力","探索"],"occurrence":"両方あり","sortOrder":386,"category":"武器：特大剣"},{"name":"刺剣の攻撃力上昇","amount":"刺剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"刺剣の攻撃力","conditional":true,"condition":"刺剣の攻撃時","importance":6,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["刺剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":387,"category":"武器：刺剣"},{"name":"刺剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"刺剣の攻撃時","importance":6,"note":"クールタイムは約1秒。","tags":["刺剣","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":388,"category":"武器：刺剣"},{"name":"刺剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"刺剣の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["刺剣","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":389,"category":"武器：刺剣"},{"name":"刺剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"刺剣を3つ以上所持時","importance":9,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["刺剣","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":390,"category":"武器：刺剣"},{"name":"潜在する力から、刺剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["刺剣","発見力","探索"],"occurrence":"両方あり","sortOrder":391,"category":"武器：刺剣"},{"name":"重刺剣の攻撃力上昇","amount":"重刺剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"重刺剣の攻撃力","conditional":true,"condition":"重刺剣の攻撃時","importance":5,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["重刺剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":392,"category":"武器：重刺剣"},{"name":"重刺剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"重刺剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["重刺剣","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":393,"category":"武器：重刺剣"},{"name":"重刺剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"重刺剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["重刺剣","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":394,"category":"武器：重刺剣"},{"name":"重刺剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"重刺剣を3つ以上所持時","importance":8,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["重刺剣","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":395,"category":"武器：重刺剣"},{"name":"潜在する力から、重刺剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["重刺剣","発見力","探索"],"occurrence":"両方あり","sortOrder":396,"category":"武器：重刺剣"},{"name":"曲剣の攻撃力上昇","amount":"曲剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"曲剣の攻撃力","conditional":true,"condition":"曲剣の攻撃時","importance":8,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["曲剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":397,"category":"武器：曲剣"},{"name":"曲剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"曲剣の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["曲剣","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":398,"category":"武器：曲剣"},{"name":"曲剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"曲剣の攻撃時","importance":6,"note":"クールタイムは約1秒。","tags":["曲剣","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":399,"category":"武器：曲剣"},{"name":"曲剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"曲剣を3つ以上所持時","importance":9,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["曲剣","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":400,"category":"武器：曲剣"},{"name":"潜在する力から、曲剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["曲剣","発見力","探索"],"occurrence":"両方あり","sortOrder":401,"category":"武器：曲剣"},{"name":"大曲剣の攻撃力上昇","amount":"大曲剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"大曲剣の攻撃力","conditional":true,"condition":"大曲剣の攻撃時","importance":6,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["大曲剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":402,"category":"武器：大曲剣"},{"name":"大曲剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"大曲剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["大曲剣","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":403,"category":"武器：大曲剣"},{"name":"大曲剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"大曲剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["大曲剣","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":404,"category":"武器：大曲剣"},{"name":"大曲剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"大曲剣を3つ以上所持時","importance":6,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["大曲剣","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":405,"category":"武器：大曲剣"},{"name":"潜在する力から、大曲剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["大曲剣","発見力","探索"],"occurrence":"両方あり","sortOrder":406,"category":"武器：大曲剣"},{"name":"刀の攻撃力上昇","amount":"刀攻撃力+9%","calc":"乗算","stackable":false,"target":"刀の攻撃力","conditional":true,"condition":"刀の攻撃時","importance":10,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["刀","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":407,"category":"武器：刀"},{"name":"刀の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"刀の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["刀","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":408,"category":"武器：刀"},{"name":"刀の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"刀の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["刀","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":409,"category":"武器：刀"},{"name":"刀の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"刀を3つ以上所持時","importance":9,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["刀","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":410,"category":"武器：刀"},{"name":"潜在する力から、刀を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["刀","発見力","探索"],"occurrence":"両方あり","sortOrder":411,"category":"武器：刀"},{"name":"両刃剣の攻撃力上昇","amount":"両刃剣の攻撃力+9%","calc":"乗算","stackable":false,"target":"両刃剣の攻撃力","conditional":true,"condition":"両刃剣の攻撃時","importance":3,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["両刃剣","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":412,"category":"武器：両刃剣"},{"name":"両刃剣の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"両刃剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["両刃剣","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":413,"category":"武器：両刃剣"},{"name":"両刃剣の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"両刃剣の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["両刃剣","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":414,"category":"武器：両刃剣"},{"name":"両刃剣の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"両刃剣を3つ以上所持時","importance":3,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["両刃剣","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":415,"category":"武器：両刃剣"},{"name":"潜在する力から、両刃剣を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["両刃剣","発見力","探索"],"occurrence":"両方あり","sortOrder":416,"category":"武器：両刃剣"},{"name":"斧の攻撃力上昇","amount":"斧の攻撃力+9%","calc":"乗算","stackable":false,"target":"斧の攻撃力","conditional":true,"condition":"斧の攻撃時","importance":7,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["斧","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":417,"category":"武器：斧"},{"name":"斧の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"斧の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["斧","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":418,"category":"武器：斧"},{"name":"斧の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"斧の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["斧","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":419,"category":"武器：斧"},{"name":"斧の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"斧を3つ以上所持時","importance":6,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["斧","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":420,"category":"武器：斧"},{"name":"潜在する力から、斧を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["斧","発見力","探索"],"occurrence":"両方あり","sortOrder":421,"category":"武器：斧"},{"name":"大斧の攻撃力上昇","amount":"大斧の攻撃力+9%","calc":"乗算","stackable":false,"target":"大斧の攻撃力","conditional":true,"condition":"大斧の攻撃時","importance":3,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["大斧","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":422,"category":"武器：大斧"},{"name":"大斧の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"大斧の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["大斧","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":423,"category":"武器：大斧"},{"name":"大斧の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"大斧の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["大斧","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":424,"category":"武器：大斧"},{"name":"大斧の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"大斧を3つ以上所持時","importance":1,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["大斧","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":425,"category":"武器：大斧"},{"name":"潜在する力から、大斧を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["大斧","発見力","探索"],"occurrence":"両方あり","sortOrder":426,"category":"武器：大斧"},{"name":"槌の攻撃力上昇","amount":"槌の攻撃力+9%","calc":"乗算","stackable":false,"target":"槌の攻撃力","conditional":true,"condition":"槌の攻撃時","importance":6,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["槌","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":427,"category":"武器：槌"},{"name":"槌の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"槌の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["槌","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":428,"category":"武器：槌"},{"name":"槌の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"槌の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["槌","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":429,"category":"武器：槌"},{"name":"槌の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"槌を3つ以上所持時","importance":6,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["槌","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":430,"category":"武器：槌"},{"name":"潜在する力から、槌を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["槌","発見力","探索"],"occurrence":"両方あり","sortOrder":431,"category":"武器：槌"},{"name":"フレイルの攻撃力上昇","amount":"フレイルの攻撃力+9%","calc":"乗算","stackable":false,"target":"フレイルの攻撃力","conditional":true,"condition":"フレイルの攻撃時","importance":1,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["フレイル","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":432,"category":"武器：フレイル"},{"name":"フレイルの攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"フレイルの攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["フレイル","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":433,"category":"武器：フレイル"},{"name":"フレイルの攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"フレイルの攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["フレイル","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":434,"category":"武器：フレイル"},{"name":"フレイルの武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"フレイルを3つ以上所持時","importance":1,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["フレイル","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":435,"category":"武器：フレイル"},{"name":"潜在する力から、フレイルを見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["フレイル","発見力","探索"],"occurrence":"両方あり","sortOrder":436,"category":"武器：フレイル"},{"name":"大槌の攻撃力上昇","amount":"大槌の攻撃力+9%","calc":"乗算","stackable":false,"target":"大槌の攻撃力","conditional":true,"condition":"大槌の攻撃時","importance":7,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["大槌","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":437,"category":"武器：大槌"},{"name":"大槌の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"大槌の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["大槌","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":438,"category":"武器：大槌"},{"name":"大槌の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"大槌の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["大槌","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":439,"category":"武器：大槌"},{"name":"大槌の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"大槌を3つ以上所持時","importance":8,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["大槌","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":440,"category":"武器：大槌"},{"name":"潜在する力から、大槌を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":6,"note":null,"tags":["大槌","発見力","探索"],"occurrence":"両方あり","sortOrder":441,"category":"武器：大槌"},{"name":"特大武器の攻撃力上昇","amount":"特大武器攻撃力+9%","calc":"乗算","stackable":false,"target":"特大武器の攻撃力","conditional":true,"condition":"特大武器の攻撃時","importance":10,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["特大武器","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":442,"category":"武器：特大武器"},{"name":"特大武器の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"特大武器の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["特大武器","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":443,"category":"武器：特大武器"},{"name":"特大武器の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"特大武器の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["特大武器","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":444,"category":"武器：特大武器"},{"name":"特大武器の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"特大武器を3つ以上所持時","importance":10,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["特大武器","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":445,"category":"武器：特大武器"},{"name":"潜在する力から、特大武器を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["特大武器","発見力","探索"],"occurrence":"両方あり","sortOrder":446,"category":"武器：特大武器"},{"name":"槍の攻撃力上昇","amount":"槍の攻撃力+9%","calc":"乗算","stackable":false,"target":"槍の攻撃力","conditional":true,"condition":"槍の攻撃時","importance":3,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["槍","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":447,"category":"武器：槍"},{"name":"槍の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"槍の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["槍","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":448,"category":"武器：槍"},{"name":"槍の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"槍の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["槍","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":449,"category":"武器：槍"},{"name":"槍の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"槍を3つ以上所持時","importance":2,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["槍","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":450,"category":"武器：槍"},{"name":"潜在する力から、槍を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["槍","発見力","探索"],"occurrence":"両方あり","sortOrder":451,"category":"武器：槍"},{"name":"大槍の攻撃力上昇","amount":"大槍攻撃力+9%","calc":"乗算","stackable":false,"target":"大槍の攻撃力","conditional":true,"condition":"大槍の攻撃時","importance":8,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["大槍","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":452,"category":"武器：大槍"},{"name":"大槍の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"大槍の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["大槍","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":453,"category":"武器：大槍"},{"name":"大槍の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"大槍の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["大槍","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":454,"category":"武器：大槍"},{"name":"大槍の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"大槍を3つ以上所持時","importance":8,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["大槍","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":455,"category":"武器：大槍"},{"name":"潜在する力から、大槍を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["大槍","発見力","探索"],"occurrence":"両方あり","sortOrder":456,"category":"武器：大槍"},{"name":"斧槍の攻撃力上昇","amount":"斧槍攻撃力+9%","calc":"乗算","stackable":false,"target":"斧槍の攻撃力","conditional":true,"condition":"斧槍の攻撃時","importance":9,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["斧槍","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":457,"category":"武器：斧槍"},{"name":"斧槍の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"斧槍の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["斧槍","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":458,"category":"武器：斧槍"},{"name":"斧槍の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"斧槍の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["斧槍","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":459,"category":"武器：斧槍"},{"name":"斧槍の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"斧槍を3つ以上所持時","importance":8,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["斧槍","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":460,"category":"武器：斧槍"},{"name":"潜在する力から、斧槍を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":3,"note":null,"tags":["斧槍","発見力","探索"],"occurrence":"両方あり","sortOrder":461,"category":"武器：斧槍"},{"name":"鎌の攻撃力上昇","amount":"鎌の攻撃力+9%","calc":"乗算","stackable":false,"target":"鎌の攻撃力","conditional":true,"condition":"鎌の攻撃時","importance":8,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["鎌","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":462,"category":"武器：鎌"},{"name":"鎌の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"鎌の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["鎌","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":463,"category":"武器：鎌"},{"name":"鎌の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"鎌の攻撃時","importance":9,"note":"クールタイムは約1秒。","tags":["鎌","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":464,"category":"武器：鎌"},{"name":"鎌の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"鎌を3つ以上所持時","importance":10,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["鎌","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":465,"category":"武器：鎌"},{"name":"潜在する力から、鎌を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":9,"note":null,"tags":["鎌","発見力","探索"],"occurrence":"両方あり","sortOrder":466,"category":"武器：鎌"},{"name":"鞭の攻撃力上昇","amount":"鞭の攻撃力+9%","calc":"乗算","stackable":false,"target":"鞭の攻撃力","conditional":true,"condition":"鞭の攻撃時","importance":4,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["鞭","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":467,"category":"武器：鞭"},{"name":"鞭の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"鞭の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["鞭","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":468,"category":"武器：鞭"},{"name":"鞭の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"鞭の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["鞭","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":469,"category":"武器：鞭"},{"name":"鞭の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"鞭を3つ以上所持時","importance":2,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["鞭","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":470,"category":"武器：鞭"},{"name":"潜在する力から、鞭を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":4,"note":null,"tags":["鞭","発見力","探索"],"occurrence":"両方あり","sortOrder":471,"category":"武器：鞭"},{"name":"拳の攻撃力上昇","amount":"拳攻撃力+9%","calc":"乗算","stackable":false,"target":"拳の攻撃力","conditional":true,"condition":"拳の攻撃時","importance":8,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["拳","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":472,"category":"武器：拳"},{"name":"拳の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"拳の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["拳","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":473,"category":"武器：拳"},{"name":"拳の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"拳の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["拳","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":474,"category":"武器：拳"},{"name":"拳の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"拳を3つ以上所持時","importance":8,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["拳","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":475,"category":"武器：拳"},{"name":"潜在する力から、拳を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["拳","発見力","探索"],"occurrence":"両方あり","sortOrder":476,"category":"武器：拳"},{"name":"爪の攻撃力上昇","amount":"爪の攻撃力+9%","calc":"乗算","stackable":false,"target":"爪の攻撃力","conditional":true,"condition":"爪の攻撃時","importance":6,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["爪","近接","物理攻撃"],"occurrence":"両方あり","sortOrder":477,"category":"武器：爪"},{"name":"爪の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"爪の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["爪","近接","HP","リゲイン"],"occurrence":"両方あり","sortOrder":478,"category":"武器：爪"},{"name":"爪の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"爪の攻撃時","importance":5,"note":"クールタイムは約1秒。","tags":["爪","近接","FP","リゲイン"],"occurrence":"両方あり","sortOrder":479,"category":"武器：爪"},{"name":"爪の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+20%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"爪を3つ以上所持時","importance":3,"note":"条件の武器種以外の攻撃にも適用される。","tags":["爪","近接","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":480,"category":"武器：爪"},{"name":"潜在する力から、爪を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["爪","発見力","探索"],"occurrence":"両方あり","sortOrder":481,"category":"武器：爪"},{"name":"弓の攻撃力上昇","amount":"弓攻撃力+6%","calc":"乗算","stackable":false,"target":"弓の攻撃力","conditional":true,"condition":"弓の攻撃時","importance":9,"note":"物理・属性攻撃力ではなく与ダメージが上昇する。","tags":["弓","遠隔","物理攻撃"],"occurrence":"両方あり","sortOrder":482,"category":"武器：弓"},{"name":"弓の攻撃でHP回復","amount":"HPを15回復","calc":"加算","stackable":false,"target":"HP","conditional":true,"condition":"弓の攻撃時","importance":8,"note":"クールタイムは約1秒。","tags":["弓","遠隔","HP","リゲイン"],"occurrence":"両方あり","sortOrder":483,"category":"武器：弓"},{"name":"弓の攻撃でFP回復","amount":"FPを2回復","calc":"加算","stackable":false,"target":"FP","conditional":true,"condition":"弓の攻撃時","importance":9,"note":"クールタイムは約1秒。","tags":["弓","遠隔","FP","リゲイン"],"occurrence":"両方あり","sortOrder":484,"category":"武器：弓"},{"name":"弓の武器種を3つ以上装備していると攻撃力上昇","amount":"攻撃力+10%","calc":"乗算","stackable":false,"target":"攻撃力","conditional":true,"condition":"弓を3つ以上所持時","importance":10,"note":"条件の武器種以外の攻撃にも適用。異なる武器種は重ね掛け可能。","tags":["弓","遠隔","3つ以上装備","近接攻撃"],"occurrence":"両方あり","sortOrder":485,"category":"武器：弓"},{"name":"潜在する力から、弓を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":7,"note":null,"tags":["弓","発見力","探索"],"occurrence":"両方あり","sortOrder":486,"category":"武器：弓"},{"name":"潜在する力から、大弓を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["大弓","発見力","探索"],"occurrence":"両方あり","sortOrder":487,"category":"武器：大弓"},{"name":"潜在する力から、クロスボウを見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":8,"note":null,"tags":["クロスボウ","発見力","探索"],"occurrence":"両方あり","sortOrder":488,"category":"武器：クロスボウ"},{"name":"潜在する力から、バリスタを見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":2,"note":null,"tags":["バリスタ","発見力","探索"],"occurrence":"両方あり","sortOrder":489,"category":"武器：バリスタ"},{"name":"小盾の武器種を3つ以上装備していると最大HP上昇","amount":"最大HP+200","calc":"加算","stackable":false,"target":"最大HP","conditional":true,"condition":"小盾を3つ以上所持時","importance":4,"note":"対象武器種：小盾・中盾・大盾。異なる武器種の効果は重ね掛け可能","tags":["小盾","盾","ガード","HP","3つ以上装備"],"occurrence":"両方あり","sortOrder":490,"category":"武器：小盾"},{"name":"潜在する力から、小盾を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":5,"note":null,"tags":["小盾","発見力","探索"],"occurrence":"両方あり","sortOrder":491,"category":"武器：小盾"},{"name":"中盾の武器種を3つ以上装備していると最大HP上昇","amount":"最大HP+200","calc":"加算","stackable":false,"target":"最大HP","conditional":true,"condition":"中盾を3つ以上所持時","importance":1,"note":"対象武器種：小盾・中盾・大盾。異なる武器種の効果は重ね掛け可能","tags":["中盾","盾","ガード","HP","3つ以上装備"],"occurrence":"両方あり","sortOrder":492,"category":"武器：中盾"},{"name":"潜在する力から、中盾を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":1,"note":null,"tags":["中盾","発見力","探索"],"occurrence":"両方あり","sortOrder":493,"category":"武器：中盾"},{"name":"大盾の武器種を3つ以上装備していると最大HP上昇","amount":"最大HP+200","calc":"加算","stackable":false,"target":"最大HP","conditional":true,"condition":"大盾を3つ以上所持時","importance":7,"note":"対象武器種：小盾・中盾・大盾。異なる武器種の効果は重ね掛け可能","tags":["大盾","盾","ガード","HP","3つ以上装備"],"occurrence":"両方あり","sortOrder":494,"category":"武器：大盾"},{"name":"潜在する力から、大盾を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":null,"tags":["大盾","発見力","探索"],"occurrence":"両方あり","sortOrder":495,"category":"武器：大盾"},{"name":"杖の武器種を3つ以上装備していると最大FP上昇","amount":"最大FP+50","calc":"加算","stackable":false,"target":"最大FP","conditional":true,"condition":"杖を3つ以上所持時","importance":9,"note":"対象武器種：杖・聖印。異なる武器種の効果は重ね掛け可能","tags":["杖","魔術","FP"],"occurrence":"両方あり","sortOrder":496,"category":"武器：杖"},{"name":"潜在する力から、杖を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":10,"note":null,"tags":["FP","杖","発見力","探索"],"occurrence":"両方あり","sortOrder":497,"category":"武器：杖"},{"name":"聖印の武器種を3つ以上装備していると最大FP上昇","amount":"最大FP+50","calc":"加算","stackable":false,"target":"最大FP","conditional":true,"condition":"聖印を3つ以上所持時","importance":9,"note":"対象武器種：杖・聖印。異なる武器種の効果は重ね掛け可能","tags":["聖印","祈祷","FP","3つ以上装備"],"occurrence":"両方あり","sortOrder":498,"category":"武器：聖印"},{"name":"潜在する力から、聖印を見つけやすくなる","amount":"記載しない","calc":"計算しない","stackable":false,"target":"-","conditional":false,"condition":"-","importance":9,"note":null,"tags":["聖印","発見力","探索"],"occurrence":"両方あり","sortOrder":499,"category":"武器：聖印"}];

/* ---------- 攻撃力系スキルの「対象プール」データ（出典：ユーザー提供 calc_data.json の DAMAGE_MAP）
   同じtargetを持つスキル同士が同じ強化枠を共有する（ビルド計算のグループ化に使用） ---------- */
const DAMAGE_TABLE = {"近接攻撃力上昇":{"target":"近接攻撃力上昇","pct":5.0,"stacks":true},"戦技攻撃力上昇":{"target":"戦技攻撃力上昇","pct":15.0,"stacks":true},"通常攻撃の1段目強化":{"target":"通常攻撃の1段目強化","pct":15.0,"stacks":true},"致命の一撃強化":{"target":"致命の一撃強化","pct":17.0,"stacks":true},"致命の一撃強化+1":{"target":"致命の一撃強化+1","pct":24.0,"stacks":true},"咆哮とブレス強化":{"target":"咆哮とブレス強化","pct":15.0,"stacks":true},"武器の持ち替え時、物理攻撃力上昇":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"属性攻撃力が付加された時、属性攻撃力上昇":{"target":"すべての攻撃を強化","pct":10.0,"stacks":true},"攻撃を受けると攻撃力上昇":{"target":"すべての攻撃を強化","pct":15.0,"stacks":false},"輝剣の魔術を強化":{"target":"輝剣の魔術を強化","pct":12.0,"stacks":true},"石掘りの魔術を強化":{"target":"石掘りの魔術を強化","pct":12.0,"stacks":true},"カーリアの剣の魔術を強化":{"target":"カーリアの剣の魔術を強化","pct":12.0,"stacks":true},"不可視の魔術を強化":{"target":"不可視の魔術を強化","pct":12.0,"stacks":true},"結晶人の魔術を強化":{"target":"結晶人の魔術を強化","pct":12.0,"stacks":true},"重力の魔術を強化":{"target":"重力の魔術を強化","pct":12.0,"stacks":true},"茨の魔術を強化":{"target":"茨の魔術を強化","pct":12.0,"stacks":true},"黄金律原理主義の祈祷を強化":{"target":"黄金律原理主義の祈祷を強化","pct":12.0,"stacks":true},"王都古竜信仰の祈祷を強化":{"target":"王都古竜信仰の祈祷を強化","pct":12.0,"stacks":true},"巨人の火の祈祷を強化":{"target":"巨人の火の祈祷を強化","pct":12.0,"stacks":true},"神狩りの祈祷を強化":{"target":"神狩りの祈祷を強化","pct":12.0,"stacks":true},"獣の祈祷を強化":{"target":"獣の祈祷を強化","pct":12.0,"stacks":true},"狂い火の祈祷を強化":{"target":"狂い火の祈祷を強化","pct":12.0,"stacks":true},"竜餐の祈祷を強化":{"target":"竜餐の祈祷を強化","pct":12.0,"stacks":true},"周囲で毒／腐敗状態の発生時、攻撃力上昇":{"target":"すべての攻撃を強化","pct":12.0,"stacks":false},"【鉄の目】アーツ発動後、刺突カウンター強化":{"target":"刺突カウンターを強化","pct":20.0,"stacks":false},"【無頼漢】スキル中に攻撃を受けると攻撃力と最大スタミナ上昇":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"【復讐者】ファミリーと共闘中の間、自身を強化":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"【陰者】アーツ発動時、自身が出血状態になり、攻撃力上昇":{"target":"すべての攻撃を強化","pct":16.0,"stacks":false},"【陰者】属性痕を集めた時、「魔術の地」が発動":{"target":"魔力攻撃力を強化","pct":22.5,"stacks":false},"【執行者】スキル中の攻撃力上昇、攻撃時にカット率低下":{"target":"妖刀の攻撃を強化","pct":35.0,"stacks":false},"【葬儀屋】アーツ発動時、攻撃力上昇":{"target":"すべての攻撃を強化","pct":18.0,"stacks":false},"【葬儀屋】連撃の最終攻撃命中時、攻撃力上昇":{"target":"すべての攻撃を強化","pct":16.0,"stacks":false},"短剣の攻撃力上昇":{"target":"短剣の攻撃力上昇","pct":9.0,"stacks":true},"直剣の攻撃力上昇":{"target":"直剣の攻撃力上昇","pct":9.0,"stacks":true},"大剣の攻撃力上昇":{"target":"大剣の攻撃力上昇","pct":9.0,"stacks":true},"特大剣の攻撃力上昇":{"target":"特大剣の攻撃力上昇","pct":9.0,"stacks":true},"刺剣の攻撃力上昇":{"target":"刺剣の攻撃力上昇","pct":9.0,"stacks":true},"重刺剣の攻撃力上昇":{"target":"重刺剣の攻撃力上昇","pct":9.0,"stacks":true},"曲剣の攻撃力上昇":{"target":"曲剣の攻撃力上昇","pct":9.0,"stacks":true},"大曲剣の攻撃力上昇":{"target":"大曲剣の攻撃力上昇","pct":9.0,"stacks":true},"刀の攻撃力上昇":{"target":"刀の攻撃力上昇","pct":9.0,"stacks":true},"両刃剣の攻撃力上昇":{"target":"両刃剣の攻撃力上昇","pct":9.0,"stacks":true},"斧の攻撃力上昇":{"target":"斧の攻撃力上昇","pct":9.0,"stacks":true},"大斧の攻撃力上昇":{"target":"大斧の攻撃力上昇","pct":9.0,"stacks":true},"槌の攻撃力上昇":{"target":"槌の攻撃力上昇","pct":9.0,"stacks":true},"フレイルの攻撃力上昇":{"target":"フレイルの攻撃力上昇","pct":9.0,"stacks":true},"大槌の攻撃力上昇":{"target":"大槌の攻撃力上昇","pct":9.0,"stacks":true},"特大武器の攻撃力上昇":{"target":"特大武器の攻撃力上昇","pct":9.0,"stacks":true},"槍の攻撃力上昇":{"target":"槍の攻撃力上昇","pct":9.0,"stacks":true},"大槍の攻撃力上昇":{"target":"大槍の攻撃力上昇","pct":9.0,"stacks":true},"斧槍の攻撃力上昇":{"target":"斧槍の攻撃力上昇","pct":9.0,"stacks":true},"鎌の攻撃力上昇":{"target":"鎌の攻撃力上昇","pct":9.0,"stacks":true},"鞭の攻撃力上昇":{"target":"鞭の攻撃力上昇","pct":9.0,"stacks":true},"拳の攻撃力上昇":{"target":"拳の攻撃力上昇","pct":9.0,"stacks":true},"爪の攻撃力上昇":{"target":"爪の攻撃力上昇","pct":9.0,"stacks":true},"弓の攻撃力上昇":{"target":"弓の攻撃力上昇","pct":6.0,"stacks":true},"短剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"直剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"大剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"特大剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"刺剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"重刺剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"曲剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"大曲剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"刀の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"両刃剣の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"斧の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"大斧の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"槌の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"フレイルの武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"大槌の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"特大武器の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"槍の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"大槍の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"斧槍の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"鎌の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"鞭の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"拳の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"爪の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"弓の武器種を3つ以上装備していると攻撃力上昇":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"属性攻撃力上昇":{"target":"属性攻撃力上昇","pct":5.0,"stacks":true},"属性攻撃力上昇+1":{"target":"属性攻撃力上昇","pct":8.0,"stacks":true},"属性攻撃力上昇+2":{"target":"属性攻撃力上昇","pct":10.0,"stacks":true},"物理攻撃力上昇":{"target":"物理攻撃力上昇","pct":4.0,"stacks":true},"物理攻撃力上昇+1":{"target":"物理攻撃力上昇","pct":5.0,"stacks":true},"物理攻撃力上昇+2":{"target":"物理攻撃力上昇","pct":6.0,"stacks":true},"物理攻撃力上昇+3":{"target":"物理攻撃力上昇","pct":10.5,"stacks":true},"物理攻撃力上昇+4":{"target":"物理攻撃力上昇","pct":12.0,"stacks":true},"魔力攻撃力上昇":{"target":"魔力攻撃力上昇","pct":4.0,"stacks":true},"魔力攻撃力上昇+1":{"target":"魔力攻撃力上昇","pct":5.0,"stacks":true},"魔力攻撃力上昇+2":{"target":"魔力攻撃力上昇","pct":6.0,"stacks":true},"魔力攻撃力上昇+3":{"target":"魔力攻撃力上昇","pct":10.0,"stacks":true},"魔力攻撃力上昇+4":{"target":"魔力攻撃力上昇","pct":12.0,"stacks":true},"炎攻撃力上昇":{"target":"炎攻撃力上昇","pct":4.0,"stacks":true},"炎攻撃力上昇+1":{"target":"炎攻撃力上昇","pct":5.0,"stacks":true},"炎攻撃力上昇+2":{"target":"炎攻撃力上昇","pct":6.0,"stacks":true},"炎攻撃力上昇+3":{"target":"炎攻撃力上昇","pct":10.5,"stacks":true},"炎攻撃力上昇+4":{"target":"炎攻撃力上昇","pct":12.0,"stacks":true},"雷攻撃力上昇":{"target":"雷攻撃力上昇","pct":4.0,"stacks":true},"雷攻撃力上昇+1":{"target":"雷攻撃力上昇","pct":5.0,"stacks":true},"雷攻撃力上昇+2":{"target":"雷攻撃力上昇","pct":6.0,"stacks":true},"雷攻撃力上昇+3":{"target":"雷攻撃力上昇","pct":10.5,"stacks":true},"雷攻撃力上昇+4":{"target":"雷攻撃力上昇","pct":12.0,"stacks":true},"聖攻撃力上昇":{"target":"聖攻撃力上昇","pct":4.0,"stacks":true},"聖攻撃力上昇+1":{"target":"聖攻撃力上昇","pct":5.0,"stacks":true},"聖攻撃力上昇+2":{"target":"聖攻撃力上昇","pct":6.0,"stacks":true},"聖攻撃力上昇+3":{"target":"聖攻撃力上昇","pct":10.5,"stacks":true},"聖攻撃力上昇+4":{"target":"聖攻撃力上昇","pct":12.0,"stacks":true},"魔術強化":{"target":"魔術強化","pct":4.0,"stacks":true},"魔術強化+1":{"target":"魔術強化","pct":8.0,"stacks":true},"魔術強化+2":{"target":"魔術強化","pct":10.0,"stacks":true},"祈祷強化":{"target":"祈祷強化","pct":5.0,"stacks":true},"祈祷強化+1":{"target":"祈祷強化","pct":8.5,"stacks":true},"祈祷強化+2":{"target":"祈祷強化","pct":10.0,"stacks":true},"ガードカウンター強化":{"target":"ガードカウンター強化","pct":17.0,"stacks":true},"ガードカウンター強化+1":{"target":"ガードカウンター強化","pct":25.0,"stacks":true},"ガードカウンター強化+2":{"target":"ガードカウンター強化","pct":29.0,"stacks":true},"脂アイテム使用時、追加で物理攻撃力上昇":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"脂アイテム使用時、追加で物理攻撃力上昇+1":{"target":"すべての攻撃を強化","pct":17.0,"stacks":false},"脂アイテム使用時、追加で物理攻撃力上昇+2":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"投擲壺の攻撃力上昇":{"target":"投擲壺の攻撃力上昇","pct":15.0,"stacks":true},"投擲壺の攻撃力上昇+1":{"target":"投擲壺の攻撃力上昇","pct":30.0,"stacks":true},"投擲ナイフの攻撃力上昇":{"target":"投擲ナイフの攻撃力上昇","pct":15.0,"stacks":true},"投擲ナイフの攻撃力上昇+1":{"target":"投擲ナイフの攻撃力上昇","pct":30.0,"stacks":true},"輝石、重力石アイテムの攻撃力上昇":{"target":"輝石、重力石アイテムの攻撃力上昇","pct":15.0,"stacks":true},"輝石、重力石アイテムの攻撃力上昇+1":{"target":"輝石、重力石アイテムの攻撃力上昇","pct":30.0,"stacks":true},"調香術強化":{"target":"調香術強化","pct":14.0,"stacks":true},"調香術強化+1":{"target":"調香術強化","pct":30.0,"stacks":true},"毒状態の敵に対する攻撃を強化":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"毒状態の敵に対する攻撃を強化+1":{"target":"すべての攻撃を強化","pct":16.0,"stacks":false},"毒状態の敵に対する攻撃を強化+2":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"腐敗状態の敵に対する攻撃を強化":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"腐敗状態の敵に対する攻撃を強化+1":{"target":"すべての攻撃を強化","pct":16.0,"stacks":false},"腐敗状態の敵に対する攻撃を強化+2":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"凍傷状態の敵に対する攻撃を強化":{"target":"すべての攻撃を強化","pct":10.0,"stacks":false},"凍傷状態の敵に対する攻撃を強化+1":{"target":"すべての攻撃を強化","pct":16.0,"stacks":false},"凍傷状態の敵に対する攻撃を強化+2":{"target":"すべての攻撃を強化","pct":20.0,"stacks":false},"周囲で睡眠状態の発生時、攻撃力上昇":{"target":"すべての攻撃を強化","pct":12.0,"stacks":false},"周囲で睡眠状態の発生時、攻撃力上昇+1":{"target":"すべての攻撃を強化","pct":22.0,"stacks":false},"周囲で発狂状態の発生時、攻撃力上昇":{"target":"すべての攻撃を強化","pct":12.0,"stacks":false},"周囲で発狂状態の発生時、攻撃力上昇+1":{"target":"すべての攻撃を強化","pct":22.0,"stacks":false}};

const EFFECT_BY_NAME = new Map(EFFECT_TABLE.map((e) => [e.name, e]));
// 「最大HP上昇」のように、通常/深層で計算方式・重ね掛け可否が異なるのに同じ表記になるスキルの、深度別の実体を引けるようにする
const DEPTH_SPECIFIC_EFFECT = new Map(); // base名 -> { "景色": entry, "昏景": entry }
EFFECT_TABLE.forEach((e) => {
  const m = e.name.match(/^(.+)（(通常|深層)遺物）$/);
  if (!m) return;
  const [, base, kind] = m;
  const depthKey = kind === "通常" ? "景色" : "昏景";
  if (!DEPTH_SPECIFIC_EFFECT.has(base)) DEPTH_SPECIFIC_EFFECT.set(base, {});
  DEPTH_SPECIFIC_EFFECT.get(base)[depthKey] = e;
});


// Excel（マスター一覧）上での並び順を再現するための基礎名ごとの最小sortOrder
const EFFECT_BASE_SORT_ORDER = new Map();
EFFECT_TABLE.forEach((e) => {
  const m = e.name.match(/^(.+?)[+＋]\d+$/);
  const base = m ? m[1] : e.name;
  const cur = EFFECT_BASE_SORT_ORDER.get(base);
  if (cur === undefined || e.sortOrder < cur) EFFECT_BASE_SORT_ORDER.set(base, e.sortOrder);
});
function excelSortOrder(identity) {
  if (identity.startsWith("N:")) {
    const base = identity.slice(2);
    const order = EFFECT_BASE_SORT_ORDER.get(base);
    return order === undefined ? Infinity : order;
  }
  const text = identity.slice(2);
  const entry = EFFECT_BY_NAME.get(text);
  return entry ? entry.sortOrder : Infinity;
}


// 最新の効果量データでは武器種ごとの行がすべて具体的に用意されているため、
// ワイルドカード（○○の...）による名寄せは不要（完全一致のみで足りる）
// depthを渡すと、「最大HP上昇」のように通常/深層で実体が異なるスキルを、正しい深度の実体に差し替える
function lookupEffectEntry(fullText, depth) {
  if (depth && DEPTH_SPECIFIC_EFFECT.has(fullText)) {
    const byDepth = DEPTH_SPECIFIC_EFFECT.get(fullText);
    if (byDepth[depth]) return byDepth[depth];
  }
  return EFFECT_BY_NAME.get(fullText) || null;
}

// EFFECT_TABLEの名前を「（通常/深層遺物）」「+tier」を取り除いた基礎名に正規化する
function effectTableBaseName(name) {
  const depthMatch = name.match(/^(.+)（(?:通常|深層)遺物）$/);
  if (depthMatch) return depthMatch[1];
  const tierMatch = name.match(/^(.+?)[+＋]\d+$/);
  return tierMatch ? tierMatch[1] : name;
}
// baseNameに属する全tier（無印含む）を、tier値の降順で返す（重複値は除く）
// depthHintを渡すと、「最大HP上昇」のように通常/深層で実体が別物のスキルを、その深度専用の実体だけに絞る
function tiersForBase(baseName, depthHint) {
  const list = [];
  const seen = new Set();
  EFFECT_TABLE.forEach((e) => {
    const depthMatch = e.name.match(/^(.+)（(通常|深層)遺物）$/);
    if (depthMatch) {
      const [, base, kind] = depthMatch;
      if (base !== baseName) return;
      if (!depthHint) return; // depthHint未指定では、通常/深層どちらの実体か決められないため対象外
      const entryDepthHint = kind === "通常" ? "景色" : "昏景";
      if (entryDepthHint !== depthHint) return;
      list.push({ value: 0, entry: e });
      return;
    }
    if (depthHint) return; // depthHint指定時は、通常/深層専用の実体だけを見る（汎用エントリは対象外）
    if (effectTableBaseName(e.name) !== baseName) return;
    const tierMatch = e.name.match(/[+＋](\d+)$/);
    const value = tierMatch ? parseInt(tierMatch[1], 10) : 0;
    if (seen.has(value)) return;
    seen.add(value);
    list.push({ value, entry: e });
  });
  list.sort((a, b) => b.value - a.value);
  return list;
}
// 必須の選択肢に出してよいか（重ね掛け不可、かつtierが実質1つしかない＝常に1インスタンスのみ存在しうる）
function isMustEligibleBase(baseName, depthHint) {
  const tiers = tiersForBase(baseName, depthHint);
  if (tiers.length === 0) return true; // データ未収録のものは保守的に許可する
  if (tiers[0].entry.stackable === true) return false;
  return tiers.length <= 1;
}
// 重ね掛け枠の選択肢に出してよいか（真の重ね掛け可、またはtier違いが複数存在し共存できる）
function isStackableEligibleBase(baseName, depthHint) {
  const tiers = tiersForBase(baseName, depthHint);
  if (tiers.length === 0) return false;
  return tiers[0].entry.stackable === true || tiers.length > 1;
}

// 単体重要度（1〜10、5が標準）：原本データを既定値とし、ユーザー調整があればそちらを優先する
const DEFAULT_IMPORTANCE = 5;
function getBaseImportance(fullText) {
  const entry = EFFECT_BY_NAME.get(fullText);
  return entry && typeof entry.importance === "number" ? entry.importance : DEFAULT_IMPORTANCE;
}
function getEffectiveImportance(fullText, overrides) {
  const v = overrides ? overrides[fullText] : undefined;
  return typeof v === "number" ? v : getBaseImportance(fullText);
}

// amount文字列（例："物理攻撃力+4%"、"最大HP+20"）から先頭の数値とその単位を抜き出す
function parseAmountNumber(amountStr) {
  if (!amountStr) return null;
  const pctMatch = amountStr.match(/([+\-]?\d+(?:\.\d+)?)\s*[%％]/);
  if (pctMatch) return { value: parseFloat(pctMatch[1]), unit: "%" };
  const numMatch = amountStr.match(/\+(\d+(?:\.\d+)?)/);
  if (numMatch) return { value: parseFloat(numMatch[1]), unit: "" };
  // フォールバック：「HPを15回復」のように、+記号の無い固定値表記も拾う
  const woMatch = amountStr.match(/を(\d+(?:\.\d+)?)/);
  if (woMatch) return { value: parseFloat(woMatch[1]), unit: "" };
  const noMatch = amountStr.match(/(\d+(?:\.\d+)?)の/);
  if (noMatch) return { value: parseFloat(noMatch[1]), unit: "" };
  const runeMatch = amountStr.match(/(\d+(?:\.\d+)?)ルーン/);
  if (runeMatch) return { value: parseFloat(runeMatch[1]), unit: "" };
  return null;
}

// 無印(値0)スキルの検出: 効果量データ or 旧テーブルに載っている基礎名と完全一致するなら「無印=最低ランク」として扱う
function parseBareNumeric(text) {
  if (!EFFECT_BY_NAME.has(text) && !PERCENT_MAP[text]) return null;
  return { base: text, value: 0, category: categoryOf(text) };
}

function getPercent(base, value, depth) {
  const fullText = value === 0 ? base : `${base}+${value}`;

  // 優先1：検証済み効果量データ（遺物効果量.xlsx由来）
  const entry = lookupEffectEntry(fullText, depth);
  if (entry) {
    const parsed = parseAmountNumber(entry.amount);
    return {
      value: parsed ? parsed.value : null,
      unit: parsed ? parsed.unit : "",
      text: entry.amount,
      note: entry.note,
      stackable: entry.stackable,
      calc: entry.calc,
      condition: entry.condition,
      conditional: !!entry.conditional,
    };
  }

  // フォールバック：旧テーブル（神攻略Wiki由来）
  const legacy = PERCENT_MAP[base];
  if (!legacy) return null;
  const mode = depth === "昏景" ? "deep" : "normal";
  const table = legacy[mode] || legacy.deep || legacy.normal;
  if (!table) return null;
  const v = table[String(value)];
  if (v === undefined) return null;
  return { value: v, unit: legacy.unit };
}

// ビルド合算用：スキルが属する「強化枠」の情報を返す（同じ枠のスキル同士が重ね掛け対象）
// getGroupInfo は常に「配列」を返す（複合効果=1スキルが複数の別ステータスを同時に強化する場合に対応するため）。
// 通常は要素1つ、計算不可能なものは空配列。
function getGroupInfo(base, value, depth) {
  const fullText = value === 0 ? base : `${base}+${value}`;

  // 優先1：calc_data.json由来のダメージ計算枠データ（target・重ね掛け可否がより精密）
  const dmg = DAMAGE_TABLE[fullText];
  if (dmg) {
    return [{ target: dmg.target, type: "mult", pct: dmg.pct, stackable: dmg.stacks }];
  }

  // 優先2：効果量データ（強化枠(target)列を直接信頼して使用）
  const entry = lookupEffectEntry(fullText, depth);
  if (!entry || !entry.calc) return [];

  // 複合効果：calcが「ラベル：乗算\nラベル：加算」のように複数行の場合、
  // amountも「,」区切りで同じ順番に対応していると仮定して分解する
  if (entry.calc.includes("\n")) {
    const calcParts = entry.calc.split("\n").map((s) => s.trim()).filter(Boolean);
    const amountParts = entry.amount.split(",").map((s) => s.trim());
    const out = [];
    calcParts.forEach((part, i) => {
      const m = part.match(/^(.+?)[：:]\s*(乗算|加算)$/);
      if (!m) return;
      const [, label, calcType] = m;
      const amtStr = amountParts[i] || amountParts[0] || "";
      const parsed = parseAmountNumber(amtStr);
      if (!parsed) return;
      out.push({
        target: label,
        type: calcType === "乗算" ? "mult" : "add",
        pct: calcType === "乗算" ? parsed.value : null,
        amount: calcType === "加算" ? parsed.value : null,
        unit: parsed.unit,
        stackable: entry.stackable,
      });
    });
    return out;
  }

  // 通常の単一効果（計算方式が厳密に「乗算」「加算」のときのみ集計対象にする。
  // 「計算しない」「未設定」などはここで弾かれ、カード上の表示のみに留まる）
  if (entry.calc !== "乗算" && entry.calc !== "加算") return [];

  const parsed = parseAmountNumber(entry.amount);
  if (!parsed) return [];

  return [{
    target: entry.target || base,
    type: entry.calc === "乗算" ? "mult" : "add",
    pct: entry.calc === "乗算" ? parsed.value : null,
    amount: entry.calc === "加算" ? parsed.value : null,
    unit: parsed.unit,
    stackable: entry.stackable,
  }];
}

// 常時/条件付きの判定は、検証済みデータ（xlsxの「常時/条件付き」列）をそのまま信頼する
function isConditionalEffect(fullText, entry) {
  if (entry) return !!entry.conditional;
  return false;
}

// 「持続発動」＝発動後、一定時間バフが持続するタイプ（効果量に秒数表記があるもの）
const DURATION_RE = /[（(]\s*約?\s*\d+(?:\.\d+)?\s*秒/;
function isDurationEffect(entry) {
  const amount = entry ? entry.amount || "" : "";
  return DURATION_RE.test(amount);
}
// 持続発動効果の秒数を取り出す（例："〜(5秒)" -> "5"）
function extractDurationSeconds(entry) {
  const amount = entry ? entry.amount || "" : "";
  const m = amount.match(/[（(]\s*約?\s*(\d+(?:\.\d+)?)\s*秒/);
  return m ? m[1] : null;
}

function formatPercent(p) {
  if (!p) return null;
  if (p.text && p.text !== "記載しない") return `＝${p.text}`;
  if (p.text === "記載しない") return null;
  if (p.unit === "%") return `＝${p.value}%`;
  if (p.unit === "") return `＝${p.value}`;
  if (p.unit && p.unit.endsWith("+")) return `＝${p.unit}${p.value}`;
  return `＝${p.value}${p.unit}`;
}

function getDemeritInfo(text) {
  const d = DEMERIT_MAP[text];
  if (!d) return null;
  const sign = d.value > 0 ? "+" : "";
  return { ...d, display: `${sign}${d.value}${d.label}` };
}

const CATEGORY_LABEL = { attack: "攻撃力", stat: "ステータス", other: "その他数値" };
const CATEGORY_STYLE = {
  attack: { fg: "#E08A5C", bg: "rgba(180,85,58,0.20)" },
  stat: { fg: "#E0C24E", bg: "rgba(201,162,39,0.20)" },
  other: { fg: "#9FB0C9", bg: "rgba(90,110,140,0.20)" },
};

// 数値スキルは「基礎名+tier」、それ以外はテキストそのものを、効果量データ・重要度データの検索キーとして使う
function skillFullText(s) {
  return s.numeric ? (s.numeric.value === 0 ? s.numeric.base : `${s.numeric.base}+${s.numeric.value}`) : s.text;
}

// 既知の表記ゆれ（全角/半角の違いなど）をExcel（マスター一覧）側の正式表記に統一する
const SKILL_TEXT_ALIASES = {
  "ガード成功時、アーツゲージを蓄積": "ガード成功時、アーツゲージ増加",
  "ガード成功時、アーツゲージを蓄積+1": "ガード成功時、アーツゲージ増加+1",
  "魔術/祈祷、効果時間延長": "魔術／祈祷、効果時間延長",
  "周囲で毒/腐敗状態の発生時、攻撃力上昇": "周囲で毒／腐敗状態の発生時、攻撃力上昇",
  "陰者": "隠者",
  "ガード成功時、HPを回復": "ガード成功時、HP回復",
  "【守護者】アーツ発動時、周囲の味方のHPを徐々に回復": "【守護者】アーツ発動時、周囲の味方HPを徐々に回復",
  "【レディ】短剣による連撃の最終攻撃命中時、周囲の敵に、直近の出来事を再演": "【レディ】短剣による最終攻撃命中時、周囲の敵に、直近の出来事を再演",
  "【レディ】短剣による連撃の最終攻撃命中時周囲の敵に、直近の出来事を再演": "【レディ】短剣による最終攻撃命中時、周囲の敵に、直近の出来事を再演",
};

// 遺物データ側のスキル表記（改行混入や表記ゆれ）を、Excel（マスター一覧）の正式表記に正規化する
function normalizeSkillText(text) {
  if (!text) return text;
  let t = text;
  // 改行が混ざっている場合：直後が「※」の注記なら切り捨てる。
  // それ以外は改行位置で句読点が失われていることがあるため、「、」で繋いだ場合とそのまま繋いだ場合の
  // 両方を試し、マスター一覧に実在する方を優先する
  if (t.includes("\n")) {
    const parts = t.split("\n");
    if (parts[1] && parts[1].startsWith("※")) {
      t = parts[0];
    } else {
      const joinedComma = parts.join("、");
      const joinedPlain = parts.join("");
      t = EFFECT_BY_NAME.has(joinedComma) ? joinedComma : joinedPlain;
    }
  }
  if (SKILL_TEXT_ALIASES[t]) return SKILL_TEXT_ALIASES[t];
  // 「陰者」はキャラ名としてどの位置に出ても「隠者」に補正する
  if (t.includes("陰者")) t = t.replace(/陰者/g, "隠者");
  return t;
}

/* ===== OCR同期インポート =====
   OCRツールのitem_idは「動画キー＋タイムスタンプ＋内容」を混ぜた不可逆ハッシュのため、
   動画をまたいだ同一遺物の追跡には使えない。代わりに、内容だけから計算する signature で照合する。 */
function genUuid() {
  return (typeof window !== "undefined" && window.crypto && window.crypto.randomUUID)
    ? window.crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// 正規化後の遺物名＋6項目（skill1〜3・各demerit）から、内容一致判定用のキーを作る
function computeSignature(name, s1, d1, s2, d2, s3, d3) {
  const norm = (t) => normalizeSkillText(t) || "";
  return [String(name || "").trim(), norm(s1), norm(d1), norm(s2), norm(d2), norm(s3), norm(d3)].join("‖");
}

/* OCR JSON（正規化済みのコンパクト行配列。noteは空・fav/sellはfalseのまま、idはOCRのitem_id）と、
   現在のrawData（コンパクト行配列）をsignatureで照合し、同期結果を返す。
   ・1対1で内容一致 → 旧のid/note/fav/sellを引き継ぐ
   ・新規（旧に無い） → 新しいidを発行、note/fav/sellは初期値
   ・件数が一致しない（複数対複数・1対複数等） → 「要確認」グループに振り分ける（一旦新規として積んでおく）
   ・消失（新に無い） → note/favが入っているものだけ確認用に残し、それ以外は結果に含めない（＝削除） */
// OCR同期の確認画面用：1行（コンパクト行配列）の内容を「スキル1（デメリット）／スキル2…」の形で読める文字列にする
function formatRowSkillsForReview(row) {
  const parts = [];
  for (let i = 1; i <= 5; i += 2) {
    const skill = row[i];
    const demerit = row[i + 1];
    if (!skill) continue;
    parts.push(demerit ? `${skill}（－${demerit}）` : skill);
  }
  return parts.length ? parts.join(" ／ ") : "（スキルなし）";
}

// 審査パネル用：パース済みの遺物オブジェクトのスキルを、同じ「スキル1（デメリット）／スキル2…」の形で読める文字列にする
function formatRelicSkillsForReview(relic) {
  const parts = relic.skills.map((s) => {
    const skillText = s.numeric ? `${s.numeric.base}${s.numeric.value > 0 ? `+${s.numeric.value}` : ""}` : s.text;
    return s.demerit ? `${skillText}（－${s.demerit}）` : skillText;
  });
  return parts.length ? parts.join(" ／ ") : "（スキルなし）";
}

function syncOcrImport(ocrRows, currentRawData, reviewStatusMap) {
  const sigOf = (row) => computeSignature(row[0], row[1], row[2], row[3], row[4], row[5], row[6]);
  // note/fav/sellに加え、審査状態（弱くない・代替なし・分からない）も「情報あり」とみなす
  const hasInfo = (row) => (row[8] && String(row[8]).trim()) || row[9] === true || row[10] === true || !!row[11];

  // メモの合成：片方が空ならもう片方をそのまま採用。両方あって内容が同じならそのまま。
  // 両方あって内容が違う場合は自動で選ばず、暫定的に旧を採用した上で要確認に回す。
  function mergeNote(oldNote, newNote) {
    const on = (oldNote || "").trim();
    const nn = (newNote || "").trim();
    if (!on) return { merged: newNote || "", conflict: false };
    if (!nn) return { merged: oldNote || "", conflict: false };
    if (on === nn) return { merged: oldNote || "", conflict: false };
    return { merged: oldNote || "", conflict: true };
  }

  const oldBySig = new Map();
  currentRawData.forEach((row) => {
    const sig = sigOf(row);
    if (!oldBySig.has(sig)) oldBySig.set(sig, []);
    oldBySig.get(sig).push(row);
  });
  const newBySig = new Map();
  ocrRows.forEach((row) => {
    const sig = sigOf(row);
    if (!newBySig.has(sig)) newBySig.set(sig, []);
    newBySig.get(sig).push(row);
  });

  const finalRows = [];
  const ambiguousGroups = []; // [{sig, sampleRow, newRowIndexes:[finalRows内のindex], oldCandidatesAll, oldCandidatesWithInfo}]
  const noteConflicts = []; // [{sig, oldNote, newNote, finalRowIndex}]
  let uniqueCarriedCount = 0;
  let brandNewCount = 0;
  let autoResolvedCount = 0; // 複数対複数で個体は決まらないが、双方の候補に引き継ぐ価値のある情報が無く自動解決したもの

  newBySig.forEach((newRows, sig) => {
    const oldRows = oldBySig.get(sig) || [];
    if (oldRows.length === 0) {
      // 新規：引き継ぐ古い情報が無いので、新しい側が持つ値（note/fav/sell）をそのまま使う
      newRows.forEach((row) => {
        const r = [...row];
        r[7] = genUuid();
        finalRows.push(r);
        brandNewCount++;
      });
    } else if (oldRows.length === 1 && newRows.length === 1) {
      // 1対1：双方の情報を合成する（fav/sellはOR、noteは片方優先・食い違いは要確認）
      const r = [...newRows[0]];
      r[7] = oldRows[0][7];
      r[9] = oldRows[0][9] === true || newRows[0][9] === true;
      r[10] = oldRows[0][10] === true || newRows[0][10] === true;
      r[11] = oldRows[0][11] || newRows[0][11] || ""; // 審査状態は旧を優先
      const { merged, conflict } = mergeNote(oldRows[0][8], newRows[0][8]);
      r[8] = merged;
      finalRows.push(r);
      const finalRowIndex = finalRows.length - 1;
      if (conflict) noteConflicts.push({ sig, oldNote: oldRows[0][8], newNote: newRows[0][8], finalRowIndex });
      uniqueCarriedCount++;
    } else {
      // 複数対複数：個体は特定できないため、各行はひとまず新しい側自身の値を保つ（旧候補は手動での割り当てでのみ反映する）
      const newRowIndexes = [];
      newRows.forEach((row) => {
        const r = [...row];
        r[7] = genUuid();
        finalRows.push(r);
        newRowIndexes.push(finalRows.length - 1);
      });
      const oldCandidatesWithInfo = oldRows.filter(hasInfo);
      const newHasInfo = newRows.some(hasInfo);
      if (oldCandidatesWithInfo.length === 0 && !newHasInfo) {
        // 双方の候補の誰も引き継ぐ価値のある情報を持っていないので、聞かずに新規のまま自動解決する
        autoResolvedCount += newRows.length;
      } else {
        ambiguousGroups.push({ sig, sampleRow: newRows[0], newRowIndexes, oldCandidatesAll: oldRows, oldCandidatesWithInfo });
      }
    }
  });

  const vanishingWithInfo = [];
  let vanishedSilentCount = 0;
  oldBySig.forEach((oldRows, sig) => {
    if (newBySig.has(sig)) return;
    oldRows.forEach((row) => {
      if (hasInfo(row)) vanishingWithInfo.push(row);
      else vanishedSilentCount++;
    });
  });

  return {
    finalRows,
    ambiguousGroups,
    noteConflicts,
    vanishingWithInfo,
    summary: {
      before: currentRawData.length,
      newVideo: ocrRows.length,
      brandNew: brandNewCount,
      uniqueCarried: uniqueCarriedCount,
      autoResolved: autoResolvedCount,
      ambiguous: ambiguousGroups.reduce((s, g) => s + g.newRowIndexes.length, 0),
      noteConflicts: noteConflicts.length,
      vanishedSilent: vanishedSilentCount,
      vanishedWithInfo: vanishingWithInfo.length,
    },
  };
}

// rawDataの行配列を [name,s1,d1,s2,d2,s3,d3,id,note,fav,sell,review] の12要素に揃える（旧形式の短い行にも対応）
function padRow(row) {
  const r = [...row];
  while (r.length < 12) {
    r.push(r.length === 8 || r.length === 11 ? "" : false);
  }
  return r;
}

/* ===== キャラ別評価（点数） =====
   10キャラ × 効果ごとに、利用者が付けた評価（◎必須級 / ○強い / △あってもいい / 空欄=無評価 / ×付けたくない）から、遺物の点数を計算する。
   ・遺物1個の点数 ＝ 3スキルの合計（◎+40 / ○+20 / △+10 / ×-30、デメリットが×のキャラは1つにつき-30）。0点未満は0点、最大120点
   ・「+N」付き効果は基礎名ごとに評価し、その深度での最大tierに満たないものは1段下げる（◎→○、○→無評価。×はそのまま）
   ・最大HP/FP/スタミナ上昇は、遺物の深度で「（通常遺物）」「（深層遺物）」のどちらの評価を使うかが決まる
   ・評価表はExcelから作った固定データ（評価を更新したら、このデータを差し替える）
   RATING_DATA の文字：M=◎必須級 S=○強い D=△あってもいい X=×付けたくない -=無評価（キャラの並びは RATING_CHARS と同じ） */
const RATING_CHARS = ["追跡者", "守護者", "鉄の目", "レディ", "無頼漢", "復讐者", "隠者", "執行者", "学者", "葬儀屋"];
const RATING_DATA = {
  "最大HP上昇（通常遺物）": "SDSSSSDSSS",
  "最大FP上昇（通常遺物）": "DDDMDSDSDD",
  "最大スタミナ上昇（通常遺物）": "DDSSSSDDDS",
  "最大HP上昇（深層遺物）": "MMMMMMMMMM",
  "最大FP上昇（深層遺物）": "DSDSDSSSDD",
  "最大スタミナ上昇（深層遺物）": "DSSSSSDDDS",
  "生命力": "SSSSSSSSSS",
  "精神力": "S-SS-SDS-S",
  "持久力": "SMSSSSDS-S",
  "筋力": "DDDDDD-DDD",
  "技量": "DDDDD--DDD",
  "知力": "---D--D---",
  "信仰": "-----DD---",
  "神秘": "SSSSS--DDS",
  "強靭度": "DDDDD--DDD",
  "魔術師塔の仕掛けが解除される度、最大FP上昇": "DDDMDMMMDS",
  "小砦の強敵を倒す度、取得ルーン増加、発見力上昇": "DDDDDDDDDD",
  "大教会の強敵を倒す度、最大HP上昇": "MMMMMMSMMM",
  "大野営地の強敵を倒す度、最大スタミナ上昇": "SSSSSSSSSS",
  "遺跡の強敵を倒す度、神秘上昇": "SSSSSDDSSS",
  "物理攻撃力上昇": "MMMMMM-MMM",
  "属性攻撃力上昇": "SSSSSSSSSS",
  "魔力攻撃力上昇": "---M--M---",
  "炎攻撃力上昇": "MMMMMMMMMM",
  "雷攻撃力上昇": "MMMMMMMMMM",
  "聖攻撃力上昇": "MMMMMM-MMM",
  "近接攻撃力上昇": "M-MMS--MSM",
  "戦技攻撃力上昇": "M-MMS--MSM",
  "通常攻撃の1段目強化": "M---S--S-M",
  "致命の一撃強化": "MDDDD--MDD",
  "魔術強化": "---M--M---",
  "祈祷強化": "-----M---S",
  "咆哮とブレス強化": "-------S--",
  "両手持ちの、体勢を崩す力上昇": "S---S----S",
  "二刀持ちの、体勢を崩す力上昇": "S---S----S",
  "武器の持ち替え時、物理攻撃力上昇": "--S-------",
  "属性攻撃力が付加された時、属性攻撃力上昇": "--S-------",
  "攻撃を受けると攻撃力上昇": "----M-----",
  "封牢の囚を倒す度、攻撃力上昇": "MMMMMMMMMM",
  "夜の侵入者を倒す度、攻撃力上昇": "MMMMMMMMMM",
  "ガードカウンター強化": "-M-----S--",
  "ガードカウンターに、自身の現在HPの一部を加える": "-M-----S--",
  "脂アイテム使用時、追加で物理攻撃力上昇": "--S-----S-",
  "投擲壺の攻撃力上昇": "--------M-",
  "投擲ナイフの攻撃力上昇": "--------M-",
  "輝石、重力石アイテムの攻撃力上昇": "--------S-",
  "スキルクールタイム軽減": "MSMSS---SS",
  "アーツゲージ自然蓄積": "MMMMMMMMMM",
  "敵を倒した時、アーツゲージ増加": "SSSSSSSSMS",
  "致命の一撃で、アーツゲージ増加": "SDDDD--SSD",
  "ガード成功時、アーツゲージ増加": "-M---DDM--",
  "魔術/祈祷、効果時間延長": "---------S",
  "輝剣の魔術を強化": "---M--M---",
  "カーリアの剣の魔術を強化": "---M--M---",
  "不可視の魔術を強化": "---M--M---",
  "結晶人の魔術を強化": "---M--M---",
  "重力の魔術を強化": "---M--M---",
  "黄金律原理主義の祈祷を強化": "-----M----",
  "王都古竜信仰の祈祷を強化": "-----M----",
  "巨人の火の祈祷を強化": "-----M----",
  "神狩りの祈祷を強化": "-----M----",
  "獣の祈祷を強化": "-----M----",
  "狂い火の祈祷を強化": "-----M----",
  "竜餐の祈祷を強化": "-----S----",
  "物理カット率上昇": "SSDSMDDSDS",
  "属性カット率上昇": "SSDSMDDSDS",
  "魔力カット率上昇": "SSDSMDDSDS",
  "炎カット率上昇": "SSDSMDDSDS",
  "雷カット率上昇": "SSDSMDDSDS",
  "聖カット率上昇": "SSDSMDDSDS",
  "HP低下時、カット率上昇": "SSDSMDDSDS",
  "ダメージで吹き飛ばされた時、強靭度とカット率上昇": "SSDDMDDSDS",
  "毒耐性上昇": "DDDDDDDDDD",
  "腐敗耐性上昇": "DDDDDDDDDD",
  "出血耐性上昇": "DDDDDDDDDD",
  "冷気耐性上昇": "DDDDDDDDDD",
  "睡眠耐性上昇": "DDDDDDDDDD",
  "発狂耐性上昇": "SSSSSSSSSS",
  "HP持続回復": "SSSSSSSSSS",
  "HP低下時、周囲の味方を含めHPをゆっくりと回復": "DDDDDDDDDD",
  "ガード成功時、HP回復": "-M-----M--",
  "刺突カウンター発生時、HP回復": "-SS-----D-",
  "ダメージを受けた直後、攻撃によりHPの一部を回復": "MMMMM--MMM",
  "苔薬などのアイテム使用でHP回復": "--------S-",
  "周囲で腐敗状態の発生時、HP持続回復": "DDDDDDDDSD",
  "聖杯瓶の回復量上昇": "DDDDDDDDDD",
  "消費FP軽減": "DDDSDSSMDD",
  "FP持続回復": "DDDSDSSMDD",
  "攻撃連続時、FP回復": "DDDSDDDMDD",
  "攻撃命中時、スタミナ回復": "MMMMM--MMM",
  "致命の一撃で、スタミナ回復速度上昇": "SSSSS--SSS",
  "致命の一撃で、ルーンを取得": "DDDDD--SDD",
  "武器の持ち替え時、いずれかの属性攻撃力を付加": "--S-------",
  "ガード中、敵に狙われやすくなる": "-M-----D--",
  "毒状態の敵に対する攻撃を強化": "DDMDDDDSDD",
  "腐敗状態の敵に対する攻撃を強化": "DDDDDDDSMD",
  "凍傷状態の敵に対する攻撃を強化": "DDSSDDDSMD",
  "周囲で毒/腐敗状態の発生時、攻撃力上昇": "DDMDDDDSMD",
  "周囲で凍傷状態の発生時、自身の姿を隠す": "DXDMDDDSMD",
  "周囲で睡眠状態の発生時、攻撃力上昇": "DDDDDDDDDD",
  "周囲で発狂状態の発生時、攻撃力上昇": "DDDDDDDDDD",
  "出撃時の武器の戦技を「炎撃」にする": "M---------",
  "出撃時の武器の戦技を「毒蛾は二度舞う」にする": "---S---DD-",
  "出撃時の武器の戦技を「血の刃」にする": "---S---MM-",
  "出撃時の武器の戦技を「切腹」にする": "-------M--",
  "出撃時の武器の戦技を「冷気の霧」にする": "DD-SD--SDD",
  "出撃時の武器の戦技を「霜踏み」にする": "MM-MMM-MMM",
  "出撃時の武器の戦技を「アローレイン」にする": "--M-------",
  "出撃時の武器に炎攻撃力を付加": "--M-------",
  "出撃時の武器に雷攻撃力を付加": "--M-------",
  "出撃時の武器に聖攻撃力を付加": "--M-------",
  "出撃時の武器に毒の状態異常を付加": "--M----SSS",
  "出撃時の武器に出血の状態異常を付加": "SSMSSS-SSS",
  "出撃時の武器に冷気の状態異常を付加": "SSMSSS-MMS",
  "出撃時の武器の魔術を「魔術の輝剣」にする": "------M---",
  "出撃時の武器の魔術を「カーリアの大剣」にする": "------M---",
  "出撃時の武器の魔術を「夜のつぶて」にする": "------M---",
  "出撃時の武器の祈祷を「雷の槍」にする": "-----M----",
  "出撃時の武器の祈祷を「獣爪」にする": "-----M----",
  "出撃時に「星光の欠片」を持つ": "DDDSDSDDSD",
  "出撃時に「火炎壺」を持つ": "DDDDDDDDSD",
  "出撃時に「魔力壺」を持つ": "DDDDDDDDSD",
  "出撃時に「雷壺」を持つ": "DDDDDDDDSD",
  "出撃時に「聖水壺」を持つ": "DDDDDDDDSD",
  "出撃時に「骨の毒投げ矢」を持つ": "DDDDDDDDSD",
  "出撃時に「結晶投げ矢」を持つ": "DDDDDDDDSD",
  "出撃時に「スローイングダガー」を持つ": "DDDDDDDDSD",
  "出撃時に「屑輝石」を持つ": "DDDDDDDDSD",
  "出撃時に「塊の重力石」を持つ": "DDDDDDDDSD",
  "出撃時に「誘惑の枝」を持つ": "--------S-",
  "出撃時に「火花の香り」を持つ": "--------S-",
  "出撃時に「毒の噴霧」を持つ": "--------S-",
  "出撃時に「鉄壺の香薬」を持つ": "--------S-",
  "出撃時に「高揚の香り」を持つ": "SSSSSSSSSS",
  "出撃時に「酸の噴霧」を持つ": "--------S-",
  "出撃時に「狂熱の香薬」を持つ": "--------S-",
  "出撃時に「呪霊喚びの鈴」を持つ": "--------S-",
  "出撃時に「火脂」を持つ": "--------S-",
  "出撃時に「魔力脂」を持つ": "--------S-",
  "出撃時に「雷脂」を持つ": "--------S-",
  "出撃時に「聖脂」を持つ": "--------S-",
  "出撃時に「盾脂」を持つ": "--------S-",
  "出撃時に「小さなポーチ」を持つ": "SSSSSSSSSS",
  "出撃時に「石剣の鍵」を持つ": "SSSSSSSSSS",
  "出撃時に「緋色の結晶雫」を持つ": "--------S-",
  "出撃時に「緋溢れの結晶雫」を持つ": "--------S-",
  "出撃時に「緋湧きの結晶雫」を持つ": "--------S-",
  "出撃時に「青色の結晶雫」を持つ": "--------S-",
  "出撃時に「緑溢れの結晶雫」を持つ": "--------S-",
  "出撃時に「緑湧きの結晶雫」を持つ": "--------S-",
  "出撃時に「真珠色の硬雫」を持つ": "--------S-",
  "出撃時に「斑彩色の硬雫」を持つ": "--------S-",
  "出撃時に「鉛色の硬雫」を持つ": "--------S-",
  "出撃時に「魔力纏いの割れ雫」を持つ": "--------S-",
  "出撃時に「炎纏いの割れ雫」を持つ": "--------S-",
  "出撃時に「雷纏いの割れ雫」を持つ": "--------S-",
  "出撃時に「聖纏いの割れ雫」を持つ": "--------S-",
  "出撃時に「岩棘の割れ雫」を持つ": "--------S-",
  "出撃時に「大棘の割れ雫」を持つ": "--------S-",
  "出撃時に「連棘の割れ雫」を持つ": "--------S-",
  "出撃時に「細枝の割れ雫」を持つ": "--------S-",
  "出撃時に「風の結晶雫」を持つ": "--------S-",
  "出撃時に「緋色の泡雫」を持つ": "--------S-",
  "出撃時に「緋色渦の泡雫」を持つ": "--------S-",
  "出撃時に「真珠色の泡雫」を持つ": "--------S-",
  "出撃時に「青色の秘雫」を持つ": "--------S-",
  "出撃時に「破裂した結晶雫」を持つ": "--------S-",
  "埋もれ宝の位置を地図に表示": "DDDDDDDDSD",
  "出撃中、ショップでの購入に必要なルーンが割引": "DDDDDDDDSD",
  "出撃中、ショップでの購入に必要なルーンが大割引": "DDDDDDDDSD",
  "自身と味方の取得ルーン増加": "DDDDDDDDSD",
  "自身を除く、周囲の味方のスタミナ回復速度上昇": "DDDDDDDDDD",
  "聖杯瓶の回復を、周囲の味方に分配": "--------S-",
  "敵を倒した時、自身を除く周囲の味方のHPを回復": "DDDDDDDDSD",
  "アイテムの効果が周囲の味方にも発動": "SSSSSSSSMS",
  "【追跡者】アビリティ発動時、アーツゲージ増加": "S---------",
  "【追跡者】スキル使用時、通常攻撃で炎を纏った追撃を行う（大剣のみ）": "S---------",
  "【追跡者】スキルの使用回数": "M---------",
  "【追跡者】アーツ発動時、周囲を延焼": "M---------",
  "【追跡者】精神力上昇、生命力低下": "S---------",
  "【追跡者】知力/信仰上昇、筋力/技量低下": "S---------",
  "【追跡者】スキルに、出血の状態異常を付加": "M---------",
  "【守護者】アビリティ発動中、ガード成功時、衝撃波が発生": "-M--------",
  "【守護者】スキルの持続時間延長": "-M--------",
  "【守護者】アーツ発動時、周囲の味方HPを徐々に回復": "-M--------",
  "【守護者】斧槍タメ攻撃時、つむじ風が発生": "-M--------",
  "【守護者】筋力/技量上昇、生命力低下": "-M--------",
  "【守護者】精神力/信仰上昇、生命力低下": "-S--------",
  "【守護者】スキル使用時、周囲の味方のカット率上昇": "-M--------",
  "【鉄の目】スキルの使用回数": "--M-------",
  "【鉄の目】アーツのタメ発動時、毒の状態異常を付加": "--S-------",
  "【鉄の目】アーツ発動後、刺突カウンター強化": "--S-------",
  "【鉄の目】弱点の持続時間を延長させる": "--S-------",
  "【鉄の目】生命力/筋力上昇、技量低下": "--M-------",
  "【鉄の目】神秘上昇、技量低下": "--S-------",
  "【鉄の目】スキルに毒の状態異常を付加して毒状態の敵に大ダメージ": "--M-------",
  "【レディ】スキルのダメージ上昇": "---M------",
  "【レディ】アーツ発動中、敵撃破で攻撃力上昇": "---M------",
  "【レディ】短剣による最終攻撃命中時、周囲の敵に、直近の出来事を再演": "---M------",
  "【レディ】背後からの致命の一撃後、自身の姿を見え難くし、足音を消す": "---M------",
  "【レディ】生命力/筋力上昇、精神力低下": "---M------",
  "【レディ】精神力/信仰上昇、知力低下": "---S------",
  "【レディ】スキル使用時、僅かに無敵": "---M------",
  "【無頼漢】スキル中に攻撃を受けると攻撃力と最大スタミナ上昇": "----M-----",
  "【無頼漢】アーツの効果時間延長": "----M-----",
  "トーテム・ステラの周囲で敵を倒した時、HP回復": "----M-----",
  "トーテム・ステラの周囲で、強靭度上昇": "----M-----",
  "【無頼漢】精神力/知力上昇、生命力/持久力低下": "----S-----",
  "【無頼漢】神秘上昇、生命力低下": "----S-----",
  "【無頼漢】スキル命中時、敵の攻撃力低下": "----M-----",
  "【復讐者】アーツ発動時、霊炎の爆発を発生": "-----M----",
  "【復讐者】アーツ発動時、自身のHPと引き換えに周囲の味方のHPを全回復": "-----S----",
  "【復讐者】アーツ発動時、ファミリーと味方を強化": "-----S----",
  "【復讐者】ファミリーと共闘中の間、自身を強化": "-----S----",
  "【復讐者】生命力/持久力上昇、精神力低下": "-----S----",
  "【復讐者】筋力上昇、信仰低下": "-----S----",
  "【復讐者】アビリティ発動時、最大FP上昇": "-----M----",
  "【隠者】アーツ発動時、自身が出血状態になり、攻撃力上昇": "------M---",
  "【隠者】アーツ発動時、最大HP上昇": "------M---",
  "【隠者】属性痕を集めた時、「魔術の地」が発動": "------M---",
  "【隠者】生命力/持久力/技量上昇、知力/信仰低下": "------S---",
  "【隠者】知力/信仰上昇、精神力低下": "------M---",
  "【隠者】属性痕を集めた時、対応する属性カット率上昇": "------M---",
  "【執行者】スキル中の攻撃力上昇、攻撃時にカット率低下": "-------S--",
  "【執行者】スキル中、妖刀が解放状態になるとHP回復": "-------S--",
  "【執行者】アーツ発動中、咆哮でHP回復": "-------M--",
  "【執行者】生命力/持久力上昇、神秘低下": "-------M--",
  "【執行者】技量/神秘上昇、生命力低下": "-------S--",
  "【執行者】アビリティ発動時、HPをゆっくりと回復": "-------M--",
  "【学者】スキルの進捗率の低下を抑制": "--------S-",
  "【学者】スキル使用時、対象に含まれた味方の攻撃力上昇": "--------S-",
  "【学者】スキルによる標本が増える度、ルーンを取得": "--------S-",
  "【学者】アーツでリンクした敵対象に、継続ダメージ": "--------M-",
  "【学者】精神力上昇、生命力低下": "--------M-",
  "【学者】持久力/技量上昇、知力/神秘低下": "--------M-",
  "【学者】スキルを自身に使用時、FP消費軽減": "--------S-",
  "【葬儀屋】アーツ発動時、攻撃力上昇": "---------M",
  "【葬儀屋】アーツ発動時、触れた味方のHP回復": "---------S",
  "【葬儀屋】連撃の最終攻撃命中時、攻撃力上昇": "---------S",
  "【葬儀屋】祈祷を使用して、自身に補助効果発生時物理攻撃力上昇": "---------M",
  "【葬儀屋】技量上昇、生命力/信仰低下": "---------M",
  "【葬儀屋】精神力/信仰上昇、筋力低下": "---------M",
  "【葬儀屋】アーツ発動後、スキル再使用可能": "---------M",
  "短剣の攻撃力上昇": "--DM---DD-",
  "短剣の攻撃でHP回復": "--DM---DD-",
  "短剣の攻撃でFP回復": "--DM---DD-",
  "短剣の武器種を3つ以上装備していると攻撃力上昇": "---M------",
  "潜在する力から、短剣を見つけやすくなる": "----XX---X",
  "直剣の攻撃力上昇": "D-DD---DDS",
  "直剣の攻撃でHP回復": "D-DD---DDS",
  "直剣の攻撃でFP回復": "D-DD---DDS",
  "潜在する力から、直剣を見つけやすくなる": "D-M--X---M",
  "大剣の攻撃力上昇": "---------D",
  "大剣の攻撃でHP回復": "M--------D",
  "大剣の攻撃でFP回復": "M--------D",
  "大剣の武器種を3つ以上装備していると攻撃力上昇": "M---------",
  "潜在する力から、大剣を見つけやすくなる": "---X-XXXX-",
  "特大剣の攻撃力上昇": "DD--D----D",
  "特大剣の攻撃でHP回復": "DD--D----D",
  "特大剣の攻撃でFP回復": "DD--D----D",
  "潜在する力から、特大剣を見つけやすくなる": "--XX-XXXXM",
  "刺剣の攻撃力上昇": "--DD---DS-",
  "刺剣の攻撃でHP回復": "--DD---DS-",
  "刺剣の攻撃でFP回復": "--DD---DS-",
  "潜在する力から、刺剣を見つけやすくなる": "----XX---X",
  "重刺剣の攻撃力上昇": "DS-----DDD",
  "重刺剣の攻撃でHP回復": "DS-----DDD",
  "重刺剣の攻撃でFP回復": "DS-----DDD",
  "潜在する力から、重刺剣を見つけやすくなる": "-S--------",
  "曲剣の攻撃力上昇": "D-DD---SD-",
  "曲剣の攻撃でHP回復": "D-DD---SD-",
  "曲剣の攻撃でFP回復": "D-DD---SD-",
  "潜在する力から、曲剣を見つけやすくなる": "----X--M--",
  "大曲剣の攻撃力上昇": "DD-----D-D",
  "大曲剣の攻撃でHP回復": "DD-----D-D",
  "大曲剣の攻撃でFP回復": "DD-----D-D",
  "潜在する力から、大曲剣を見つけやすくなる": "-------D--",
  "刀の攻撃力上昇": "--DD---SD-",
  "刀の攻撃でHP回復": "--DD---SD-",
  "刀の攻撃でFP回復": "--DD---SD-",
  "刀の武器種を3つ以上装備していると攻撃力上昇": "-------D--",
  "潜在する力から、刀を見つけやすくなる": "---------X",
  "両刃剣の攻撃力上昇": "--DD---SD-",
  "両刃剣の攻撃でHP回復": "--DD---SD-",
  "両刃剣の攻撃でFP回復": "--DD---SD-",
  "潜在する力から、両刃剣を見つけやすくなる": "-------S-X",
  "斧の攻撃力上昇": "--------S-",
  "斧の攻撃でHP回復": "--------S-",
  "斧の攻撃でFP回復": "--------S-",
  "潜在する力から、斧を見つけやすくなる": "-------XM-",
  "大斧の攻撃力上昇": "DD--D----D",
  "大斧の攻撃でHP回復": "DD--D----D",
  "大斧の攻撃でFP回復": "DD--D----D",
  "潜在する力から、大斧を見つけやすくなる": "-------XX-",
  "潜在する力から、槌を見つけやすくなる": "XXXXXXXXX-",
  "フレイルの攻撃力上昇": "---D------",
  "フレイルの攻撃でHP回復": "---D------",
  "フレイルの攻撃でFP回復": "---D------",
  "潜在する力から、フレイルを見つけやすくなる": "-------X--",
  "潜在する力から、大槌を見つけやすくなる": "-------XXS",
  "特大武器の攻撃力上昇": "S---S-----",
  "特大武器の攻撃でHP回復": "S---S-----",
  "特大武器の攻撃でFP回復": "S---S-----",
  "特大武器の武器種を3つ以上装備していると攻撃力上昇": "----S-----",
  "潜在する力から、特大武器を見つけやすくなる": "M-XX---XXS",
  "槍の攻撃力上昇": "-D--------",
  "槍の攻撃でHP回復": "-D--------",
  "槍の攻撃でFP回復": "-D--------",
  "大槍の攻撃力上昇": "-S--------",
  "斧槍の攻撃力上昇": "-S--------",
  "大槍の攻撃でHP回復": "-S--------",
  "大槍の攻撃でFP回復": "-S--------",
  "潜在する力から、大槍を見つけやすくなる": "-M-X---X-S",
  "斧槍の攻撃でHP回復": "-S--------",
  "斧槍の攻撃でFP回復": "-S--------",
  "斧槍の武器種を3つ以上装備していると攻撃力上昇": "-S--------",
  "潜在する力から、斧槍を見つけやすくなる": "--XX---XX-",
  "鎌の攻撃力上昇": "S-SS---SS-",
  "鎌の攻撃でHP回復": "S-SS---SS-",
  "鎌の攻撃でFP回復": "S-SS---SS-",
  "潜在する力から、鎌を見つけやすくなる": "M-MM---MM-",
  "潜在する力から、鞭を見つけやすくなる": "-------X--",
  "拳の攻撃力上昇": "M---M--D-M",
  "拳の攻撃でHP回復": "M---M--D-M",
  "拳の攻撃でFP回復": "M---M--D-M",
  "潜在する力から、拳を見つけやすくなる": "M---M----M",
  "爪の攻撃力上昇": "--D--S-D--",
  "爪の攻撃でHP回復": "--D--S-D--",
  "爪の攻撃でFP回復": "--D--S-D--",
  "潜在する力から、爪を見つけやすくなる": "-------D--",
  "弓の攻撃力上昇": "--M-------",
  "弓の攻撃でHP回復": "--M-------",
  "弓の攻撃でFP回復": "--M-------",
  "弓の武器種を3つ以上装備していると攻撃力上昇": "--M-------",
  "潜在する力から、大弓を見つけやすくなる": "-------X--",
  "潜在する力から、クロスボウを見つけやすくなる": "-----M--M-",
  "潜在する力から、バリスタを見つけやすくなる": "XXXXXXXXXX",
  "潜在する力から、小盾を見つけやすくなる": "-------X--",
  "潜在する力から、中盾を見つけやすくなる": "XXXXXXXXXX",
  "大盾の武器種を3つ以上装備していると最大HP上昇": "-M--------",
  "潜在する力から、大盾を見つけやすくなる": "XM-----X--",
  "杖の武器種を3つ以上装備していると最大FP上昇": "---M--M---",
  "潜在する力から、杖を見つけやすくなる": "---M------",
  "聖印の武器種を3つ以上装備していると最大FP上昇": "-----MM--M",
  "出撃時の武器の戦技を「クイックステップ」にする": "-S--------",
  "大槌の攻撃力上昇": "---------S",
  "重刺剣の武器種を3つ以上装備していると攻撃力上昇": "-S--------"
};
const DEMERIT_RATING = {
  "生命力と神秘が低下": "--XX-XXXXX",
  "筋力と知力が低下": "---X------",
  "知力と技量が低下": "---X------",
  "HP持続減少": "XXXXXXXXXX",
  "回避直後、カット率低下": "XXXXXXXXXX",
  "回避連続時、カット率低下": "XXXXXXXXXX",
  "HP最大未満時、毒が蓄積": "XXXXXXXXXX",
  "HP最大未満時、腐敗が蓄積": "XXXXXXXXXX",
  "瀕死時、最大HP低下": "XXXXXXXXXX"
};
const RATING_PAIR_BASES = new Set(["最大HP上昇", "最大FP上昇", "最大スタミナ上昇"]);
const SCORE_PT = { M: 40, S: 20, D: 10, X: -30 }; // D=△あってもいい
const DEMERIT_PT = -30;

// 評価表との照合用キー：空白を除き、スラッシュは半角に統一する（効果表側と全角半角が食い違う効果があるため）
function ratingKey(s) {
  return String(s || "").replace(/\s+/g, "").replace(/／/g, "/");
}

// 基礎名ごとの「その深度での最大tier」を、効果表の出現区分（通常のみ/深層のみ/両方あり）から求める
const RATING_FAMILY_MAX = (() => {
  const m = new Map();
  EFFECT_TABLE.forEach((e) => {
    if (/（(?:通常|深層)遺物）$/.test(e.name)) return;
    const base = ratingKey(effectTableBaseName(e.name));
    const mt = e.name.match(/^(.+?)[+＋](\d+)$/);
    const v = mt ? parseInt(mt[2], 10) : 0;
    const o = e.occurrence;
    let cur = m.get(base);
    if (!cur) { cur = { n: null, d: null }; m.set(base, cur); }
    if (o === "通常のみ" || o === "両方あり" || o == null) cur.n = cur.n == null ? v : Math.max(cur.n, v);
    if (o === "深層のみ" || o === "両方あり" || o == null) cur.d = cur.d == null ? v : Math.max(cur.d, v);
  });
  return m;
})();
// 効果表では+1が「両方あり」だが、実際の+1は固有遺物にしか無い効果：通常遺物の最大段階は無印として扱う（無印を1段下げない）
["攻撃命中時、スタミナ回復", "致命の一撃強化"].forEach((b) => RATING_FAMILY_MAX.set(ratingKey(b), { n: 0, d: 0 }));

// 1スキルの評価行（10文字）と、「最大tierに満たず1段下げるか」を返す
function skillRatingRow(s, deep) {
  const base = ratingKey(s.numeric ? s.numeric.base : s.text);
  const tier = s.numeric ? s.numeric.value : 0;
  const key = base + (RATING_PAIR_BASES.has(base) ? (deep ? "（深層遺物）" : "（通常遺物）") : "");
  const row = RATING_DATA[key] || null;
  const fm = RATING_FAMILY_MAX.get(base);
  const max = fm ? (deep ? fm.d : fm.n) : null;
  return { row, lowered: !!row && max != null && tier < max, key };
}
function stepDown(level) {
  return level === "M" ? "S" : (level === "S" || level === "D") ? "-" : level; // 最大段階に満たない時は1段下げる（△は無評価へ）
}

// 遺物の10キャラ分の点数（0点未満は0点）
function computeRelicScores(skills, deep) {
  const out = new Array(RATING_CHARS.length).fill(0);
  skills.forEach((s) => {
    const { row, lowered } = skillRatingRow(s, deep);
    const dem = s.demerit ? DEMERIT_RATING[ratingKey(s.demerit)] : null;
    for (let ci = 0; ci < out.length; ci++) {
      let level = row ? row[ci] : "-";
      if (lowered) level = stepDown(level);
      if (SCORE_PT[level]) out[ci] += SCORE_PT[level];
      if (dem && dem[ci] === "X") out[ci] += DEMERIT_PT;
    }
  });
  return out.map((v) => Math.max(0, v));
}

// キャラを1人選んだときの内訳（各スキルの評価と加減点）
function relicScoreDetail(relic, ci) {
  const deep = relic.depth === "昏景";
  let raw = 0;
  const lines = relic.skills.map((s) => {
    const { row, lowered } = skillRatingRow(s, deep);
    const original = row ? row[ci] : "-";
    const level = lowered ? stepDown(original) : original;
    const pts = SCORE_PT[level] || 0;
    const dem = s.demerit ? DEMERIT_RATING[ratingKey(s.demerit)] : null;
    const demPts = dem && dem[ci] === "X" ? DEMERIT_PT : 0;
    raw += pts + demPts;
    return { text: s.text, original, level, lowered, pts, demerit: s.demerit || "", demPts };
  });
  return { lines, raw, total: Math.max(0, raw) };
}

// その効果（基礎名）を◎/○で欲しがっているキャラの番号（遺物の深度で評価行が決まる）
function ratingWantingChars(baseName, deep) {
  const base = ratingKey(baseName);
  const key = base + (RATING_PAIR_BASES.has(base) ? (deep ? "（深層遺物）" : "（通常遺物）") : "");
  const row = RATING_DATA[key];
  const out = [];
  if (row) for (let i = 0; i < row.length; i++) if (row[i] === "M" || row[i] === "S") out.push(i);
  return out;
}

// 点数のランク：S≥80, A≥60, B≥40, C≥20, それ未満は「－」
function scoreRank(p) {
  return p >= 80 ? "S" : p >= 60 ? "A" : p >= 40 ? "B" : p >= 20 ? "C" : "－";
}
function rankClassOf(p) {
  // 120=金（別格）／100=金の枠／80〜90=紫／60〜70=青／40〜50=白／10〜30=色なし／0=暗灰（ゲームの武器の色の並びに合わせる）
  return p >= 120 ? "ex" : p >= 100 ? "gold" : p >= 80 ? "purple" : p >= 60 ? "blue" : p >= 40 ? "white" : p >= 10 ? "plain" : "zero";
}
const LEVEL_LABEL = { M: "◎", S: "○", D: "△", X: "×", "-": "－" };

// 審査状態（売却候補から外す理由）：遺物の行の12番目に持つ
const REVIEW_LABELS = { notweak: "弱くない", noalt: "代替なし", unknown: "分からない" };
const REVIEW_DESC = {
  notweak: "点数は低いが、弱くない（売却候補から外す）",
  noalt: "唯一の供給源の遺物だけ。付けた時の唯一効果のどれかに代替が現れたら自動で解除",
  unknown: "強いのか分からない（自分で戻すまで外したまま）",
};
// 審査状態の保存形式：「notweak」「unknown」「noalt」、または「noalt:効果A|効果B」（付けた時点で唯一の供給源だった効果の一覧つき）
const parseReview = (v) => { const c = String(v || "").split(":")[0]; return REVIEW_LABELS[c] ? c : ""; };
const reviewBases = (v) => { const t = String(v || ""); const i = t.indexOf(":"); return i < 0 ? null : t.slice(i + 1).split("|").filter(Boolean); }; // null＝記録なし（旧データ）

/* 店売り遺物表（小壺商人・コレクター看板）。遺物名＋効果の中身が一致したものだけを店売りとする（表に無いものは店売りと決めない）
   出典：本人が貼った攻略wikiの表。キーは「遺物名|効果（並べ替え済み）」 */
const SHOP_TABLE = {"壮大な燃える景色|出撃中/ショップでの購入に必要なルーンが割引|出撃時に「石剣の鍵」を持つ|自身と味方の取得ルーン増加": "小壺商人", "壮大な静まる景色|ダメージを受けた直後/攻撃によりHPの一部を回復|強靭度+2|生命力+2": "小壺商人", "壮大な燃える景色|【追跡者】アーツ発動時/周囲を延焼|技量+2|筋力+2": "小壺商人", "壮大な滴る景色|【守護者】アビリティ発動中/被ダメージを一部返す|持久力+2|生命力+2": "小壺商人", "壮大な静まる景色|【レディ】スキルのダメージ上昇|技量+2|知力+2": "小壺商人", "壮大な静まる景色|【隠者】アーツ発動時/自身が出血状態になり/攻撃力上昇|知力+2|精神力+2": "小壺商人", "壮大な輝く景色|【鉄の目】弱点の持続時間を延長させる|技量+2|持久力+2": "小壺商人", "壮大な滴る景色|トーテム・ステラの周囲で/強靭度上昇|生命力+2|筋力+2": "小壺商人", "壮大な滴る景色|【復讐者】アーツ発動時/霊炎の爆発を発生|信仰+2|神秘+2": "小壺商人", "壮大な燃える景色|【執行者】アーツ発動中/咆哮でHP回復|技量+2|神秘+2": "小壺商人", "壮大な燃える景色|【学者】スキルの進捗率の低下を抑制|知力+2|神秘+2": "小壺商人", "壮大な静まる景色|【葬儀屋】連撃の最終攻撃命中時/攻撃力上昇|信仰+2|筋力+2": "小壺商人", "端正な燃える景色|出撃時に「小さなポーチ」を持つ|輝石/重力石アイテムの攻撃力上昇": "小壺商人", "端正な静まる景色|敵を倒した時/自身を除く周囲の味方のHPを回復|聖杯瓶の回復を/周囲の味方に分配": "小壺商人", "端正な輝く景色|毒耐性上昇|腐敗耐性上昇": "小壺商人", "端正な輝く景色|冷気耐性上昇|出血耐性上昇": "小壺商人", "端正な滴る景色|発狂耐性上昇|睡眠耐性上昇": "小壺商人", "端正な滴る景色|抗死耐性上昇|精神力+3": "小壺商人", "端正な静まる景色|持久力+3|脂アイテム使用時/追加で物理攻撃力上昇": "小壺商人", "端正な滴る景色|ガード中/敵に狙われやすくなる|生命力+3": "小壺商人", "端正な燃える景色|アーツゲージ自然蓄積+2|魔力カット率上昇": "小壺商人", "端正な静まる景色|スキルクールタイム軽減+2|炎カット率上昇": "小壺商人", "端正な静まる景色|スキルクールタイム軽減+2|雷カット率上昇": "小壺商人", "端正な燃える景色|アーツゲージ自然蓄積+2|聖カット率上昇": "小壺商人", "繊細な燃える景色|出撃時に「火炎壺」を持つ": "小壺商人", "繊細な滴る景色|出撃時に武器に魔力攻撃力を付加": "小壺商人", "繊細な輝く景色|出撃時に「雷脂」を持つ": "小壺商人", "繊細な静まる景色|出撃時の武器の戦技を「聖なる刃」にする": "小壺商人", "端正な燃える景色|投擲ナイフの攻撃力上昇|投擲壺の攻撃力上昇": "小壺商人", "繊細な輝く景色|致命の一撃強化": "小壺商人", "薄汚れたフレーム|信仰+3|攻撃を受けると攻撃力上昇": "小壺商人", "壮大な滴る景色|【追跡者】アーツ発動時/周囲を延焼|出撃時の武器の戦技を「炎撃」にする|炎攻撃力上昇+2": "コレクター看板", "壮大な燃える景色|【追跡者】精神力上昇/生命力低下|生命力+3|精神力+3": "コレクター看板", "壮大な滴る景色|【追跡者】知力/信仰上昇/筋力/技量低下|信仰+3|知力+3": "コレクター看板", "壮大な燃える景色|【守護者】アビリティ発動中/被ダメージを一部返す|ガード成功時/アーツゲージ増加|持久力+3": "コレクター看板", "壮大な燃える景色|【守護者】筋力/技量上昇/生命力低下|技量+3|筋力+3": "コレクター看板", "壮大な輝く景色|【守護者】精神力/信仰上昇/生命力低下|信仰+3|精神力+3": "コレクター看板", "壮大な静まる景色|【レディ】背後からの致命の一撃後自身の姿を見え難くし/足音を消す|スキルクールタイム軽減+2|致命の一撃強化": "コレクター看板", "壮大な燃える景色|【レディ】生命力/筋力上昇/精神力低下|生命力+3|筋力+3": "コレクター看板", "壮大な滴る景色|【レディ】精神力/信仰上昇/知力低下|信仰+3|精神力+3": "コレクター看板", "壮大な静まる景色|杖の武器種を3つ以上装備していると最大FP上昇|魔力攻撃力上昇|魔術師塔の仕掛けが解除される度/最大FP上昇": "コレクター看板", "壮大な滴る景色|【隠者】生命力/持久力/技量上昇/知力/信仰低下|持久力+3|生命力+3": "コレクター看板", "壮大な静まる景色|【隠者】知力/信仰上昇/精神力低下|信仰+3|知力+3": "コレクター看板", "壮大な燃える景色|【鉄の目】アーツのタメ発動時/毒の状態異常を付加|アーツゲージ自然蓄積+3|毒状態の敵に対する攻撃を強化": "コレクター看板", "壮大な輝く景色|【鉄の目】生命力/筋力上昇/技量低下|生命力+3|筋力+3": "コレクター看板", "壮大な静まる景色|【鉄の目】神秘上昇/技量低下|技量+3|神秘+3": "コレクター看板", "壮大な輝く景色|【無頼漢】アーツの効果時間延長|持久力+3|特大武器の攻撃力上昇": "コレクター看板", "壮大な燃える景色|【無頼漢】精神力/知力上昇/生命力/持久力低下|知力+3|精神力+3": "コレクター看板", "壮大な静まる景色|【無頼漢】神秘上昇/生命力低下|生命力+3|神秘+3": "コレクター看板", "壮大な滴る景色|【復讐者】アーツ発動時/ファミリーと味方を強化|アイテムの効果が周囲の味方にも発動|出撃時に「星光の欠片」を持つ": "コレクター看板", "壮大な滴る景色|【復讐者】生命力/持久力上昇/精神力低下|持久力+3|生命力+3": "コレクター看板", "壮大な輝く景色|【復讐者】筋力上昇/信仰低下|信仰+3|筋力+3": "コレクター看板", "壮大な輝く景色|【執行者】スキル中の攻撃力上昇/攻撃時にカット率低下|ガード成功時/HP回復|ガード成功時/アーツゲージ増加": "コレクター看板", "壮大な燃える景色|【執行者】生命力/持久力上昇/神秘低下|持久力+3|生命力+3": "コレクター看板", "壮大な輝く景色|【執行者】技量/神秘上昇/生命力低下|技量+3|神秘+3": "コレクター看板", "壮大な輝く景色|【学者】スキルによる標本が増える度/ルーンを取得|出撃時に「小さなポーチ」を持つ|出撃時に「小さなポーチ」を持つ": "コレクター看板", "壮大な燃える景色|【学者】精神力上昇/生命力低下|生命力+3|精神力+3": "コレクター看板", "壮大な輝く景色|【学者】持久力/技量上昇/知力/神秘低下|技量+3|持久力+3": "コレクター看板", "壮大な滴る景色|【葬儀屋】アーツ発動時/触れた味方のHP回復|ダメージを受けた直後/攻撃によりHPの一部を回復|敵を倒した時/アーツゲージ増加": "コレクター看板", "壮大な滴る景色|【葬儀屋】技量上昇/生命力/信仰低下|技量+3|生命力+3": "コレクター看板", "壮大な静まる景色|【葬儀屋】精神力/信仰上昇/筋力低下|信仰+3|精神力+3": "コレクター看板", "壮大な燃える景色|HP低下時/カット率上昇|HP低下時/周囲の味方を含めHPをゆっくりと回復|生命力+3": "コレクター看板", "壮大な静まる景色|両手持ちの/体勢を崩す力上昇|強靭度+3|通常攻撃の1段目強化": "コレクター看板", "壮大な燃える景色|二刀持ちの/体勢を崩す力上昇|持久力+3|攻撃命中時/スタミナ回復": "コレクター看板", "壮大な輝く景色|出撃時に「石剣の鍵」を持つ|埋もれ宝の位置を地図に表示|封牢の囚を倒す度/攻撃力上昇": "コレクター看板", "壮大な滴る景色|出撃時に「星光の欠片」を持つ|出撃時に「星光の欠片」を持つ|出撃時に「星光の欠片」を持つ": "コレクター看板", "壮大な燃える景色|アイテムの効果が周囲の味方にも発動|出撃時に「小さなポーチ」を持つ|苔薬などのアイテム使用でHP回復": "コレクター看板", "壮大な滴る景色|大教会の強敵を倒す度/最大HP上昇|遺跡の強敵を倒す度/神秘上昇|魔術師塔の仕掛けが解除される度/最大FP上昇": "コレクター看板", "壮大な輝く景色|アーツゲージ自然蓄積+3|敵を倒した時/アーツゲージ増加|致命の一撃で/アーツゲージ増加": "コレクター看板", "壮大な静まる景色|ダメージで吹き飛ばされた時/強靭度とカット率上昇|攻撃を受けると攻撃力上昇|物理攻撃力+2": "コレクター看板"};
const shopNorm = (t) => String(t).replace(/\s+/g, "").replace(/＋/g, "+").replace(/、/g, "/").replace(/※適用可能な武器種のみ/g, ""); // 表記ゆれ（「、」と「/」・注記）をそろえる
const shopSourceOf = (r) => SHOP_TABLE[r.name + "|" + r.skills.map((sk) => shopNorm(sk.text)).sort().join("|")] || "";

function buildRelics(raw) {
  return raw.map((row) => {
    const [name, s1, d1, s2, d2, s3, d3, id, note, fav, sell, review] = row;
    const meta = parseRelic(name);
    const skills = [
      s1 ? { text: normalizeSkillText(s1), demerit: normalizeSkillText(d1) } : null,
      s2 ? { text: normalizeSkillText(s2), demerit: normalizeSkillText(d2) } : null,
      s3 ? { text: normalizeSkillText(s3), demerit: normalizeSkillText(d3) } : null,
    ]
      .filter(Boolean)
      .map((s) => ({
        ...s,
        numeric: parseNumeric(s.text) || parseBareNumeric(s.text),
        demeritNumeric: s.demerit ? getDemeritInfo(s.demerit) : null,
      }))
      .map((s) => ({ ...s, importanceKey: skillFullText(s) }));
    const effectiveSlot = meta.slot ?? skills.length;
    // 固有遺物でも、特殊アイテムDBで色が判明していればその色を使う（ビルドの色マッチ判定に使えるようにするため）
    const effectiveColor = meta.color || "固有";
    const effectBlob = (name + " " + skills.map(s => s.text + " " + s.demerit).join(" ")).toLowerCase().replace(/＋/g, "+"); // 遺物名・効果名・デメリット
    const memoBlob = String(note || "").toLowerCase().replace(/＋/g, "+"); // メモのみ
    const searchBlob = effectBlob + " " + memoBlob; // すべて
    // キャラ別の点数（10キャラ分）と、その最高点
    const scores = computeRelicScores(skills, meta.depth === "昏景");
    return {
      id, name, note: note || "", fav: !!fav, sell: !!sell, review: parseReview(review), noaltBases: parseReview(review) === "noalt" ? reviewBases(review) : null,
      skills, ...meta, effectiveSlot, effectiveColor, searchBlob, effectBlob, memoBlob,
      scores, maxScore: Math.max(...scores),
    };
  });
}

/* 数値効果フィルタ用の候補一覧＋観測範囲(min〜max)を、所持データ自体から集計 */
function buildNumericStats(relics) {
  const byCat = { attack: new Map(), stat: new Map(), other: new Map() };
  relics.forEach((r) => r.skills.forEach((s) => {
    if (!s.numeric) return;
    const { category, base, value } = s.numeric;
    const map = byCat[category];
    const cur = map.get(base);
    if (!cur) map.set(base, { min: value, max: value, count: 1 });
    else { cur.min = Math.min(cur.min, value); cur.max = Math.max(cur.max, value); cur.count += 1; }
  }));
  return byCat;
}

function buildNumericBases(numericStats) {
  const sortBases = (cat) => {
    const keys = [...numericStats[cat].keys()];
    // Excel（マスター一覧）上の掲載順に合わせる
    return keys.sort((a, b) => excelSortOrder(`N:${a}`) - excelSortOrder(`N:${b}`) || a.localeCompare(b, "ja"));
  };
  return { attack: sortBases("attack"), stat: sortBases("stat"), other: sortBases("other") };
}

function rangeOf(numericStats, category, base) {
  return numericStats[category].get(base) || null;
}

/* デメリットの候補一覧（データ内に実在するもののみ） */
function buildDemeritBases(relics) {
  const set = new Set();
  relics.forEach((r) => r.skills.forEach((s) => {
    if (s.demeritNumeric) set.add(s.demerit);
  }));
  return [...set].sort((a, b) => {
    const ia = DEMERIT_SORT_ORDER.indexOf(a);
    const ib = DEMERIT_SORT_ORDER.indexOf(b);
    return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib) || a.localeCompare(b, "ja");
  });
}

/* 効果一覧（検索リストから選択できるように、全遺物のスキルをユニーク化） */
function skillIdentity(s) {
  return s.numeric ? `N:${s.numeric.base}` : `T:${s.text}`;
}

function buildEffectOptions(relics) {
  const counts = new Map(); // identity -> { label, count }
  relics.forEach((r) => r.skills.forEach((s) => {
    const key = skillIdentity(s);
    const label = s.numeric ? s.numeric.base : s.text;
    const cur = counts.get(key);
    if (cur) cur.count += 1;
    else counts.set(key, { label, count: 1 });
  }));
  return [...counts.entries()]
    .map(([value, v]) => ({ value, label: v.label, count: v.count }))
    .sort((a, b) => excelSortOrder(a.value) - excelSortOrder(b.value) || a.label.localeCompare(b.label, "ja"));
}

// マスター一覧（EFFECT_TABLE）全体から、tierを除いた基礎名の一覧を作る（自動生成の効果選択肢用。所持していないものも含む）
// expandDepthPairs=falseの時：「最大HP上昇（通常遺物）／（深層遺物）」は実際の遺物表記に合わせ「最大HP上昇」1本に畳み込む（既存の自動生成機能向け）
// expandDepthPairs=trueの時：通常/深層で計算方式・重ね掛け可否が異なるため、「最大HP上昇（通常）」「最大HP上昇（深層）」を別項目として出す（ビルド提案機能向け）
// 並び順はExcel（マスター一覧）上での並びに合わせる
// DEMERIT_MAP（既知のデメリット一覧）と、実際の手持ちデータに登場するデメリット（未収録のものを含む）を統合し、
// 除外選択肢用のデメリット一覧を作る
function buildDemeritOptions(relics) {
  const owned = new Map();
  relics.forEach((r) => r.skills.forEach((s) => {
    if (!s.demerit) return;
    owned.set(s.demerit, (owned.get(s.demerit) || 0) + 1);
  }));
  const names = new Set([...Object.keys(DEMERIT_MAP), ...owned.keys()]);
  return [...names].map((name) => ({
    value: `D:${name}`, label: `${name}（デメリット）`, base: name, depthHint: null, count: owned.get(name) || 0,
  }));
}

function buildMasterEffectOptions(relics, expandDepthPairs) {
  const owned = new Map(); // key(depth別を含む) -> count
  relics.forEach((r) => r.skills.forEach((s) => {
    const key = skillIdentity(s);
    owned.set(key, (owned.get(key) || 0) + 1);
    owned.set(`${key}#${r.depth}`, (owned.get(`${key}#${r.depth}`) || 0) + 1);
  }));
  // 通常/深層で実体が分かれているbase名を先に集める（この後、汎用（曖昧な）表記を出さないようにするため）
  const depthPairedBases = new Set();
  EFFECT_TABLE.forEach((e) => {
    const m = e.name.match(/^(.+)（(?:通常|深層)遺物）$/);
    if (m) depthPairedBases.add(m[1]);
  });
  const bases = new Map(); // value -> {label, base, depthHint}
  EFFECT_TABLE.forEach((e) => {
    const depthMatch = e.name.match(/^(.+)（(通常|深層)遺物）$/);
    if (depthMatch) {
      const [, base, kind] = depthMatch;
      if (expandDepthPairs) {
        const depthHint = kind === "通常" ? "景色" : "昏景";
        const value = `N:${base}#${depthHint}`;
        bases.set(value, { label: `${base}（${kind}）`, base, depthHint, sortKey: `N:${base}` });
      } else {
        bases.set(`N:${base}`, { label: base, base, depthHint: null, sortKey: `N:${base}` });
      }
      return;
    }
    const m = e.name.match(/^(.+?)[+＋]\d+$/);
    const base = m ? m[1] : e.name;
    if (expandDepthPairs && depthPairedBases.has(base)) return; // 通常/深層専用の表記があるので、曖昧な汎用表記は出さない
    const value = `N:${base}`;
    if (!bases.has(value)) bases.set(value, { label: base, base, depthHint: null, sortKey: value });
  });
  return [...bases.entries()]
    .map(([value, info]) => ({
      value, label: info.label, base: info.base, depthHint: info.depthHint,
      count: owned.get(info.depthHint ? `N:${info.base}#${info.depthHint}` : `N:${info.base}`) || 0,
    }))
    .sort((a, b) => excelSortOrder(a.value.split("#")[0]) - excelSortOrder(b.value.split("#")[0]));
}


/* baseの各スキルがcandのどのスキルにマッチするかを判定する共通ヘルパー
   （数値は同等以上、デメリットはbaseにないものを新たに持たない、という基準） */
function matchSkills(cand, base) {
  const used = new Array(cand.skills.length).fill(false);
  const baseMatched = new Array(base.skills.length).fill(false);
  base.skills.forEach((sb, bi) => {
    const idKey = skillIdentity(sb);
    for (let i = 0; i < cand.skills.length; i++) {
      if (used[i]) continue;
      const sc = cand.skills[i];
      if (skillIdentity(sc) !== idKey) continue;
      if (sb.numeric && (!sc.numeric || sc.numeric.value < sb.numeric.value)) continue;
      if (!sb.demerit) {
        if (sc.demerit) continue;
      } else if (sc.demerit) {
        if (sc.demerit === sb.demerit) {
          if (sb.demeritNumeric && sc.demeritNumeric &&
              Math.abs(sc.demeritNumeric.value) > Math.abs(sb.demeritNumeric.value)) continue;
        } else {
          continue;
        }
      }
      used[i] = true;
      baseMatched[bi] = true;
      break;
    }
  });
  return { used, baseMatched };
}

/* 「完全上位互換」判定：candが baseの全効果を同等以上でカバーし、
   candの持つデメリットが baseにない/より軽いものを除いて存在しない場合 true
   ※ビルド配置は色（と深度）だけが条件でスキル数（スロット数）の制限は無いため、スロット数は比較条件に含めない */
function dominatesOrEqual(cand, base) {
  if (cand.effectiveColor !== base.effectiveColor) return false;
  if (cand.depth !== base.depth) return false;

  const { used, baseMatched } = matchSkills(cand, base);
  if (!baseMatched.every(Boolean)) return false;

  for (let i = 0; i < cand.skills.length; i++) {
    if (!used[i] && cand.skills[i].demerit) return false; // 余剰スキルに新たなデメリットがあれば不可
  }
  return true;
}

/* 「唯一の供給源」保護：色・深度が同じグループ内で、あるスキル（tier無視の基礎名）について、
   ・最大tier（+の数）の保有者数が閾値（重ね掛け可能なら3、不可なら1）を超える場合：保護を解除する
     （トップtierだけで供給が十分足りているため）
   ・それ以外の場合：tierが高い方から順に、閾値の枚数に達するまで保護する
     （同tier内で選びきれない場合は、その効果を◎/○で欲しがっているキャラの点数が高い方を優先する。
     欲しがっているキャラがいなければ、10キャラの最高点が高い方を優先する）
   スロット数（スキル数）は判定に使わない（ビルド配置は色・深度だけが条件のため）。
   ※重ね掛け可能なスキルは、同tierの遺物が複数あれば同時装備で二重に効果が乗るため、
     「他の1枚に完全上位互換で飲み込まれているかどうか」は保護の可否に関係しない
     （その遺物固有のtierがスタック合計に必要なら、たとえ他のスキル構成で見劣りしても保護対象になる）。
   戻り値：{ protectedIds: Set, reasons: Map<relicId, [{base, groupLabel}]> } */
function computeProtectedIds(groups) {
  const protectedIds = new Set();
  const reasons = new Map();
  groups.forEach((group, groupKey) => {
    const groupLabel = `${group[0].effectiveColor}${group[0].depth}`; // 例：「燃える景色」
    const bySkill = new Map(); // 基礎名(tier無視) -> Map(relicId -> {tier, importanceKey})
    const stackableOf = new Map(); // 基礎名 -> stackable(true/false/null)
    group.forEach((r) => {
      r.skills.forEach((s) => {
        const base = s.numeric ? s.numeric.base : s.text;
        const tierValue = s.numeric ? s.numeric.value : 0;
        if (!bySkill.has(base)) bySkill.set(base, new Map());
        const byRelic = bySkill.get(base);
        const cur = byRelic.get(r.id);
        if (!cur || tierValue > cur.tier) byRelic.set(r.id, { tier: tierValue, importanceKey: s.importanceKey, relic: r, baseName: base });
        if (!stackableOf.has(base)) {
          // DAMAGE_TABLE（攻撃力系の重ね掛けデータ、より精密）を優先し、無ければ効果量データを見る
          const dmg = DAMAGE_TABLE[s.importanceKey];
          if (dmg) {
            stackableOf.set(base, dmg.stacks);
          } else {
            const entry = lookupEffectEntry(s.importanceKey, r.depth);
            stackableOf.set(base, entry ? entry.stackable : null);
          }
        }
      });
    });

    bySkill.forEach((byRelic, base) => {
      const neededMax = stackableOf.get(base) === true ? 3 : 1;

      // tierごとにグルーピングし、tierが高い順に並べる
      const byTier = new Map(); // tier -> [{id, importanceKey}]
      byRelic.forEach(({ tier, importanceKey, relic, baseName }, id) => {
        if (!byTier.has(tier)) byTier.set(tier, []);
        byTier.get(tier).push({ id, importanceKey, relic, baseName });
      });
      const tiersDesc = [...byTier.keys()].sort((a, b) => b - a);

      // 最大tierの保有者数が閾値を超えていたら、そのスキルによる保護は無し
      const maxTierCount = byTier.get(tiersDesc[0]).length;
      if (maxTierCount > neededMax) return;

      // tierが高い方から、閾値の枚数に達するまで保護対象を積み上げる
      // （同tier内で選びきれない場合は点数が高い方を優先）
      const idsToProtect = [];
      let remaining = neededMax;
      for (const tier of tiersDesc) {
        if (remaining <= 0) break;
        const candidates = byTier.get(tier);
        if (candidates.length <= remaining) {
          candidates.forEach((c) => idsToProtect.push(c.id));
          remaining -= candidates.length;
        } else {
          const wanting = ratingWantingChars(candidates[0].baseName, candidates[0].relic.depth === "昏景");
          const protectScore = (c) => (wanting.length ? Math.max(...wanting.map((i) => c.relic.scores[i])) : c.relic.maxScore);
          const sorted = [...candidates].sort((a, b) => protectScore(b) - protectScore(a));
          sorted.slice(0, remaining).forEach((c) => idsToProtect.push(c.id));
          remaining = 0;
        }
      }

      idsToProtect.forEach((id) => {
        protectedIds.add(id);
        if (!reasons.has(id)) reasons.set(id, []);
        reasons.get(id).push({ base, groupLabel });
      });
    });
  });

  return { protectedIds, reasons };
}

/* 全遺物に対して「これを上回る遺物」の一覧を作る（完全上位互換／上位互換の両方） */
function buildDominanceMap(relics) {
  const groups = new Map();
  relics.forEach((r) => {
    if (r.sell) return; // 売却フラグ済みの遺物は上位互換の計算対象から除外する
    const key = `${r.effectiveColor}|${r.depth}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  });

  // グループ分けを1回だけ行い、保護判定と上位互換判定の両方で使い回す（以前は同じ計算を二重に行っていた）
  const { protectedIds, reasons: protectionReasons } = computeProtectedIds(groups);

  const map = new Map(); // id -> [{id,type:'full'|'partial',skills:[skillText,...]}]
  groups.forEach((group) => {
    for (const base of group) {
      if (protectedIds.has(base.id)) continue; // 唯一の供給源として保護（売却候補にはしない）
      const supersededBy = [];
      for (const cand of group) {
        if (cand.id === base.id) continue;
        const skills = cand.skills.map((s) => s.text);
        if (dominatesOrEqual(cand, base)) {
          supersededBy.push({ id: cand.id, type: "full", skills });
        }
      }
      if (supersededBy.length) {
        supersededBy.sort((a, b) => (a.type === b.type ? 0 : a.type === "full" ? -1 : 1));
        map.set(base.id, supersededBy);
      }
    }
  });
  return { map, protectionReasons };
}



/* ---------- 盃（献器）データ：色スロット構成（通常/深層） 出典：神攻略Wiki(kamikouryaku.net) ---------- */
const CHALICE_ORDER = ["追跡者", "守護者", "鉄の目", "レディ", "無頼漢", "復讐者", "隠者", "執行者", "学者", "葬儀屋"];

/* 初期武器変更系（戦技/魔術/祈祷）の、キャラごとの使用可否データ
   ※印（自キャラの元々の初期戦技と同じ）は実質効果が無いため、使用可能リストには含めない */
const GEKI_AVAILABLE = {
  "我慢": ["追跡者","守護者","レディ","復讐者","執行者","学者","葬儀屋"], // 無頼漢は※(初期戦技のため)
  "クイックステップ": ["追跡者","守護者","レディ","無頼漢","復讐者","執行者","学者","葬儀屋"],
  "嵐脚": ["追跡者","守護者","レディ","無頼漢","復讐者","執行者","学者","葬儀屋"],
  "デターミネーション": ["追跡者","守護者","レディ","無頼漢","復讐者","執行者","学者","葬儀屋"],
  "輝剣の円陣": ["追跡者","守護者","レディ","執行者","学者"],
  "グラビタス": ["追跡者","守護者","無頼漢","執行者","学者","葬儀屋"],
  "炎撃": ["追跡者","守護者","レディ","復讐者","執行者","学者","葬儀屋"],
  "溶岩噴火": ["追跡者","無頼漢"],
  "落雷": ["追跡者","守護者","レディ","無頼漢","復讐者","執行者","学者","葬儀屋"],
  "雷撃斬": ["追跡者","レディ","無頼漢","執行者","学者","葬儀屋"],
  "聖なる刃": ["追跡者","守護者","レディ","無頼漢","執行者","学者","葬儀屋"],
  "祈りの一撃": ["無頼漢"], // 葬儀屋は※(初期戦技のため)
  "毒の霧": ["追跡者","守護者","レディ","無頼漢","執行者","学者","葬儀屋"],
  "毒蛾は二度舞う": ["レディ","執行者","学者"],
  "血の刃": ["レディ","執行者","学者"],
  "切腹": ["追跡者","守護者","執行者","学者"],
  "冷気の霧": ["追跡者","守護者","レディ","無頼漢","執行者","学者","葬儀屋"],
  "霜踏み": ["追跡者","守護者","レディ","無頼漢","復讐者","執行者","学者","葬儀屋"],
  "白い影の誘い": ["追跡者","守護者","レディ","無頼漢","執行者","学者","葬儀屋"], // 復讐者は※(初期戦技のため)
  "アローレイン": ["鉄の目"],
};
const MAJUTSU_CHAR = "隠者";
const KITOU_CHAR = "復讐者";
const FUKA_EXCLUDED_CHAR = "隠者"; // 武器の付加の枠は隠者以外の全キャラが使える

// あるスキルが、指定キャラのビルドで実際に効果を発揮するか判定する
function isSkillUsableByChar(skillText, charName) {
  let m = skillText.match(/^出撃時の武器の戦技を「(.+)」にする$/);
  if (m) return (GEKI_AVAILABLE[m[1]] || []).includes(charName);
  m = skillText.match(/^出撃時の武器の魔術を「(.+)」にする$/);
  if (m) return charName === MAJUTSU_CHAR;
  m = skillText.match(/^出撃時の武器の祈祷を「(.+)」にする$/);
  if (m) return charName === KITOU_CHAR;
  if (/^出撃時の武器に.+を付加$/.test(skillText)) return charName !== FUKA_EXCLUDED_CHAR;
  m = skillText.match(/^【(.+?)】/);
  if (m) return m[1] === charName;
  return true;
}

// スキルが「初期戦技/魔術/祈祷/武器付加変更」カテゴリのどれに属するか
// （4つの枠はそれぞれ独立しており、同じ枠の中でだけ左のスロットが優先され右は無効になる）
function weaponChangeCategory(skillText) {
  if (/^出撃時の武器の戦技を「.+」にする$/.test(skillText)) return "戦技";
  if (/^出撃時の武器の魔術を「.+」にする$/.test(skillText)) return "魔術";
  if (/^出撃時の武器の祈祷を「.+」にする$/.test(skillText)) return "祈祷";
  if (/^出撃時の武器に.+を付加$/.test(skillText)) return "付加";
  if (/^潜在する力から、.+を見つけやすくなる$/.test(skillText)) return "探索";
  return null;
}

// 「キャラ専用効果とキャラ非対応の出撃時変更が同居」判定：
// 【キャラX】専用スキルと、Xが使えない戦技/魔術/祈祷/付加変更スキルが同じ遺物にある場合、
// どのキャラで使っても必ず片方が発動しない（ゲームルール上、恒久的に確定した不噛み合い）。
function hasCharMismatchCombo(relic) {
  const texts = relic.skills.map((s) => skillFullText(s));
  for (const t of texts) {
    const m = t.match(/^【(.+?)】/);
    if (!m) continue;
    const owner = m[1];
    for (const t2 of texts) {
      if (t2 === t) continue;
      if (!weaponChangeCategory(t2)) continue;
      if (!isSkillUsableByChar(t2, owner)) return true;
    }
  }
  return false;
}

// 魔術/祈祷適性判定：Lv15の4パターン（通常/変更1/変更2/両方積み）全てで、
// 知力(またはFTH)とFPの両方が基準未満のキャラは「確定非対応」（症例検討で確認済み）。
// 基準：知力28・信仰41・FP140（10キャラの自然な区切りから設定）
const MAGIC_NO_APTITUDE_CHARS = ["守護者", "鉄の目", "執行者"];
const PRAYER_NO_APTITUDE_CHARS = ["追跡者", "守護者", "鉄の目", "レディ", "無頼漢", "執行者", "学者"];

// スキルのtier無視の基礎名（数値スキルはnumeric.base、それ以外はtextそのもの）
function skillBaseName(s) {
  return s.numeric ? s.numeric.base : s.text;
}
// スキルのレベル(+N)。数値スキルでなければ0（同じ効果どうしを比べる時に、高いほうを優先するために使う）
// 絞り込み：ルールに関係する効果（必須・有ったら嬉しい・重ね掛け）が、すべて他の遺物に同じかそれ以上のレベルで含まれ、
// かつ戦技/魔術/祈祷/付加/探索の枠を余計に持たない遺物は、代わりになるので候補から外す（同じ内容の遺物は全部残す）
function pruneDominatedRelics(list, relevantSet) {
  const info = list.map((r) => {
    const v = {};
    r.skills.forEach((s) => { const b = skillBaseName(s); if (relevantSet.has(b)) { const l = s.numeric ? s.numeric.value : 0; if (!(b in v) || v[b] < l) v[b] = l; } });
    return { r, v, cats: new Set(skillCategoriesOf(r)) };
  });
  const covers = (b, a) => { // bがaの代わりになるか
    for (const k in a.v) { if (!(k in b.v) || b.v[k] < a.v[k]) return false; }
    for (const c of b.cats) if (!a.cats.has(c)) return false;
    return true;
  };
  return info.filter((a, i) => !info.some((b, j) => j !== i && covers(b, a) && !covers(a, b))).map((x) => x.r);
}
function skillLevelOf(s) {
  return s && s.numeric ? s.numeric.value : 0;
}
function isMagicRelatedSkill(baseName) {
  if (weaponChangeCategory(baseName) === "魔術") return true;
  if (baseName === "魔術強化") return true;
  if (/の魔術を強化$/.test(baseName)) return true;
  if (baseName === "潜在する力から、杖を見つけやすくなる") return true;
  return false;
}
function isPrayerRelatedSkill(baseName) {
  if (weaponChangeCategory(baseName) === "祈祷") return true;
  if (baseName === "祈祷強化") return true;
  if (/の祈祷を強化$/.test(baseName)) return true;
  if (baseName === "潜在する力から、聖印を見つけやすくなる") return true;
  return false;
}
// 「【キャラX】専用スキル」と「Xが魔術適性確定非対応なのに魔術関連スキル」が同居しているか
function hasMagicNoAptitudeCombo(relic) {
  const texts = relic.skills.map((s) => skillFullText(s));
  for (const t of texts) {
    const m = t.match(/^【(.+?)】/);
    if (!m) continue;
    const owner = m[1];
    if (!MAGIC_NO_APTITUDE_CHARS.includes(owner)) continue;
    for (const s2 of relic.skills) {
      if (isMagicRelatedSkill(skillBaseName(s2))) return true;
    }
  }
  return false;
}
// 「【キャラX】専用スキル」と「Xが祈祷適性確定非対応なのに祈祷関連スキル」が同居しているか
function hasPrayerNoAptitudeCombo(relic) {
  const texts = relic.skills.map((s) => skillFullText(s));
  for (const t of texts) {
    const m = t.match(/^【(.+?)】/);
    if (!m) continue;
    const owner = m[1];
    if (!PRAYER_NO_APTITUDE_CHARS.includes(owner)) continue;
    for (const s2 of relic.skills) {
      if (isPrayerRelatedSkill(skillBaseName(s2))) return true;
    }
  }
  return false;
}

/* ===== ビルド提案エンジン（症例検討で固めた仕様） =====
   ・盃はユーザーが選ぶ（自動選択しない）
   ・必須（重ね掛け不可）は複数、重ね掛け枠は1種類、有ったら嬉しいは優先順位付きリスト
   ・除外条件はテキスト部分一致
   ・0)除外→1)必須の色×遺物を全探索→2)残り枠に重ね掛けを全探索→3)残り枠に有ったら嬉しいを優先順で1つずつ
   ・組み合わせ数が閾値を超える場合は実行しない（対処法を提示） */
const BUILD_SEARCH_THRESHOLD = 10000;
const BUILD_SEARCH_TIME_LIMIT_MS = 4000;

// 「最大HP上昇」のように通常/深層で実体が違うスキルは、reqItem.depthHintで景色/昏景を明示させる
function reqItemBaseText(reqItem) {
  return reqItem.skill;
}
function relicHasReqSkill(relic, reqItem) {
  if (reqItem.depthHint && relic.depth !== reqItem.depthHint) return false;
  return relic.skills.some((s) => skillBaseName(s) === reqItem.skill);
}

// exclude: [{skill, depthHint}] の配列。効果名・デメリット名のどちらでも指定でき、完全一致すれば遺物ごと除外する
function applyExclude(relics, excludeList) {
  if (!excludeList || excludeList.length === 0) return relics;
  return relics.filter((r) => {
    for (const item of excludeList) {
      if (item.depthHint && r.depth !== item.depthHint) continue;
      const matches = r.skills.some((s) => skillBaseName(s) === item.skill || s.demerit === item.skill);
      if (matches) return false;
    }
    return true;
  });
}

// チャリスの使用可能スロット一覧（[{color, depth, slotIndex}]、「無」は除外）
// 「無」は使えないスロットではなく、色の指定が無い（どの色でも入れられる）ワイルドカード枠
function chaliceUsableSlots(colors, depths) {
  const slots = [];
  colors.forEach((c, i) => { if (c) slots.push({ color: c === "無" ? "任意" : c, depth: "景色", slotIndex: i }); });
  depths.forEach((c, i) => { if (c) slots.push({ color: c === "無" ? "任意" : c, depth: "昏景", slotIndex: 3 + i }); });
  return slots;
}
// スロットの色制約に、遺物の色が合っているか（「任意」はどの色でも合致する）
function slotColorMatches(slot, relicColor) {
  return slot.color === "任意" || slot.color === relicColor;
}

// ある遺物が持つ、戦技/魔術/祈祷/付加/探索の各カテゴリ（ゲーム上「左側優先」で1つしか発動しない枠）の集合
function skillCategoriesOf(relic) {
  const cats = new Set();
  relic.skills.forEach((s) => {
    const cat = weaponChangeCategory(skillFullText(s));
    if (cat) cats.add(cat);
  });
  return cats;
}

// 必須アイテムを、使用可能スロットへ割り当てる全パターンをバックトラックで列挙する
// （同じ色・深度のスロットは区別せず、実質的に異なる割り当てだけを列挙する）
function enumerateAssignments(items, slots) {
  const results = [];
  const usedSlot = new Array(slots.length).fill(false);
  const assignment = new Array(items.length).fill(-1);
  // 同一(color,depth)のスロットは1つの代表だけ試せば十分（結果は同じなので重複を避ける）
  function backtrack(itemIdx) {
    if (itemIdx === items.length) {
      results.push(assignment.slice());
      return;
    }
    const item = items[itemIdx];
    const dh = mustEntryDepthHint(item);
    const triedColorDepth = new Set();
    for (let si = 0; si < slots.length; si++) {
      if (usedSlot[si]) continue;
      const slot = slots[si];
      const key = `${slot.color}|${slot.depth}`;
      if (triedColorDepth.has(key)) continue; // 同条件スロットは1回だけ試す
      if (dh && slot.depth !== dh) continue;
      triedColorDepth.add(key);
      usedSlot[si] = true;
      assignment[itemIdx] = si;
      backtrack(itemIdx + 1);
      usedSlot[si] = false;
      assignment[itemIdx] = -1;
    }
  }
  backtrack(0);
  return results;
}

// 必須の「エントリ」は、通常は{skill,depthHint}をそのまま使うが、
// まとめ候補（1枚で複数の必須をまとめて満たす案）は {merged:true, items:[必須,必須,...]} という形になる
function mustEntrySkillNames(entry) {
  return entry.merged ? entry.items.map((it) => it.skill) : [entry.skill];
}
function mustEntryDepthHint(entry) {
  if (!entry.merged) return entry.depthHint;
  const hints = entry.items.map((it) => it.depthHint).filter(Boolean);
  return hints.length ? hints[0] : null;
}
function relicHasMustEntry(relic, entry) {
  const dh = mustEntryDepthHint(entry);
  if (dh && relic.depth !== dh) return false;
  return mustEntrySkillNames(entry).every((skillName) => relic.skills.some((s) => skillBaseName(s) === skillName));
}

// 必須同士で、1枚の遺物にまとめて満たせる組み合わせ（2つ以上）を探す。
// 計算量を抑えるため、まとめられる案が見つかった時だけ、そこから1つずつ拡張を試す形にする
// （※今回は「1つのまとめ」だけを候補にする。複数のまとめを同時に組み合わせる案までは対象外）
function findMustMergeGroups(musts, usable) {
  const n = musts.length;
  if (n < 2) return [];
  function satisfies(r, idxs) {
    return idxs.every((idx) => {
      const item = musts[idx];
      if (item.depthHint && r.depth !== item.depthHint) return false;
      return r.skills.some((s) => skillBaseName(s) === item.skill);
    });
  }
  let groups = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (usable.some((r) => satisfies(r, [i, j]))) groups.push([i, j]);
    }
  }
  let changed = groups.length > 0;
  while (changed) {
    changed = false;
    const additions = [];
    groups.forEach((g) => {
      for (let k = 0; k < n; k++) {
        if (g.includes(k)) continue;
        const extended = [...g, k].sort((a, b) => a - b);
        const key = extended.join(",");
        if (groups.some((x) => x.join(",") === key) || additions.some((x) => x.join(",") === key)) continue;
        if (usable.some((r) => satisfies(r, extended))) { additions.push(extended); changed = true; }
      }
    });
    groups = groups.concat(additions);
  }
  const seen = new Set();
  return groups.filter((g) => {
    const key = g.join(",");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function buildProposal(requirement, RELICS, importanceOverrides) {
  const { chaliceColors, chaliceDepths, musts, stackable, nice, exclude } = requirement;
  const slots = chaliceUsableSlots(chaliceColors, chaliceDepths);

  if (musts.length > slots.length) {
    return { ok: false, category: "C", reason: `必須の数（${musts.length}）が、使用可能な枠の数（${slots.length}）を超えています。` };
  }

  const usable = applyExclude(RELICS.filter((r) => !r.sell), exclude);

  // B：必須の中に、除外後の手持ち全体（このチャリスの色に関わらず）どこにも候補が無いものがあるか
  for (const item of musts) {
    const anyMatch = usable.some((r) => relicHasReqSkill(r, item));
    if (!anyMatch) {
      return { ok: false, category: "B", reason: `必須「${item.skill}${item.depthHint ? `（${item.depthHint}）` : ""}」を持つ遺物が、除外条件を除いた手持ちの中に見つかりません。` };
    }
  }

  // 必須をそのまま1つずつ割り当てる案（通常案）に加え、
  // 1枚の遺物にまとめて満たせる必須の組み合わせがあれば、その分枠を浮かせる案も候補にする
  const mergeGroups = findMustMergeGroups(musts, usable);
  const entryVariants = [musts.map((m) => ({ merged: false, skill: m.skill, depthHint: m.depthHint }))];
  mergeGroups.forEach((g) => {
    const merged = { merged: true, items: g.map((idx) => musts[idx]) };
    const remaining = musts
      .map((m, i) => ({ m, i }))
      .filter(({ i }) => !g.includes(i))
      .map(({ m }) => ({ merged: false, skill: m.skill, depthHint: m.depthHint }));
    entryVariants.push([merged, ...remaining]);
  });

  const niceBaseList = nice.map((n) => n.skill);
  const relevantSet = new Set([...musts.map((m) => m.skill), ...niceBaseList, ...(stackable ? [stackable.skill] : [])]);
  const startTime = Date.now();
  let best = null; // { score, combos: [{assign, combo, entries}] }（最後に、お互いに勝つ所がある案だけを並べて作る）
  const evals = []; // 試した完成形すべて：{assign, combo, entries, v(効果ごとのレベル), score}
  let timedOut = false; // 時間切れで途中までの結果になったか
  let anyAssignmentFound = false;
  let totalCombosAll = 0;
  let overThreshold = false;

  for (const entries of entryVariants) {
    if (overThreshold) break;
    if (Date.now() - startTime > BUILD_SEARCH_TIME_LIMIT_MS) { timedOut = true; break; }
    const assignments = enumerateAssignments(entries, slots);
    if (assignments.length === 0) continue;

    const perAssignmentCandidates = [];
    for (const assign of assignments) {
      const candLists = [];
      let feasible = true;
      for (let i = 0; i < entries.length; i++) {
        const slot = slots[assign[i]];
        const cands = pruneDominatedRelics(usable.filter((r) => slotColorMatches(slot, r.effectiveColor) && r.depth === slot.depth && relicHasMustEntry(r, entries[i])), relevantSet);
        if (cands.length === 0) { feasible = false; break; }
        candLists.push(cands);
      }
      if (!feasible) continue;
      const comboCount = candLists.reduce((a, c) => a * c.length, 1);
      totalCombosAll += comboCount;
      if (totalCombosAll > BUILD_SEARCH_THRESHOLD) { overThreshold = true; break; }
      perAssignmentCandidates.push({ assign, candLists });
    }
    if (overThreshold) break;
    if (perAssignmentCandidates.length > 0) anyAssignmentFound = true;

    for (const { assign, candLists } of perAssignmentCandidates) {
      if (Date.now() - startTime > BUILD_SEARCH_TIME_LIMIT_MS) { timedOut = true; break; }
      const idxs = new Array(candLists.length).fill(0);
      while (true) {
        const combo = idxs.map((ci, i) => candLists[i][ci]);
        // カテゴリ枠（戦技/魔術/祈祷/付加/探索）の左右関係チェック：必須スキルが、より左の同カテゴリに潰されていないか
        let categoryOk = true;
        const leftmostCat = new Map();
        for (let i = 0; i < combo.length; i++) {
          const slotIdx = assign[i];
          skillCategoriesOf(combo[i]).forEach((cat) => {
            const cur = leftmostCat.get(cat);
            if (cur === undefined || slotIdx < cur) leftmostCat.set(cat, slotIdx);
          });
        }
        for (let i = 0; i < entries.length && categoryOk; i++) {
          for (const skillName of mustEntrySkillNames(entries[i])) {
            const cat = weaponChangeCategory(skillName);
            if (!cat) continue;
            if (leftmostCat.get(cat) !== assign[i]) { categoryOk = false; break; }
          }
        }
        if (categoryOk) {
          // 必須を割り当てた後、残った枠を重ね掛け→有ったら嬉しいで最後まで充填し、完成形の最終スコアで比べる
          // （「まとめて枠を浮かせる」案の価値は、浮いた枠に何が入るかまで見ないと正しく測れないため）
          const { filled } = fillRemainingSlots(assign, combo, entries, stackable, nice, usable, slots);
          // 重ね掛けの枚数（必須の遺物が、おまけで持っている分も含める）
          let stackCount = 0;
          for (let i = 0; i < combo.length; i++) {
            const excludeNames = mustEntrySkillNames(entries[i]);
            for (const s of combo[i].skills) {
              const base = skillBaseName(s);
              if (excludeNames.includes(base)) continue;
              if (stackable && base === stackable.skill && (!stackable.depthHint || combo[i].depth === stackable.depthHint)) stackCount++;
            }
          }
          filled.forEach((f) => { if (f.reason === "重ね掛け") stackCount++; });
          // 有ったら嬉しいの各項目が、この完成形の中で到達した最高レベル(+N)（無いものは-1）。
          // 必須の遺物も、重ね掛けの遺物も、有ったら嬉しいの遺物も、同じ基準で数える
          const lv = {};
          const allRelics = [...combo, ...filled.map((f) => f.relic)];
          allRelics.forEach((r) => r.skills.forEach((sk) => {
            const b = skillBaseName(sk);
            if (niceBaseList.includes(b)) { const l = skillLevelOf(sk); if (!(b in lv) || lv[b] < l) lv[b] = l; }
          }));
          // 点数：重ね掛けの枚数 → 有ったら嬉しいを上位の項目から順に（同じ項目ではレベルが高い方）
          const score = [stackCount, ...niceBaseList.map((k) => (k in lv ? lv[k] : -1))];
          evals.push({ assign, combo, entries, filled, score });
        }
        // 次の組み合わせへ
        let carry = idxs.length - 1;
        while (carry >= 0) {
          idxs[carry]++;
          if (idxs[carry] < candLists[carry].length) break;
          idxs[carry] = 0; carry--;
        }
        if (carry < 0) break;
      }
    }
  }

  // 並べる案：先頭案（同点＝効果が同じで遺物だけが違う案を含む）と、別案。
  // 別案＝先頭案の効果は全部残したまま、同じ効果のレベルが低く、そのかわり下位の効果が増える案
  // 6個の遺物の顔ぶれが同じ案は1つにまとめる（初期変更の結果が違う案はまとめない）
  if (evals.length > 0) {
    const cmp = (p, q) => { for (let i = 0; i < p.score.length; i++) { if (p.score[i] !== q.score[i]) return q.score[i] - p.score[i]; } return 0; };
    const seen = new Map();
    evals.forEach((e) => {
      const placed = [...e.combo.map((r, i) => ({ r, s: e.assign[i] })), ...e.filled.map((f) => ({ r: f.relic, s: f.slotIdx }))];
      const win = {};
      placed.forEach(({ r, s }) => skillCategoriesOf(r).forEach((cat) => { if (!(cat in win) || s < win[cat].s) win[cat] = { s, id: r.id }; }));
      const key = placed.map((x) => x.r.id).sort().join("|") + "#" + Object.keys(win).sort().map((c) => `${c}:${win[c].id}`).join(",");
      if (!seen.has(key)) seen.set(key, e);
    });
    const uniq = [...seen.values()].sort(cmp);
    const top = uniq[0];
    const tops = uniq.filter((e) => cmp(e, top) === 0);
    const alts = [];
    uniq.forEach((e) => {
      if (e.score[0] !== top.score[0] || cmp(e, top) === 0) return;
      let ok = true, low = -1, gain = -1;
      for (let i = 1; i < top.score.length; i++) {
        const t = top.score[i], x = e.score[i];
        if (t >= 0 && x < 0) { ok = false; break; }
        if (t >= 0 && x < t && low < 0) low = i;
        if (t < 0 && x >= 0) gain = Math.max(gain, i);
      }
      if (ok && low >= 0 && gain > low) alts.push(e);
    });
    best = { score: top.score, combos: [...tops, ...alts].map((e) => ({ assign: e.assign, combo: e.combo, entries: e.entries })) };
  }

  if (overThreshold) {
    return { ok: false, category: "閾値超過", reason: `試すべき組み合わせが多すぎるため計算しません。必須または有ったら嬉しいの数を絞ってください。` };
  }
  if (!best && timedOut) {
    return { ok: false, category: "時間切れ", reason: "計算に時間がかかり、組み合わせが見つかる前に打ち切りました。必須または有ったら嬉しいの数を減らして、もう一度試してください。" };
  }
  if (!anyAssignmentFound) {
    return { ok: false, category: "A", reason: "必須スキル同士の色・深度が噛み合わず、同じ盃の中に同居できる組み合わせが見つかりません。" };
  }
  if (!best) {
    return { ok: false, category: "A", reason: "必須スキル同士の色・深度、または戦技/魔術/祈祷/付加/探索の同一枠が噛み合わず、同じ盃の中に同居できる組み合わせが見つかりません。" };
  }

  return { ok: true, slots, musts, stackable, nice, best, usable, timedOut, needsTieBreak: best.combos.length > 1 };
}

// フェーズ2・3：必須で埋まらなかった残り枠に、重ね掛け枠→有ったら嬉しいの順で埋める
function fillRemainingSlots(assign, combo, musts, stackable, nice, usable, slots) {
  const usedSlotIdx = new Set(assign);
  const usedRelicIds = new Set(combo.map((r) => r.id));
  let remainingSlotIdx = slots.map((_, i) => i).filter((i) => !usedSlotIdx.has(i));
  const filled = [];

  // 戦技/魔術/祈祷/付加/探索の各カテゴリについて、現時点で一番左（小さいslotIdx）で確保されている位置を記録する
  const claimedCategories = new Map();
  combo.forEach((relic, i) => {
    const slotIdx = assign[i];
    skillCategoriesOf(relic).forEach((cat) => {
      const cur = claimedCategories.get(cat);
      if (cur === undefined || slotIdx < cur) claimedCategories.set(cat, slotIdx);
    });
  });
  // このslotIdxに候補を置くと、より右にある既存のカテゴリ確保（必須等）を潰してしまわないか
  function violatesCategory(candidate, slotIdx) {
    for (const cat of skillCategoriesOf(candidate)) {
      const claimedAt = claimedCategories.get(cat);
      if (claimedAt !== undefined && slotIdx < claimedAt) return true;
    }
    return false;
  }
  function registerClaims(candidate, slotIdx) {
    skillCategoriesOf(candidate).forEach((cat) => {
      const cur = claimedCategories.get(cat);
      if (cur === undefined || slotIdx < cur) claimedCategories.set(cat, slotIdx);
    });
  }

  // 重ね掛け候補が複数（同tier）ある時、有ったら嬉しいへの該当有無で優先順位を付ける
  function niceScoreOf(relic, excludeSkill) {
    let best = -1;
    nice.forEach((n, idx) => {
      if (n.skill === excludeSkill) return;
      if (relic.skills.some((s) => skillBaseName(s) === n.skill)) {
        const score = nice.length - idx;
        if (score > best) best = score;
      }
    });
    return best;
  }

  if (stackable) {
    const tiers = tiersForBase(stackable.skill, stackable.depthHint);
    const isTrueStack = tiers.length > 0 && tiers[0].entry.stackable === true;
    for (const slotIdx of [...remainingSlotIdx]) {
      const slot = slots[slotIdx];
      if (stackable.depthHint && slot.depth !== stackable.depthHint) continue;
      let picked = null;
      if (isTrueStack) {
        // 真の重ね掛け：毎回、その時点で選べる最高tierを選ぶ（同tierの中では有ったら嬉しいへの該当を優先）
        const cands = usable.filter((r) => slotColorMatches(slot, r.effectiveColor) && r.depth === slot.depth && !usedRelicIds.has(r.id) &&
          !violatesCategory(r, slotIdx) &&
          r.skills.some((s) => skillBaseName(s) === stackable.skill));
        if (cands.length) {
          cands.sort((a, b) => {
            const tv = (r) => { const s = r.skills.find((s2) => skillBaseName(s2) === stackable.skill); return s && s.numeric ? s.numeric.value : 0; };
            const tierDiff = tv(b) - tv(a);
            if (tierDiff !== 0) return tierDiff;
            return niceScoreOf(b, stackable.skill) - niceScoreOf(a, stackable.skill);
          });
          picked = cands[0];
        }
      } else {
        // tier違い共存型：まだ使っていないtierの中で一番高いものから（同tierの中では有ったら嬉しいへの該当を優先）
        for (const t of tiers) {
          const cands = usable.filter((r) => slotColorMatches(slot, r.effectiveColor) && r.depth === slot.depth && !usedRelicIds.has(r.id) &&
            !violatesCategory(r, slotIdx) &&
            r.skills.some((s) => skillBaseName(s) === stackable.skill && (s.numeric ? s.numeric.value : 0) === t.value));
          if (cands.length) {
            cands.sort((a, b) => niceScoreOf(b, stackable.skill) - niceScoreOf(a, stackable.skill));
            picked = cands[0];
            break;
          }
        }
      }
      if (picked) {
        filled.push({ slotIdx, relic: picked, reason: "重ね掛け" });
        usedRelicIds.add(picked.id);
        registerClaims(picked, slotIdx);
        remainingSlotIdx = remainingSlotIdx.filter((i) => i !== slotIdx);
      }
    }
  }

  for (let ni = 0; ni < nice.length; ni++) {
    const n = nice[ni];
    for (const slotIdx of [...remainingSlotIdx]) {
      const slot = slots[slotIdx];
      if (n.depthHint && slot.depth !== n.depthHint) continue;
      const cands = usable.filter((r) => slotColorMatches(slot, r.effectiveColor) && r.depth === slot.depth && !usedRelicIds.has(r.id) &&
        !violatesCategory(r, slotIdx) &&
        r.skills.some((s) => skillBaseName(s) === n.skill));
      if (!cands.length) continue;
      let picked = cands[0];
      if (cands.length > 1) {
        let bestScore = -1;
        let bestLevel = -1;
        for (const c of cands) {
          let score = 0;
          for (let nj = ni + 1; nj < nice.length; nj++) {
            if (c.skills.some((s) => skillBaseName(s) === nice[nj].skill)) { score = nice.length - nj; break; }
          }
          // 同じ点なら、この効果のレベル(+N)が高い遺物を選ぶ（デメリットが付いても価値は下げない）
          const level = Math.max(0, ...c.skills.filter((s) => skillBaseName(s) === n.skill).map(skillLevelOf));
          if (score > bestScore || (score === bestScore && level > bestLevel)) { bestScore = score; bestLevel = level; picked = c; }
        }
      }
      filled.push({ slotIdx, relic: picked, reason: `有ったら嬉しい#${ni + 1}` });
      usedRelicIds.add(picked.id);
      registerClaims(picked, slotIdx);
      remainingSlotIdx = remainingSlotIdx.filter((i) => i !== slotIdx);
    }
  }

  return { filled, emptySlotIdx: remainingSlotIdx };
}

// あるスキルの「同一スキル名の重ね掛け」可否を調べる（DAMAGE_TABLEを優先、無ければ効果量データを見る）
function lookupStackable(skillText, depth) {
  const dmg = DAMAGE_TABLE[skillText];
  if (dmg) return dmg.stacks;
  const entry = lookupEffectEntry(skillText, depth);
  return entry ? entry.stackable : null;
}

// 「出撃時の武器の戦技を「〇〇」にする」を持つ場合、その戦技名を返す（無ければnull）
/* ===== 「重ね掛け不可（戦技/魔術/祈祷/キャラ固有）」絞り込み用マスターデータ（EFFECT_TABLEから抽出） ===== */
const TIER_BREAKDOWN_GEKI = EFFECT_TABLE
  .map((e) => e.name.match(/^出撃時の武器の戦技を「(.+?)」にする$/))
  .filter(Boolean).map((m) => m[1]);
const TIER_BREAKDOWN_MAJUTSU = EFFECT_TABLE
  .map((e) => e.name.match(/^出撃時の武器の魔術を「(.+?)」にする$/))
  .filter(Boolean).map((m) => m[1]);
const TIER_BREAKDOWN_KITOU = EFFECT_TABLE
  .map((e) => e.name.match(/^出撃時の武器の祈祷を「(.+?)」にする$/))
  .filter(Boolean).map((m) => m[1]);
const TIER_BREAKDOWN_CHAR_SKILLS = (() => {
  const byChar = {};
  EFFECT_TABLE.forEach((e) => {
    const m = e.name.match(/^【(.+?)】/);
    if (!m) return;
    const charName = m[1];
    if (!byChar[charName]) byChar[charName] = [];
    if (!byChar[charName].includes(e.name)) byChar[charName].push(e.name);
  });
  return byChar; // { "追跡者": ["【追跡者】...", ...], ... }
})();

// ビルド内（左スロットから順）で、各遺物の各スキルが実際に発動するかどうかを判定する。
// ・対象キャラでない【キャラ名】スキルは常に不発動
// ・戦技/魔術/祈祷/付加/探索の5枠は、同じ枠が既に左のスロットにあれば不発動
// ・重ね掛け不可のスキルは、完全一致する同名スキルが既に左のスロットにあれば不発動
function computeBuildActiveFlags(orderedRelics, chaliceChar) {
  const usedCategory = new Set();
  const usedNonStackable = new Set();
  return orderedRelics.map((relic) => relic.skills.map((s) => {
    const skillText = skillFullText(s);
    if (chaliceChar && !isSkillUsableByChar(skillText, chaliceChar)) return false;
    const category = weaponChangeCategory(skillText);
    if (category) {
      if (usedCategory.has(category)) return false;
      usedCategory.add(category);
      return true;
    }
    if (lookupStackable(skillText, relic.depth) === false) {
      if (usedNonStackable.has(skillText)) return false;
      usedNonStackable.add(skillText);
    }
    return true;
  }));
}


const CHALICES2 = {"共通":[["黄金樹の聖杯",["輝く","輝く","輝く"],["輝く","輝く","輝く"],"小壺商人のバザー (ラスボス撃破後)"],["霊樹の聖杯",["静まる","静まる","静まる"],["静まる","静まる","静まる"],"小壺商人のバザー (夜の王4体撃破後)"],["巨人樹の聖杯",["滴る","滴る","滴る"],["滴る","滴る","滴る"],"小壺商人のバザー (ラスボス以外の夜の王7体撃破後)"],["影樹の聖杯",["燃える","燃える","燃える"],["燃える","燃える","燃える"],"小壺商人のバザー (瓦礫の王撃破後)"]],"追跡者":[["追跡者の器",["燃える","燃える","滴る"],["燃える","燃える","滴る"],"初期"],["追跡者の盃",["輝く","静まる","静まる"],["輝く","静まる","静まる"],"小壺商人のバザー (グラディウス撃破後)"],["追跡者の高杯",["燃える","輝く","無"],["燃える","滴る","静まる"],"追跡者Chapter5達成"],["煤けた追跡者の器",["滴る","滴る","輝く"],["滴る","滴る","輝く"],"コレクターの看板"],["封じられた追跡者の器",["滴る","燃える","燃える"],["静まる","輝く","輝く"],"コレクターの看板"],["朽ちた追跡者の盃",["滴る","静まる","輝く"],["滴る","静まる","輝く"],"コレクターの看板(DLCで追加)"],["忘れられた追跡者の盃",["静まる","静まる","輝く"],["燃える","静まる","無"],"コレクターの看板(DLCで追加)"]],"守護者":[["守護者の器",["燃える","輝く","輝く"],["燃える","輝く","輝く"],"初期"],["守護者の盃",["滴る","滴る","静まる"],["滴る","滴る","静まる"],"小壺商人のバザー (グラディウス撃破後)"],["守護者の高杯",["滴る","輝く","無"],["燃える","滴る","輝く"],"守護者Chapter6達成"],["煤けた守護者の器",["燃える","静まる","静まる"],["燃える","静まる","静まる"],"コレクターの看板"],["封じられた守護者の器",["輝く","輝く","燃える"],["静まる","静まる","輝く"],"コレクターの看板"],["朽ちた守護者の盃",["輝く","静まる","静まる"],["輝く","静まる","静まる"],"コレクターの看板(DLCで追加)"],["忘れられた守護者の盃",["静まる","滴る","滴る"],["燃える","滴る","無"],"コレクターの看板(DLCで追加)"]],"鉄の目":[["鉄の目の器",["輝く","静まる","静まる"],["輝く","静まる","静まる"],"初期"],["鉄の目の盃",["燃える","滴る","輝く"],["燃える","滴る","輝く"],"小壺商人のバザー (グラディウス撃破後)"],["鉄の目の高杯",["燃える","静まる","無"],["燃える","燃える","静まる"],"鉄の目Chapter4達成"],["煤けた鉄の目の器",["滴る","輝く","輝く"],["滴る","輝く","輝く"],"コレクターの看板"],["封じられた鉄の目の器",["静まる","静まる","輝く"],["滴る","滴る","燃える"],"コレクターの看板"],["朽ちた鉄の目の盃",["滴る","滴る","静まる"],["滴る","滴る","静まる"],"コレクターの看板(DLCで追加)"],["忘れられた鉄の目の盃",["輝く","滴る","燃える"],["輝く","静まる","無"],"コレクターの看板(DLCで追加)"]],"レディ":[["レディの器",["燃える","滴る","滴る"],["燃える","滴る","滴る"],"初期"],["レディの盃",["輝く","輝く","静まる"],["輝く","輝く","静まる"],"小壺商人のバザー (グラディウス撃破後)"],["レディの高杯",["滴る","輝く","無"],["燃える","滴る","輝く"],"レディChapter5達成"],["煤けたレディの器",["燃える","燃える","静まる"],["燃える","燃える","静まる"],"コレクターの看板"],["封じられたレディの器",["滴る","滴る","燃える"],["静まる","静まる","輝く"],"コレクターの看板"],["朽ちたレディの盃",["滴る","静まる","静まる"],["滴る","静まる","静まる"],"コレクターの看板(DLCで追加)"],["忘れられたレディの盃",["静まる","輝く","輝く"],["燃える","静まる","無"],"コレクターの看板(DLCで追加)"]],"無頼漢":[["無頼漢の器",["燃える","静まる","静まる"],["燃える","静まる","静まる"],"初期"],["無頼漢の盃",["燃える","滴る","輝く"],["燃える","滴る","輝く"],"小壺商人のバザー (グラディウス撃破後)"],["無頼漢の高杯",["燃える","燃える","無"],["燃える","輝く","輝く"],"無頼漢Chapter4達成"],["煤けた無頼漢の器",["滴る","滴る","静まる"],["滴る","滴る","静まる"],"コレクターの看板"],["封じられた無頼漢の器",["静まる","静まる","燃える"],["輝く","滴る","滴る"],"コレクターの看板"],["朽ちた無頼漢の盃",["輝く","輝く","静まる"],["輝く","輝く","静まる"],"コレクターの看板(DLCで追加)"],["忘れられた無頼漢の盃",["輝く","滴る","燃える"],["燃える","静まる","無"],"コレクターの看板(DLCで追加)"]],"復讐者":[["復讐者の器",["滴る","滴る","輝く"],["滴る","滴る","輝く"],"初期"],["復讐者の盃",["燃える","燃える","静まる"],["燃える","燃える","静まる"],"小壺商人のバザー (グラディウス撃破後)"],["復讐者の高杯",["滴る","静まる","無"],["滴る","輝く","静まる"],"復讐者Chapter5達成"],["煤けた復讐者の器",["燃える","輝く","輝く"],["燃える","輝く","輝く"],"コレクターの看板"],["封じられた復讐者の器",["輝く","滴る","滴る"],["静まる","静まる","燃える"],"コレクターの看板"],["朽ちた復讐者の盃",["燃える","燃える","輝く"],["燃える","燃える","輝く"],"コレクターの看板(DLCで追加)"],["忘れられた復讐者の盃",["静まる","燃える","燃える"],["輝く","静まる","無"],"コレクターの看板(DLCで追加)"]],"隠者":[["隠者の器",["滴る","滴る","静まる"],["滴る","滴る","静まる"],"初期"],["隠者の盃",["燃える","滴る","輝く"],["燃える","滴る","輝く"],"小壺商人のバザー (グラディウス撃破後)"],["隠者の高杯",["輝く","静まる","無"],["滴る","静まる","静まる"],"隠者Chapter2達成"],["煤けた隠者の器",["燃える","燃える","輝く"],["燃える","燃える","輝く"],"コレクターの看板"],["封じられた隠者の器",["静まる","滴る","滴る"],["輝く","輝く","燃える"],"コレクターの看板"],["朽ちた隠者の盃",["燃える","燃える","滴る"],["燃える","燃える","滴る"],"コレクターの看板(DLCで追加)"],["忘れられた隠者の盃",["輝く","滴る","燃える"],["滴る","静まる","無"],"コレクターの看板(DLCで追加)"]],"執行者":[["執行者の器",["燃える","輝く","輝く"],["燃える","輝く","輝く"],"初期"],["執行者の盃",["燃える","滴る","静まる"],["燃える","滴る","静まる"],"小壺商人のバザー (グラディウス撃破後)"],["執行者の高杯",["滴る","輝く","無"],["輝く","輝く","静まる"],"執行者Chapter2達成"],["煤けた執行者の器",["燃える","燃える","滴る"],["燃える","燃える","滴る"],"コレクターの看板"],["封じられた執行者の器",["輝く","輝く","燃える"],["静まる","静まる","滴る"],"コレクターの看板"],["朽ちた執行者の盃",["燃える","燃える","輝く"],["燃える","燃える","輝く"],"コレクターの看板(DLCで追加)"],["忘れられた執行者の盃",["静まる","滴る","燃える"],["輝く","静まる","無"],"コレクターの看板(DLCで追加)"]],"学者":[["学者の器",["燃える","燃える","輝く"],["燃える","燃える","輝く"],"初期"],["学者の盃",["滴る","静まる","輝く"],["滴る","静まる","輝く"],"小壺商人のバザー(加入後)"],["学者の高杯",["燃える","滴る","無"],["燃える","輝く","輝く"],"学者Chapter3達成"],["煤けた学者の器",["滴る","静まる","静まる"],["滴る","静まる","静まる"],"コレクターの看板"],["封じられた学者の器",["輝く","燃える","燃える"],["静まる","滴る","滴る"],"コレクターの看板"],["朽ちた学者の盃",["滴る","滴る","静まる"],["滴る","滴る","静まる"],"コレクターの看板"],["忘れられた学者の盃",["輝く","静まる","滴る"],["燃える","静まる","無"],"コレクターの看板"]],"葬儀屋":[["葬儀屋の器",["滴る","静まる","静まる"],["滴る","静まる","静まる"],"初期"],["葬儀屋の盃",["燃える","輝く","輝く"],["燃える","輝く","輝く"],"小壺商人のバザー(加入後)"],["葬儀屋の高杯",["静まる","輝く","無"],["滴る","静まる","輝く"],"葬儀屋Chapter5達成"],["煤けた葬儀屋の器",["燃える","燃える","滴る"],["燃える","燃える","滴る"],"コレクターの看板"],["封じられた葬儀屋の器",["静まる","静まる","滴る"],["輝く","燃える","燃える"],"コレクターの看板"],["朽ちた葬儀屋の盃",["燃える","滴る","滴る"],["燃える","滴る","滴る"],"コレクターの看板"],["忘れられた葬儀屋の盃",["輝く","輝く","燃える"],["滴る","輝く","無"],"コレクターの看板"]]};
const CHALICE_NOTE = "※出典：神攻略Wiki（kamikouryaku.net）。左3枠＝通常スロット、右3枠＝深層スロット（深き夜クリア後に解放）。";

/* ---------- チップ ---------- */
// 盃の3スロット色を小さな丸で表示するスウォッチ（通常/深層の2段）
function ChaliceSwatch({ colors, deepColors }) {
  const renderDots = (arr) =>
    arr.map((c, i) => (
      <span
        key={i}
        className="chalice-dot"
        style={{ background: c === "無" ? "#4a4335" : (COLOR_STYLE[c] || COLOR_STYLE["固有"]).ring }}
        title={c}
      />
    ));
  return (
    <span className="chalice-swatch-wrap">
      <span className="chalice-swatch">{renderDots(colors)}</span>
      {deepColors && (
        <span className="chalice-swatch deep">{renderDots(deepColors)}</span>
      )}
    </span>
  );
}

// 盃選択用のカスタムドロップダウン（選択肢の時点で色スウォッチを表示するため<select>の代わりに使用）
function ChaliceListbox({ options, value, onChange, disabled, placeholder }) {
  const [open, setOpen] = useState(false);
  const wrapRef = React.useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const current = options.find((o) => o.value === value);

  return (
    <div className={`chalice-listbox${disabled ? " disabled" : ""}`} ref={wrapRef}>
      <button
        type="button"
        className="chalice-listbox-btn"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
      >
        {current ? (
          <>
            <ChaliceSwatch colors={current.colors} deepColors={current.deepColors} />
            <span>{current.label}</span>
          </>
        ) : (
          <span className="placeholder">{placeholder}</span>
        )}
        <span className="chalice-listbox-caret">▾</span>
      </button>
      {open && !disabled && (
        <div className="chalice-listbox-menu">
          {options.map((o) => (
            <button
              type="button"
              key={o.value}
              className={`chalice-listbox-item${o.value === value ? " active" : ""}`}
              onClick={() => { onChange(o.value); setOpen(false); }}
            >
              <ChaliceSwatch colors={o.colors} deepColors={o.deepColors} />
              <span>{o.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// 汎用の検索付きドロップダウン（効果一覧からの選択などに使用）
// 検索の候補欄：入力欄を押している間は :focus-within（見た目の設定）で表示。状態を持たないので画面全体の描き直しが起きない
const SuggestBox = React.memo(function SuggestBox({ sg, onPickEffect, onPickMemo }) {
  if (sg.effects.length === 0 && sg.memos.length === 0) return null;
  return (
    <div className={`suggest-box${sg.token ? " has-token" : ""}`}>
      {sg.effects.length > 0 && (
        <div className="suggest-row">
          <span className="suggest-label">効果</span>
          {sg.effects.map((c) => (
            <button key={c.key} type="button" className="suggest-chip" onMouseDown={(e) => e.preventDefault()} onClick={() => onPickEffect(c)}>{c.label}</button>
          ))}
          {sg.effectRest > 0 && <span className="suggest-more">ほか{sg.effectRest}件…（続きを入力すると絞り込めます）</span>}
        </div>
      )}
      {sg.memos.length > 0 && (
        <div className="suggest-row">
          <span className="suggest-label">メモ</span>
          {sg.memos.map((m) => (
            <button key={m.w} type="button" className="suggest-chip memo" onMouseDown={(e) => e.preventDefault()} onClick={() => onPickMemo(m.w)}>{m.w}<small>{m.c}</small></button>
          ))}
          {sg.memoRest > 0 && <span className="suggest-more">ほか{sg.memoRest}件…（続きを入力すると絞り込めます）</span>}
        </div>
      )}
    </div>
  );
});

function SearchableListbox({ options, placeholder, onSelect, buttonLabel, disabledValues }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrapRef = React.useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase().replace(/＋/g, "+");
    if (!t) return options;
    return options.filter((o) => o.label.toLowerCase().replace(/＋/g, "+").includes(t));
  }, [options, q]);

  return (
    <div className="searchable-listbox" ref={wrapRef}>
      <button type="button" className="data-btn secondary" onClick={() => setOpen((v) => !v)}>
        {buttonLabel} ▾
      </button>
      {open && (
        <div className="searchable-listbox-menu">
          <input
            autoFocus
            className="search-input searchable-listbox-input"
            placeholder={placeholder}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="searchable-listbox-list">
            {filtered.length === 0 && <div className="searchable-listbox-empty">該当なし</div>}
            {filtered.slice(0, 300).map((o) => {
              const isDisabled = disabledValues && disabledValues.has(o.value);
              return (
                <button
                  type="button"
                  key={o.value}
                  className={`searchable-listbox-item${isDisabled ? " disabled" : ""}`}
                  disabled={!!isDisabled}
                  onClick={() => { if (isDisabled) return; onSelect(o.value); setOpen(false); setQ(""); }}
                >
                  {o.label}
                  {isDisabled ? <span className="searchable-listbox-selected-tag">選択済</span> : (o.count ? <span className="searchable-listbox-count">{o.count}</span> : null)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Android等、ネイティブのnumber inputに増減スピナーが出ない環境向けの
// タップ可能な＋／－ボタン付き数値入力
function NumberStepper({ value, onChange, step = 1, min = 0, className = "" }) {
  const clamp = (v) => Math.max(min, Math.round(v / step) * step * 100 / 100 || 0);
  const dec = () => onChange(Math.max(min, +(value - step).toFixed(2)));
  const inc = () => onChange(+(value + step).toFixed(2));
  return (
    <div className={`number-stepper ${className}`}>
      <button type="button" className="stepper-btn" onClick={dec} aria-label="減らす">−</button>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        className="number-input stepper-input"
        value={value}
        onChange={(e) => onChange(Math.max(min, parseFloat(e.target.value) || 0))}
      />
      <button type="button" className="stepper-btn" onClick={inc} aria-label="増やす">＋</button>
    </div>
  );
}

function Chip({ active, onClick, children, colorRing }) {
  return (
    <button
      onClick={onClick}
      style={{
        borderColor: active ? (colorRing || "#B9974A") : "#3A322A",
        background: active ? (colorRing ? `${colorRing}22` : "rgba(185,151,74,0.14)") : "transparent",
        color: active ? "#EFE6CC" : "#8C7F68",
      }}
      className="chip"
    >
      {children}
    </button>
  );
}

const PAGE_SIZE = 30;

/* ---------- インポート/エクスポート用ヘルパー ---------- */
// 様々な入力形式(コンパクト配列 / オブジェクト配列 / ラップ済みオブジェクト)を
// 内部で使うコンパクト行配列 [name,s1,d1,s2,d2,s3,d3,id] に正規化する
function normalizeImportedData(json) {
  let arr = json;
  if (arr && !Array.isArray(arr) && typeof arr === "object") {
    if (Array.isArray(arr.relics)) arr = arr.relics;
    else throw new Error("relics 配列が見つかりません");
  }
  if (!Array.isArray(arr)) throw new Error("配列形式のデータが必要です");
  if (arr.length === 0) return [];

  const first = arr[0];
  if (Array.isArray(first)) {
    // すでにコンパクト行形式
    return arr;
  }
  if (first && typeof first === "object") {
    // オブジェクト配列形式 (relic_name, skill1, skill1_demerit, ...) を変換
    return arr.map((o) => [
      o.relic_name ?? o.name ?? "",
      o.skill1 ?? (o.skills && o.skills[0] && o.skills[0].text) ?? "",
      o.skill1_demerit ?? (o.skills && o.skills[0] && o.skills[0].demerit) ?? "",
      o.skill2 ?? (o.skills && o.skills[1] && o.skills[1].text) ?? "",
      o.skill2_demerit ?? (o.skills && o.skills[1] && o.skills[1].demerit) ?? "",
      o.skill3 ?? (o.skills && o.skills[2] && o.skills[2].text) ?? "",
      o.skill3_demerit ?? (o.skills && o.skills[2] && o.skills[2].demerit) ?? "",
      o.item_id ?? o.id ?? "",
      o.note ?? "",
      !!o.fav,
      !!(o.sell ?? o.sell_flag),
      parseReview(o.review) ? o.review : "", // 審査状態（無ければ未審査）
    ]);
  }
  throw new Error("認識できないデータ形式です");
}

// 内部のコンパクト行配列を、友人と共有しやすいオブジェクト形式に変換してエクスポートする
function toExportFormat(raw) {
  const relics = raw.map(([name, s1, d1, s2, d2, s3, d3, id, note, fav, sell, review]) => ({
    relic_name: name,
    skill1: s1 || "",
    skill1_demerit: d1 || "",
    skill2: s2 || "",
    skill2_demerit: d2 || "",
    skill3: s3 || "",
    skill3_demerit: d3 || "",
    item_id: id || "",
    note: note || "",
    fav: !!fav,
    sell: !!sell,
    review: parseReview(review) ? review : "", // notweak=弱くない / noalt=代替なし / unknown=分からない
  }));
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    count: relics.length,
    relics,
  };
}

function downloadJson(filename, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 書き出しファイル名用：日本時間（JST, UTC+9固定）で "YYYY-MM-DD_HHmm" を返す
function jstTimestamp() {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000); // UTCに+9時間してJST時刻として扱う
  const y = jst.getUTCFullYear();
  const mo = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(jst.getUTCDate()).padStart(2, "0");
  const h = String(jst.getUTCHours()).padStart(2, "0");
  const mi = String(jst.getUTCMinutes()).padStart(2, "0");
  return `${y}-${mo}-${d}_${h}${mi}`;
}

function RelicVaultInner() {
  const [slotFilter, setSlotFilter] = useState(new Set());
  const [colorFilter, setColorFilter] = useState(new Set());
  const [depthFilter, setDepthFilter] = useState(new Set());
  const [keyword, setKeyword] = useState("");
  const [favOnly, setFavOnly] = useState(false);
  const [sellOnly, setSellOnly] = useState(false);
  const [sellCandidateFilter, setSellCandidateFilter] = useState(""); // ""=指定なし, "complete", "charMismatch", "lowScore" ほか
  const [reviewFilter, setReviewFilter] = useState(new Set()); // 審査状態での絞り込み（弱くない／代替なし／分からない）
  const [autoReleaseMsg, setAutoReleaseMsg] = useState(""); // 「代替なし」を自動解除したときのお知らせ
  // 「重ね掛け不可（戦技/魔術/祈祷/キャラ固有）」の階層絞り込み
  const [tierCategory, setTierCategory] = useState(""); // "" | "戦技" | "魔術" | "祈祷" | "キャラ固有"
  const [tierTarget, setTierTarget] = useState(""); // 戦技/魔術/祈祷の技名
  const [tierChar, setTierChar] = useState(""); // キャラ固有：キャラ名
  const [tierCharSkill, setTierCharSkill] = useState(""); // キャラ固有：効果名

  // ビルド提案エンジン：ビルド要件の保存・編集・提案結果
  const [buildRequirements, setBuildRequirements] = useState([]); // [{id,name,musts,stackable,nice,exclude,tieLog}]
  const [editingReqId, setEditingReqId] = useState(null); // null=新規作成フォーム非表示
  const [reqDraft, setReqDraft] = useState(null); // 編集中のドラフト
  const [selectedRequirementId, setSelectedRequirementId] = useState(null); // 「盃からビルドを組む」で選択中のルール
  const [proposalResult, setProposalResult] = useState(null); // {reqId, result}
  const [tieChoiceIndex, setTieChoiceIndex] = useState(0);

  const setBuildRequirementsPersist = useCallback((next) => {
    setBuildRequirements(next);
    storage.set("relic-build-requirements", JSON.stringify(next), false).catch(() => {});
  }, []);
  const [scoreChar, setScoreChar] = useState(""); // ""=全員（10キャラの最高点で判定） / キャラ名
  const [scoreMin, setScoreMin] = useState(""); // N点以上（""=指定なし）
  const [scoreMax, setScoreMax] = useState(""); // N点以下（""=指定なし）
  const [matchMode, setMatchMode] = useState("and"); // 検索条件の組み合わせ："and"=すべて満たす / "or"=どれか1つ
  const [searchScope, setSearchScope] = useState("all"); // 検索の範囲："all"=すべて / "effect"=効果名 / "memo"=メモ
  const [scoreSort, setScoreSort] = useState(""); // ""=標準の並び / "high"=点数が高い順 / "low"=点数が低い順
  const [lowScoreMax, setLowScoreMax] = useState("0"); // 売却候補「点数が低い」のN点以下（0点から順に売っていく運用）
  const [selectedEffects, setSelectedEffects] = useState([]); // [{key,value,tier,label}] tier=null→全体、数字→そのレベルだけ
  const [reviewRelicId, setReviewRelicId] = useState(null); // 審査中の候補遺物（ステップ3）
  const [reviewSkillIndex, setReviewSkillIndex] = useState(0); // 審査中、今見ているスキルの番号
  const [importanceOverrides, setImportanceOverrides] = useState({}); // { [skillFullText]: number(1-10) } ユーザー調整分のみ
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loaded, setLoaded] = useState(false);

  /* 遺物データ本体（インポートで差し替え可能） */
  const [rawData, setRawData] = useState(DEFAULT_RAW);
  // 審査状態は遺物データの行に持つ。ここでは id → 状態 の対応表を作って使う（未審査はキー無し）
  const reviewStatus = useMemo(() => {
    const m = {};
    rawData.forEach((row) => { const c = parseReview(row[11]); if (c) m[row[7]] = c; });
    return m;
  }, [rawData]);
  const [importMsg, setImportMsg] = useState("");
  const [importErr, setImportErr] = useState("");
  const [showDataPanel, setShowDataPanel] = useState(false);
  const fileInputRef = React.useRef(null);
  const settingsFileInputRef = React.useRef(null);

  /* 盃セレクター */
  const [chaliceChar, setChaliceChar] = useState("");
  const [chaliceName, setChaliceName] = useState("");
  const [activeBuildId, setActiveBuildId] = useState(null);

  /* ビルド枠（盃に実際に遺物を置く）：キャラ×盃ごとに、名前付きビルドを最大5個保持する */
  const [builds, setBuilds] = useState({}); // { [charName]: { [chaliceName]: [ {id,name,colors:[6],depths:[6],slots:[id|null×6]}, ... 最大5 ] } }
  const buildList = (chaliceChar && chaliceName && builds[chaliceChar] && builds[chaliceChar][chaliceName]) || [];
  // 「build」の実体定義は、proposalBuildObject等の定義後（このファイル下方）にあります

  /* 数値効果フィルタ */
  const [statCategory, setStatCategory] = useState("none"); // none | attack | stat | other | demerit
  const [statBase, setStatBase] = useState("all");
  const [statMin, setStatMin] = useState(0);
  const [statUsePercent, setStatUsePercent] = useState(false); // ％基準で絞り込み/並び替え

  // 絞り込み条件を全部まとめて解除する
  const resetAllFilters = useCallback(() => {
    setSlotFilter(new Set());
    setColorFilter(new Set());
    setDepthFilter(new Set());
    setKeyword("");
    setFavOnly(false);
    setSellOnly(false);
    setSellCandidateFilter("");
    setReviewFilter(new Set());
    setScoreChar("");
    setScoreMin("");
    setScoreMax("");
    setSearchScope("all");
    setMatchMode("and");
    setScoreSort("");
    setSelectedEffects([]);
    setStatCategory("none");
    setStatBase("all");
    setStatMin(0);
    setStatUsePercent(false);
  }, []);

  /* 永続化：ビルド枠・重要度調整・遺物データ本体 */
  useEffect(() => {
    (async () => {
      let legacyMeta = null;
      let legacyReview = null;
      // 旧形式の審査状態を遺物の行へ移す（保留→分からない、必要→弱くない）。何も移せなければnull
      const migrateReview = (rows) => {
        if (!legacyReview) return null;
        let changed = false;
        const next = rows.map((row) => {
          const old = legacyReview[row[7]];
          if (!old || row[11]) return row;
          const r = padRow(row);
          r[11] = old === "pending" ? "unknown" : "notweak";
          changed = true;
          return r;
        });
        return changed ? next : null;
      };
      try {
        const res = await storage.get("relic-meta", false);
        if (res && res.value) legacyMeta = JSON.parse(res.value); // 旧形式（お気に入りが個人設定側にあった名残）
      } catch (e) {
        // 未保存キー。初期状態のまま
      }
      try {
        const res2 = await storage.get("relic-builds", false);
        if (res2 && res2.value) setBuilds(migrateBuildsShape(JSON.parse(res2.value)));
      } catch (e) {
        // 未保存キー
      }
      try {
        const res2b = await storage.get("relic-importance-overrides", false);
        if (res2b && res2b.value) setImportanceOverrides(JSON.parse(res2b.value));
      } catch (e) {
        // 未保存キー
      }
      try {
        const res2c = await storage.get("relic-review-status", false);
        if (res2c && res2c.value) legacyReview = JSON.parse(res2c.value); // 旧形式（保留・必要を別の場所に保存していた）
      } catch (e) {
        // 未保存キー
      }
      try {
        const res2d = await storage.get("relic-build-requirements", false);
        if (res2d && res2d.value) setBuildRequirements(JSON.parse(res2d.value));
      } catch (e) {
        // 未保存キー
      }
      try {
        const res3 = await storage.get("relic-rawdata", false);
        if (res3 && res3.value) {
          const parsed = JSON.parse(res3.value);
          let rows = normalizeImportedData(parsed);
          // 旧形式のお気に入り（relic-meta）が残っていれば、遺物データ側に一度だけ取り込む
          if (legacyMeta) {
            rows = rows.map((row) => {
              const m = legacyMeta[row[7]];
              if (m && m.fav) {
                const r = padRow(row);
                r[9] = true;
                return r;
              }
              return row;
            });
            storage.set("relic-rawdata", JSON.stringify(rows), false).catch(() => {});
            storage.delete("relic-meta", false).catch(() => {});
          }
          const migrated = migrateReview(rows);
          if (migrated) {
            rows = migrated;
            storage.set("relic-rawdata", JSON.stringify(rows), false).catch(() => {});
            storage.set("relic-review-status", "{}", false).catch(() => {}); // 移行済み
          }
          setRawData(rows); // 空配列（箱だけの状態）も含めてそのまま反映する
        } else {
          const migrated = migrateReview(DEFAULT_RAW);
          if (migrated) {
            setRawData(migrated);
            storage.set("relic-rawdata", JSON.stringify(migrated), false).catch(() => {});
            storage.set("relic-review-status", "{}", false).catch(() => {});
          }
        }
      } catch (e) {
        // 未保存キー。デフォルトデータのまま
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  /* 遺物データのインポート/エクスポート */
  const handleImportFile = useCallback((file) => {
    setImportErr("");
    setImportMsg("");
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(reader.result);
        const rows = normalizeImportedData(json);
        if (!rows.length) throw new Error("遺物データが空です");
        setRawData(rows);
        storage.set("relic-rawdata", JSON.stringify(rows), false).catch(() => {});
        setImportMsg(`${rows.length.toLocaleString()} 件の遺物データを読み込みました`);
      } catch (e) {
        setImportErr(`読み込み失敗：${e.message || "ファイル形式を確認してください"}`);
      }
    };
    reader.onerror = () => setImportErr("ファイルの読み込みに失敗しました");
    reader.readAsText(file, "utf-8");
  }, []);

  // OCR同期インポート：signatureで照合し、note/fav/sellを引き継ぐ形の同期
  const [showOcrSync, setShowOcrSync] = useState(false);
  const [ocrSyncResult, setOcrSyncResult] = useState(null); // syncOcrImportの結果（確認画面用）
  const ocrSyncPanelRef = React.useRef(null); // 「新しいデータで更新する」パネルの位置（開いたときにここまでスクロールする）
  useEffect(() => {
    if (!showOcrSync && !ocrSyncResult) return;
    const t = setTimeout(() => {
      try { if (ocrSyncPanelRef.current) ocrSyncPanelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
    }, 50);
    return () => clearTimeout(t);
  }, [showOcrSync, ocrSyncResult]);
  const [ocrSyncAssignments, setOcrSyncAssignments] = useState({}); // {groupSig: {oldIndex: finalRowsIndex}}
  const [ocrSyncKeepVanished, setOcrSyncKeepVanished] = useState({}); // {vanishIndex: true} 消失予定だが残すと選んだもの
  const [ocrNoteConflictChoices, setOcrNoteConflictChoices] = useState({}); // {finalRowIndex: "old"|"new"} メモ食い違いの選択
  const ocrSyncFileInputRef = React.useRef(null);

  const runOcrSyncAnalyze = useCallback((jsonText) => {
    setImportErr("");
    setImportMsg("");
    try {
      const json = JSON.parse(jsonText);
      const rows = normalizeImportedData(json);
      if (!rows.length) throw new Error("OCRデータが空です");
      const result = syncOcrImport(rows, rawData, reviewStatus);
      setOcrSyncResult(result);
      setOcrSyncAssignments({});
      setOcrSyncKeepVanished({});
    } catch (e) {
      setImportErr(`解析失敗：${e.message || "JSON形式を確認してください"}`);
    }
  }, [rawData, reviewStatus]);

  const handleOcrSyncFile = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = () => runOcrSyncAnalyze(reader.result);
    reader.onerror = () => setImportErr("ファイルの読み込みに失敗しました");
    reader.readAsText(file, "utf-8");
  }, [runOcrSyncAnalyze]);

  const handleOcrSyncConfirm = useCallback(() => {
    if (!ocrSyncResult) return;
    let rows = [...ocrSyncResult.finalRows];
    // 要確認グループの割り当てを反映
    Object.entries(ocrSyncAssignments).forEach(([sig, byOldIndex]) => {
      const group = ocrSyncResult.ambiguousGroups.find((g) => g.sig === sig);
      if (!group) return;
      Object.entries(byOldIndex).forEach(([oldIdxStr, finalIdx]) => {
        const oldIdx = Number(oldIdxStr);
        if (finalIdx === "" || finalIdx === null || finalIdx === undefined) return;
        const oldRow = group.oldCandidatesWithInfo[oldIdx];
        const target = rows[finalIdx];
        if (oldRow && target) {
          rows[finalIdx] = [...target];
          rows[finalIdx][7] = oldRow[7];
          rows[finalIdx][8] = oldRow[8];
          rows[finalIdx][9] = oldRow[9];
          rows[finalIdx][10] = oldRow[10];
          rows[finalIdx][11] = oldRow[11] || "";
        }
      });
    });
    // メモが食い違っていたものについて、「新メモを使う」を選んだ分だけ上書きする（既定は旧メモのまま）
    ocrSyncResult.noteConflicts.forEach((c) => {
      if (ocrNoteConflictChoices[c.finalRowIndex] === "new") {
        const target = rows[c.finalRowIndex];
        if (target) { rows[c.finalRowIndex] = [...target]; rows[c.finalRowIndex][8] = c.newNote; }
      }
    });
    // 「残す」を選んだ消失予定行を追加で戻す
    ocrSyncResult.vanishingWithInfo.forEach((row, i) => {
      if (ocrSyncKeepVanished[i]) rows.push(row);
    });
    setRawData(rows);
    storage.set("relic-rawdata", JSON.stringify(rows), false).catch(() => {});
    setImportMsg(`OCR同期を反映しました（${rows.length.toLocaleString()}件）`);
    setOcrSyncResult(null);
    setOcrSyncText("");
    setOcrNoteConflictChoices({});
    setShowOcrSync(false);
  }, [ocrSyncResult, ocrSyncAssignments, ocrSyncKeepVanished, ocrNoteConflictChoices]);

  const handleExportData = useCallback(() => {
    downloadJson(`relics_export_${jstTimestamp()}.json`, toExportFormat(rawData));
  }, [rawData]);

  /* window.confirmはアーティファクトのサンドボックスでブロックされることがあるため、
     画面内の確認ダイアログを自前で用意する */
  const [confirmDialog, setConfirmDialog] = useState(null); // { message, onConfirm }
  const askConfirm = (message, onConfirm) => setConfirmDialog({ message, onConfirm });
  const closeConfirm = () => setConfirmDialog(null);
  const runConfirm = () => {
    if (confirmDialog && confirmDialog.onConfirm) confirmDialog.onConfirm();
    setConfirmDialog(null);
  };

  const handleClearData = useCallback(() => {
    askConfirm(
      "遺物データを全て削除して空の状態にします。よろしいですか？（お気に入り・タグ・ビルドは別データなので消えません）",
      () => {
        setRawData([]);
        storage.set("relic-rawdata", JSON.stringify([]), false).catch(() => {});
        setImportMsg("遺物データを空にしました（箱だけの状態）。JSONを読み込むと使えるようになります");
        setImportErr("");
      }
    );
  }, []);

  /* 個人設定（ビルド・重要度調整）のインポート/エクスポート
     ※お気に入り・売却フラグ・メモは遺物データ本体（JSON）側で管理するため、ここには含めない */
  const handleExportSettings = useCallback(() => {
    downloadJson(`relicvault_settings_${jstTimestamp()}.json`, {
      version: 4,
      exportedAt: new Date().toISOString(),
      builds,
      importanceOverrides,
      buildRequirements,
    });
  }, [builds, importanceOverrides, buildRequirements]);

  // 旧形式（キャラ→単一ビルド、3スロットのみ）を新形式（キャラ→盃→名前付きビルド配列、6スロット）に変換する
  const migrateBuildsShape = (raw) => {
    const out = {};
    Object.entries(raw || {}).forEach(([charName, val]) => {
      if (val && typeof val === "object" && !Array.isArray(val) && val.slots && !Object.values(val).some((v) => Array.isArray(v))) {
        // 旧形式：{char, name, mode, colors:[3], slots:[3]}
        const chaliceLabel = val.name;
        const entry = getChaliceEntry(charName, chaliceLabel);
        const colors = entry ? [...entry[1], ...entry[2]] : (val.mode === "deep" ? ["無","無","無",...val.colors] : [...val.colors,"無","無","無"]);
        const depths = ["景色","景色","景色","昏景","昏景","昏景"];
        const slots = val.mode === "deep" ? [null, null, null, ...val.slots] : [...val.slots, null, null, null];
        out[charName] = { [chaliceLabel]: [{ id: genId(), name: chaliceLabel, colors, depths, slots }] };
      } else if (val && typeof val === "object") {
        // 新形式（盃→配列）のはず。ただし過去のバージョンや手動編集で、
        // 各盃の値が実際には配列でない/中身が壊れているデータが混ざっている場合があるため、
        // ここで検証し、不正なものは保存せずに取り除く（後段でのクラッシュを防ぐ）
        const validated = {};
        Object.entries(val).forEach(([chaliceLabel, list]) => {
          if (!Array.isArray(list)) return; // 配列でない盃データは破棄
          const validList = list.filter(
            (b) => b && typeof b === "object" && Array.isArray(b.slots)
          );
          if (validList.length) validated[chaliceLabel] = validList;
        });
        if (Object.keys(validated).length) out[charName] = validated;
      }
    });
    return out;
  };

  const applySettingsJson = (json) => {
    if (json.builds && typeof json.builds === "object") {
      setBuilds(migrateBuildsShape(json.builds));
      storage.set("relic-builds", JSON.stringify(migrateBuildsShape(json.builds)), false).catch(() => {});
    } else if (json.build && json.build.char) {
      // 旧形式（キャラクター共通の単一ビルド）との互換用：該当キャラのビルドとして取り込む
      const next = migrateBuildsShape({ [json.build.char]: json.build });
      setBuilds(next);
      storage.set("relic-builds", JSON.stringify(next), false).catch(() => {});
    }
    if (json.importanceOverrides && typeof json.importanceOverrides === "object") {
      setImportanceOverrides(json.importanceOverrides);
      storage.set("relic-importance-overrides", JSON.stringify(json.importanceOverrides), false).catch(() => {});
    }
    if (Array.isArray(json.buildRequirements)) {
      setBuildRequirements(json.buildRequirements);
      storage.set("relic-build-requirements", JSON.stringify(json.buildRequirements), false).catch(() => {});
    }
    // 旧形式（version 3以前）のお気に入りは、遺物データ側にその場で取り込む
    if (json.meta && typeof json.meta === "object") {
      setRawData((prev) => {
        const next = prev.map((row) => {
          const m = json.meta[row[7]];
          if (m && m.fav) {
            const r = padRow(row);
            r[9] = true;
            return r;
          }
          return row;
        });
        storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
        return next;
      });
    }
  };

  const handleImportSettingsFile = useCallback((file) => {
    setImportErr("");
    setImportMsg("");
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const json = JSON.parse(reader.result);
        applySettingsJson(json);
        setImportMsg("個人設定を読み込みました");
      } catch (e) {
        setImportErr(`読み込み失敗：${e.message || "ファイル形式を確認してください"}`);
      }
    };
    reader.onerror = () => setImportErr("ファイルの読み込みに失敗しました");
    reader.readAsText(file, "utf-8");
  }, []);

  // 新しい配列全体を丸ごと保存する（キャラ×盃単位で最大5個の名前付きビルドを管理）
  const persistBuildList = useCallback((charName, chaliceLabel, nextList) => {
    setBuilds((prev) => {
      const updated = { ...prev };
      const forChar = { ...(updated[charName] || {}) };
      if (nextList && nextList.length) forChar[chaliceLabel] = nextList;
      else delete forChar[chaliceLabel];
      if (Object.keys(forChar).length) updated[charName] = forChar;
      else delete updated[charName];
      storage.set("relic-builds", JSON.stringify(updated), false).catch(() => {});
      return updated;
    });
  }, []);

  // 現在アクティブな1件のビルドだけを更新する
  const persistBuild = useCallback((charName, chaliceLabel, buildId, updater) => {
    setBuilds((prev) => {
      const updated = { ...prev };
      const forChar = { ...(updated[charName] || {}) };
      const list = [...(forChar[chaliceLabel] || [])];
      const idx = list.findIndex((b) => b.id === buildId);
      if (idx === -1) return prev;
      const nextBuild = updater(list[idx]);
      if (nextBuild === null) list.splice(idx, 1);
      else list[idx] = nextBuild;
      if (list.length) forChar[chaliceLabel] = list;
      else delete forChar[chaliceLabel];
      if (Object.keys(forChar).length) updated[charName] = forChar;
      else delete updated[charName];
      storage.set("relic-builds", JSON.stringify(updated), false).catch(() => {});
      return updated;
    });
  }, []);

  // 審査状態：未審査（空）／弱くない（notweak）／代替なし（noalt）／分からない（unknown）。遺物の行の12番目に保存する
  const setRelicReviewStatus = useCallback((relicId, status) => {
    setRawData((prev) => {
      const next = prev.map((row) => {
        if (row[7] !== relicId) return row;
        const r = padRow(row);
        r[11] = status || "";
        return r;
      });
      storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
      return next;
    });
  }, []);

  // お気に入り・売却フラグ・メモは、個人設定ではなく遺物データ本体（JSON）に保存する
  const toggleFav = (id) => {
    const next = rawData.map((row) => {
      if (row[7] !== id) return row;
      const r = padRow(row);
      r[9] = !r[9];
      return r;
    });
    setRawData(next);
    storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
  };

  const toggleSell = (id) => {
    const next = rawData.map((row) => {
      if (row[7] !== id) return row;
      const r = padRow(row);
      r[10] = !r[10];
      return r;
    });
    setRawData(next);
    storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
  };

  /* 遺物データの個別編集・削除 */
  const rawRowById = useMemo(() => {
    const map = new Map();
    rawData.forEach((row) => map.set(row[7], row));
    return map;
  }, [rawData]);

  const updateNote = (id, note) => {
    const next = rawData.map((row) => {
      if (row[7] !== id) return row;
      const r = padRow(row);
      r[8] = note;
      return r;
    });
    setRawData(next);
    storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
  };

  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  const startEdit = (id) => {
    const row = rawRowById.get(id);
    if (!row) return;
    const [name, s1, d1, s2, d2, s3, d3, , note] = row;
    setEditDraft({
      name, skill1: s1 || "", demerit1: d1 || "",
      skill2: s2 || "", demerit2: d2 || "",
      skill3: s3 || "", demerit3: d3 || "",
      note: note || "",
    });
    setEditingId(id);
  };

  const cancelEdit = () => { setEditingId(null); setEditDraft(null); };

  const updateEditDraft = (field, value) => {
    setEditDraft((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const saveEdit = () => {
    if (!editingId || !editDraft) return;
    const next = rawData.map((row) => {
      if (row[7] !== editingId) return row;
      const old = padRow(row);
      return [
        editDraft.name, editDraft.skill1, editDraft.demerit1,
        editDraft.skill2, editDraft.demerit2,
        editDraft.skill3, editDraft.demerit3,
        row[7],
        editDraft.note,
        old[9], old[10], old[11], // お気に入り・売却フラグ・審査状態は編集フォームの対象外なのでそのまま保持
      ];
    });
    setRawData(next);
    storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
    setEditingId(null);
    setEditDraft(null);
  };

  const deleteRelic = (id) => {
    const row = rawRowById.get(id);
    const name = row ? row[0] : "この遺物";
    askConfirm(`「${name}」を削除します。よろしいですか？（元に戻せません）`, () => {
      const next = rawData.filter((row) => row[7] !== id);
      setRawData(next);
      storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
      setBuilds((prev) => {
        let changed = false;
        const updated = {};
        Object.entries(prev).forEach(([charName, byChalice]) => {
          const nextByChalice = {};
          Object.entries(byChalice).forEach(([chaliceLabel, list]) => {
            // TEMP FIX (2026-08-28): 壊れた/旧形式のビルドデータが混在していても、
            // 遺物削除時の list.map() で画面全体がクラッシュしないようにする。
            // 配列でないデータは変更せず、そのまま保持する。
            if (!Array.isArray(list)) {
              nextByChalice[chaliceLabel] = list;
              return;
            }
            nextByChalice[chaliceLabel] = list.map((b) => {
              if (!Array.isArray(b?.slots) || !b.slots.includes(id)) return b;
              changed = true;
              return { ...b, slots: b.slots.map((s) => (s === id ? null : s)) };
            });
          });
          updated[charName] = nextByChalice;
        });
        if (changed) storage.set("relic-builds", JSON.stringify(updated), false).catch(() => {});
        return changed ? updated : prev;
      });
      if (editingId === id) { setEditingId(null); setEditDraft(null); }
      if (reviewRelicId === id) { setReviewRelicId(null); setReviewSkillIndex(0); }
    });
  };

  const toggleSetVal = (setState, val) => {
    setState((prev) => {
      const next = new Set(prev);
      next.has(val) ? next.delete(val) : next.add(val);
      return next;
    });
    setVisibleCount(PAGE_SIZE);
  };

  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [keyword, favOnly, sellOnly, statCategory, statBase, statMin, statUsePercent, sellCandidateFilter, reviewFilter, selectedEffects]);
  useEffect(() => { setStatBase("all"); setStatUsePercent(false); }, [statCategory]);

  // AND検索: 全角/半角スペース区切りのトークンを全て満たす
  const kwTokens = useMemo(
    () => keyword.trim().toLowerCase().replace(/＋/g, "+").split(/[\s\u3000]+/).filter(Boolean),
    [keyword]
  );

  const getChaliceEntry = (charName, chaliceLabel) =>
    (CHALICES2[charName] || []).find(([n]) => n === chaliceLabel) ||
    (CHALICES2["共通"] || []).find(([n]) => n === chaliceLabel);

  const genId = () => (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);

  const applyChaliceFilter = (charName, chaliceLabel) => {
    if (!charName || !chaliceLabel) return;
    const entry = getChaliceEntry(charName, chaliceLabel);
    if (!entry) return;
    // 通常・深層どちらの色も、このビルド(6枠)で使う可能性があるので合わせて絞り込む
    const slots = [...entry[1], ...entry[2]].filter((c) => c !== "無");
    const nextColor = slots.length > 0 ? new Set(slots) : new Set();
    setColorFilter(nextColor);
    setVisibleCount(PAGE_SIZE);
  };

  const selectChalice = (charName, chaliceLabel) => {
    setChaliceChar(charName);
    setChaliceName(chaliceLabel);
    setActiveBuildId(null);
    applyChaliceFilter(charName, chaliceLabel);
  };

  /* ビルド枠：キャラ×盃ごとに名前付きビルドを最大5個まで */
  const MAX_BUILDS_PER_CHALICE = 5;

  const createBuild = (name) => {
    if (!chaliceChar || !chaliceName) return;
    if (buildList.length >= MAX_BUILDS_PER_CHALICE) {
      setBuildWarning(`1つの盃につきビルドは最大${MAX_BUILDS_PER_CHALICE}個までです。`);
      return;
    }
    const entry = getChaliceEntry(chaliceChar, chaliceName);
    if (!entry) return;
    const [, normalSlots, deepSlots] = entry;
    const newBuild = {
      id: genId(),
      name: name && name.trim() ? name.trim() : `ビルド${buildList.length + 1}`,
      colors: [...normalSlots, ...deepSlots],
      depths: ["景色", "景色", "景色", "昏景", "昏景", "昏景"],
      slots: [null, null, null, null, null, null],
    };
    persistBuildList(chaliceChar, chaliceName, [...buildList, newBuild]);
    setActiveBuildId(newBuild.id);
    setBuildWarning("");
  };

  const selectBuild = (buildId) => { setActiveBuildId(buildId); setBuildWarning(""); };

  const renameBuild = (buildId, newName) => {
    if (!newName || !newName.trim()) return;
    persistBuild(chaliceChar, chaliceName, buildId, (b) => ({ ...b, name: newName.trim() }));
  };

  const duplicateBuild = (buildId) => {
    const src = buildList.find((b) => b.id === buildId);
    if (!src) return;
    if (buildList.length >= MAX_BUILDS_PER_CHALICE) {
      setBuildWarning(`1つの盃につきビルドは最大${MAX_BUILDS_PER_CHALICE}個までです。`);
      return;
    }
    const copy = { ...src, id: genId(), name: `${src.name}のコピー`, slots: [...src.slots] };
    persistBuildList(chaliceChar, chaliceName, [...buildList, copy]);
    setActiveBuildId(copy.id);
  };

  const deleteBuild = (buildId) => {
    persistBuildList(chaliceChar, chaliceName, buildList.filter((b) => b.id !== buildId));
    if (activeBuildId === buildId) setActiveBuildId(null);
    setBuildWarning("");
  };

  const clearBuildSlots = () => {
    if (!build) return;
    persistBuild(chaliceChar, chaliceName, build.id, (b) => ({ ...b, slots: [null, null, null, null, null, null] }));
    setBuildWarning("");
  };

  const colorMatchesSlot = (slotColor, relicColor) =>
    slotColor === "無" || slotColor === relicColor;

  // 色に加えて深度（通常/深層）も一致するか。固有遺物は「景色」（通常）扱いなので通常の判定式のままでよい
  const slotAcceptsRelic = (b, slotIndex, relic) =>
    colorMatchesSlot(b.colors[slotIndex], relic.effectiveColor) && relic.depth === b.depths[slotIndex];

  /* rawData（デフォルト or インポート済み）から派生データを再構築 */
  const RELICS = useMemo(() => buildRelics(rawData), [rawData]);
  const NUMERIC_STATS = useMemo(() => buildNumericStats(RELICS), [RELICS]);
  const NUMERIC_BASES = useMemo(() => buildNumericBases(NUMERIC_STATS), [NUMERIC_STATS]);
  const DEMERIT_BASES = useMemo(() => buildDemeritBases(RELICS), [RELICS]);
  const EFFECT_OPTIONS = useMemo(() => buildEffectOptions(RELICS), [RELICS]);
  const MASTER_EFFECT_OPTIONS = useMemo(() => buildMasterEffectOptions(RELICS), [RELICS]);

  // 効果ごとの「データにあるレベル」（+1,+2…）。候補を「全体」「+1」…と別々に出すために使う
  const EFFECT_TIERS = useMemo(() => {
    const m = new Map();
    RELICS.forEach((r) => r.skills.forEach((s) => {
      if (s.numeric) { // 無印（+0）も段階として数える
        const k = skillIdentity(s);
        if (!m.has(k)) m.set(k, new Set());
        m.get(k).add(s.numeric.value);
      }
    }));
    return m;
  }, [RELICS]);
  // メモに出てくる語（区切り文字で分けて、よく出る順）
  const MEMO_WORDS = useMemo(() => {
    const cnt = new Map();
    RELICS.forEach((r) => {
      String(r.note || "").split(/[\s\u3000、,，・／/。！!？?（）()]+/).filter((x) => x.length >= 2).forEach((w) => cnt.set(w, (cnt.get(w) || 0) + 1));
    });
    return [...cnt.entries()].sort((a, b) => b[1] - a[1]).map(([w, c]) => ({ w, c }));
  }, [RELICS]);
  // 検索の候補：入力中の最後の語に合う効果（全体／+1／+2…）とメモの語。範囲の切り替えで中身が変わる
  const SUGGEST_MAX = 50;
  const searchSuggest = useMemo(() => {
    const parts = keyword.split(/[\s\u3000]+/);
    const token = /[\s\u3000]$/.test(keyword) ? "" : (parts[parts.length - 1] || "").trim();
    const t = token.toLowerCase().replace(/＋/g, "+");
    const taken = new Set(selectedEffects.map((e) => e.key));
    let effects = [];
    if (searchScope !== "memo") {
      EFFECT_OPTIONS.forEach((o) => {
        const tiers = [...(EFFECT_TIERS.get(o.value) || [])].sort((a, b) => a - b);
        // +1以上の段階がある効果だけ、段階ごとの候補を出す（無印は「（無印）」として並べる）
        const variants = tiers.some((n) => n > 0)
          ? [{ tier: null, label: `${o.label}（全体）` }, ...tiers.map((n) => ({ tier: n, label: n === 0 ? `${o.label}（無印）` : `${o.label}+${n}` }))]
          : [{ tier: null, label: o.label }];
        variants.forEach((v) => {
          const key = `${o.value}|${v.tier == null ? "all" : v.tier}`;
          if (taken.has(key)) return;
          if (!t || v.label.toLowerCase().replace(/＋/g, "+").includes(t)) effects.push({ key, value: o.value, tier: v.tier, label: v.label });
        });
      });
    }
    let memos = [];
    if (searchScope !== "effect") {
      memos = MEMO_WORDS.filter((m) => (!t || m.w.toLowerCase().includes(t)) && m.w.toLowerCase() !== t);
    }
    const memoMax = searchScope === "memo" ? SUGGEST_MAX : 10;
    return {
      token,
      effects: effects.slice(0, SUGGEST_MAX), effectRest: Math.max(0, effects.length - SUGGEST_MAX),
      memos: memos.slice(0, memoMax), memoRest: Math.max(0, memos.length - memoMax),
    };
  }, [keyword, searchScope, selectedEffects, EFFECT_OPTIONS, EFFECT_TIERS, MEMO_WORDS]);
  // 入力中の最後の語を取り除く／別の語に置き換える
  const replaceLastToken = (word) => {
    const parts = keyword.split(/([\s\u3000]+)/);
    parts[parts.length - 1] = word;
    setKeyword(parts.join(""));
  };
  // 候補ボタンの処理は、入力が変わる時だけ作り直す（候補欄の再描画を最小にするため）
  const pickEffectCandidate = useCallback((c) => {
    setSelectedEffects((prev) => (prev.some((e) => e.key === c.key) ? prev : [...prev, { key: c.key, value: c.value, tier: c.tier, label: c.label }]));
    replaceLastToken("");
    setVisibleCount(PAGE_SIZE);
  }, [keyword]);
  const pickMemoWord = useCallback((w) => replaceLastToken(w + " "), [keyword]);

  const MASTER_EFFECT_OPTIONS_BUILD = useMemo(() => buildMasterEffectOptions(RELICS, true), [RELICS]);
  const DEMERIT_OPTIONS_BUILD = useMemo(() => buildDemeritOptions(RELICS), [RELICS]);

  const { map: dominanceMap, protectionReasons } = useMemo(() => buildDominanceMap(RELICS), [RELICS]);
  // 完全上位互換かどうか（supersededByの中にtype==="full"が1つでもあるか）
  const isCompleteDominated = useCallback((r) => {
    const s = dominanceMap.get(r.id);
    return !!s && s.some((x) => x.type === "full");
  }, [dominanceMap]);
  // 「代替なし」の自動解除：付けた時点で唯一の供給源だった効果のうち、1つでも唯一でなくなったら外して売却候補に戻す
  // ・付けた時の唯一効果は、審査状態の文字列に「noalt:効果A|効果B」の形で記録する
  // ・記録がない旧データは、今の唯一効果を記録として書き込む（唯一効果が1つもなければ、その場で解除）
  // （唯一の供給源の判定は売却フラグ付きの遺物を除いて行われるので、近々なくなる遺物は代替に数えない）
  useEffect(() => {
    if (!loaded) return;
    const updates = new Map(); // 遺物ID → 新しい審査状態
    const released = [];
    RELICS.forEach((r) => {
      if (r.review !== "noalt") return;
      const now = (protectionReasons.get(r.id) || []).map((x) => x.base);
      const snap = r.noaltBases;
      if (snap === null) {
        if (now.length) updates.set(r.id, "noalt:" + now.join("|"));
        else { updates.set(r.id, ""); released.push(r); }
      } else if (!snap.length || snap.some((b) => !now.includes(b))) {
        updates.set(r.id, "");
        released.push(r);
      }
    });
    if (!updates.size) return;
    setRawData((prev) => {
      const next = prev.map((row) => {
        if (!updates.has(row[7])) return row;
        const r = padRow(row);
        r[11] = updates.get(row[7]);
        return r;
      });
      storage.set("relic-rawdata", JSON.stringify(next), false).catch(() => {});
      return next;
    });
    if (released.length) {
      const names = released.slice(0, 3).map((r) => r.name).join("、");
      setAutoReleaseMsg(`唯一の供給源でなくなった（代替が現れた）ため、「代替なし」を${released.length}件解除しました（${names}${released.length > 3 ? " ほか" : ""}）。売却候補に戻ります。`);
    }
  }, [RELICS, protectionReasons, loaded]);

  // 点数の判定に使う値：キャラを選んでいればそのキャラの点数、選んでいなければ10キャラの最高点
  const scoreCharIndex = scoreChar ? RATING_CHARS.indexOf(scoreChar) : -1;
  const scoreOf = useCallback((r) => (scoreCharIndex >= 0 ? r.scores[scoreCharIndex] : r.maxScore), [scoreCharIndex]);
  // 各売却候補フィルタの「未処理」件数：ドロップダウンの進捗表示に使う
  // 未処理＝審査状態（弱くない・代替なし・分からない）も売却フラグも付いていないもの
  const isUnprocessedForCount = useCallback(
    (r) => !r.sell && !reviewStatus[r.id],
    [reviewStatus]
  );
  // 「重ね掛け不可」階層絞り込み専用：件数表示だけに使う（保留・必要・売却フラグ・お気に入り・noteのどれも無いもの）
  // 絞り込み結果（一覧表示）そのものには適用しない
  const isUnprocessedForCountWithNote = useCallback(
    (r) => isUnprocessedForCount(r) && !r.fav && !(r.note && r.note.trim()),
    [isUnprocessedForCount]
  );
  // 与えられたスキル本文を持つ遺物の件数（戦技/魔術/祈祷/キャラ固有は元々必ず重ね掛け不可なので、遺物全体の重ね掛け可否は見ない）
  const countNonStackableWithSkill = useCallback(
    (skillText) => RELICS.filter((r) =>
      r.skills.some((s) => skillFullText(s) === skillText) &&
      isUnprocessedForCountWithNote(r)
    ).length,
    [RELICS, isUnprocessedForCountWithNote]
  );
  // 入り口1：出撃時の戦技/魔術/祈祷変更（未処理）の合計件数
  const tierGekiTotalCount = useMemo(() => {
    const targets = new Set([
      ...TIER_BREAKDOWN_GEKI.map((n) => `出撃時の武器の戦技を「${n}」にする`),
      ...TIER_BREAKDOWN_MAJUTSU.map((n) => `出撃時の武器の魔術を「${n}」にする`),
      ...TIER_BREAKDOWN_KITOU.map((n) => `出撃時の武器の祈祷を「${n}」にする`),
    ]);
    return RELICS.filter((r) => r.skills.some((s) => targets.has(skillFullText(s))) && isUnprocessedForCountWithNote(r)).length;
  }, [RELICS, isUnprocessedForCountWithNote]);
  // 入り口2：キャラ固有効果（未処理）の合計件数
  const tierCharTotalCount = useMemo(() => {
    const targets = new Set(Object.values(TIER_BREAKDOWN_CHAR_SKILLS).flat());
    return RELICS.filter((r) => r.skills.some((s) => targets.has(skillFullText(s))) && isUnprocessedForCountWithNote(r)).length;
  }, [RELICS, isUnprocessedForCountWithNote]);
  // 中間階層：戦技/魔術/祈祷それぞれの合計未処理件数
  const countNonStackableWithCategory = useCallback(
    (category) => {
      const names = category === "戦技" ? TIER_BREAKDOWN_GEKI : category === "魔術" ? TIER_BREAKDOWN_MAJUTSU : TIER_BREAKDOWN_KITOU;
      const targets = new Set(names.map((n) => `出撃時の武器の${category}を「${n}」にする`));
      return RELICS.filter((r) => r.skills.some((s) => targets.has(skillFullText(s))) && isUnprocessedForCountWithNote(r)).length;
    },
    [RELICS, isUnprocessedForCountWithNote]
  );
  // 中間階層：キャラごとの合計未処理件数
  const countNonStackableWithChar = useCallback(
    (charName) => {
      const targets = new Set(TIER_BREAKDOWN_CHAR_SKILLS[charName] || []);
      return RELICS.filter((r) => r.skills.some((s) => targets.has(skillFullText(s))) && isUnprocessedForCountWithNote(r)).length;
    },
    [RELICS, isUnprocessedForCountWithNote]
  );
  const completeUnresolvedCount = useMemo(
    () => RELICS.filter((r) => isCompleteDominated(r) && isUnprocessedForCount(r)).length,
    [RELICS, isCompleteDominated, isUnprocessedForCount]
  );
  const charMismatchUnresolvedCount = useMemo(
    () => RELICS.filter((r) => hasCharMismatchCombo(r) && isUnprocessedForCount(r)).length,
    [RELICS, isUnprocessedForCount]
  );
  const magicNoAptitudeUnresolvedCount = useMemo(
    () => RELICS.filter((r) => hasMagicNoAptitudeCombo(r) && isUnprocessedForCount(r)).length,
    [RELICS, isUnprocessedForCount]
  );
  const prayerNoAptitudeUnresolvedCount = useMemo(
    () => RELICS.filter((r) => hasPrayerNoAptitudeCombo(r) && isUnprocessedForCount(r)).length,
    [RELICS, isUnprocessedForCount]
  );
  const lowScoreUnresolvedCount = useMemo(
    () => (lowScoreMax === "" ? 0 : RELICS.filter((r) => scoreOf(r) <= Number(lowScoreMax) && isUnprocessedForCount(r)).length),
    [RELICS, scoreOf, lowScoreMax, isUnprocessedForCount]
  );
  const reviewCounts = useMemo(() => {
    const c = { notweak: 0, noalt: 0, unknown: 0 };
    RELICS.forEach((r) => { if (r.review) c[r.review] += 1; });
    return c;
  }, [RELICS]);

  const relicById = useMemo(() => {
    const map = new Map();
    RELICS.forEach((r) => map.set(r.id, r));
    return map;
  }, [RELICS]);

  // 審査パネル（ステップ3）：候補遺物の「他のスキル」を1つずつ表示し、そのスキルごとの代替候補を出す
  const reviewData = useMemo(() => {
    if (!reviewRelicId) return null;
    const relic = relicById.get(reviewRelicId);
    if (!relic) return null;

    // 完全上位互換に該当する場合：スキル単位の確認は不要。上回っている遺物（内容が異なるものだけ）を一覧で見せる
    const supersededBy = dominanceMap.get(relic.id);
    const fullDominators = supersededBy ? supersededBy.filter((s) => s.type === "full") : [];
    if (fullDominators.length > 0) {
      const seen = new Set();
      const distinctDominators = [];
      fullDominators.forEach((d) => {
        const dr = relicById.get(d.id);
        if (!dr) return;
        const sig = formatRelicSkillsForReview(dr);
        if (seen.has(sig)) return;
        seen.add(sig);
        distinctDominators.push({ relic: dr, skillsText: sig });
      });
      return { relic, isComplete: true, distinctDominators, otherSkills: [] };
    }

    // カードから直接「審査」を始めるので、アンカー除外はせず全スキルを1つずつ確認する
    const otherSkills = relic.skills;
    if (otherSkills.length === 0) return { relic, isComplete: false, otherSkills: [], currentSkill: null, alternatives: [] };
    const idx = Math.min(reviewSkillIndex, otherSkills.length - 1);
    const currentSkill = otherSkills[idx];
    const currentBase = currentSkill.numeric ? currentSkill.numeric.base : currentSkill.text;
    const currentTier = currentSkill.numeric ? currentSkill.numeric.value : 0;
    // 同じ色・深度で、このスキルを候補以上のtierで持つ、他の遺物を探す
    const alternatives = RELICS.filter((r) => {
      if (r.id === relic.id || r.sell) return false;
      if (r.effectiveColor !== relic.effectiveColor || r.depth !== relic.depth) return false;
      return r.skills.some((s) => {
        const base = s.numeric ? s.numeric.base : s.text;
        const tier = s.numeric ? s.numeric.value : 0;
        return base === currentBase && tier >= currentTier;
      });
    }).sort((a, b) => {
      const ta = a.skills.find((s) => (s.numeric ? s.numeric.base : s.text) === currentBase);
      const tb = b.skills.find((s) => (s.numeric ? s.numeric.base : s.text) === currentBase);
      const va = ta && ta.numeric ? ta.numeric.value : 0;
      const vb = tb && tb.numeric ? tb.numeric.value : 0;
      return vb - va;
    }).slice(0, 5);
    return { relic, isComplete: false, otherSkills, idx, currentSkill, currentBase, alternatives };
  }, [reviewRelicId, reviewSkillIndex, relicById, RELICS, dominanceMap]);

  const [buildWarning, setBuildWarning] = useState("");

  const selectedRequirement = buildRequirements.find((r) => r.id === selectedRequirementId) || null;

  // ビルド提案：選択中のルール×今のキャラ・盃で提案を実行する
  const runSelectedProposal = useCallback(() => {
    if (!chaliceChar || !chaliceName || !selectedRequirement) return;
    const entry = getChaliceEntry(chaliceChar, chaliceName);
    if (!entry) return;
    const [, normalSlots, deepSlots] = entry;
    const result = buildProposal({ ...selectedRequirement, chaliceColors: normalSlots, chaliceDepths: deepSlots }, RELICS);
    setProposalResult({ reqId: selectedRequirement.id, result });
    setTieChoiceIndex(0);
    setActiveBuildId("__proposal__");
  }, [chaliceChar, chaliceName, selectedRequirement, RELICS]);

  // 提案結果（現在選んでいる候補）を、保存済みビルドと同じ形（colors/depths/slots）に変換する
  const proposalBuildObject = useMemo(() => {
    if (!proposalResult || !proposalResult.result.ok || !chaliceChar || !chaliceName) return null;
    const entry = getChaliceEntry(chaliceChar, chaliceName);
    if (!entry) return null;
    const [, normalSlots, deepSlots] = entry;
    const req = buildRequirements.find((r) => r.id === proposalResult.reqId);
    if (!req) return null;
    const { result } = proposalResult;
    const combos = result.best.combos;
    const chosen = combos[Math.min(tieChoiceIndex, combos.length - 1)];
    const { assign, combo } = chosen;
    const { filled } = fillRemainingSlots(assign, combo, result.musts, result.stackable, result.nice, result.usable, result.slots);
    const slotIds = new Array(6).fill(null);
    assign.forEach((si, i) => { slotIds[result.slots[si].slotIndex] = combo[i].id; });
    filled.forEach((f) => { slotIds[result.slots[f.slotIdx].slotIndex] = f.relic.id; });
    return {
      id: "__proposal__",
      name: req.name,
      colors: [...normalSlots, ...deepSlots],
      depths: ["景色", "景色", "景色", "昏景", "昏景", "昏景"],
      slots: slotIds,
    };
  }, [proposalResult, tieChoiceIndex, chaliceChar, chaliceName, buildRequirements]);

  // 提案を確定：保存済みビルドの1つとして追加し、提案表示は消す
  const confirmProposal = useCallback(() => {
    if (!proposalBuildObject) return;
    if (buildList.length >= MAX_BUILDS_PER_CHALICE) {
      setBuildWarning(`1つの盃につきビルドは最大${MAX_BUILDS_PER_CHALICE}個までです。`);
      return;
    }
    const newBuild = {
      id: genId(),
      name: proposalBuildObject.name,
      colors: proposalBuildObject.colors,
      depths: proposalBuildObject.depths,
      slots: proposalBuildObject.slots,
    };
    persistBuildList(chaliceChar, chaliceName, [...buildList, newBuild]);
    setProposalResult(null);
    setActiveBuildId(newBuild.id);
    setBuildWarning("");
  }, [proposalBuildObject, buildList, chaliceChar, chaliceName]);

  const build = activeBuildId === "__proposal__" ? proposalBuildObject : (buildList.find((b) => b.id === activeBuildId) || null);

  const removeSelectedEffect = (key) => {
    setSelectedEffects((prev) => prev.filter((e) => e.key !== key));
  };

  const assignToBuild = (relic) => {
    if (!build) return;
    if (build.slots.includes(relic.id)) {
      setBuildWarning(`「${relic.name}」は既にこのビルドの別スロットにセットされています。同じ遺物を複数スロットにセットすることはできません。`);
      return;
    }
    const idx = build.slots.findIndex((v, i) => v === null && slotAcceptsRelic(build, i, relic));
    if (idx === -1) return;
    setBuildWarning("");
    const nextSlots = [...build.slots];
    nextSlots[idx] = relic.id;
    persistBuild(chaliceChar, chaliceName, build.id, (b) => ({ ...b, slots: nextSlots }));
  };

  const removeFromBuild = (idx) => {
    if (!build) return;
    const nextSlots = [...build.slots];
    nextSlots[idx] = null;
    persistBuild(chaliceChar, chaliceName, build.id, (b) => ({ ...b, slots: nextSlots }));
    setBuildWarning("");
  };


  // ビルドにセット中の遺物から数値効果（％等）を集計する
  // ビルド内で各スロット・各スキルが実際に発動するか（左スロット優先・キャラ一致・重ね掛け可否を考慮）
  const buildActiveFlags = useMemo(() => {
    if (!build) return [];
    const orderedRelics = build.slots.map((id) => (id ? relicById.get(id) : null));
    // null（空き枠）はスキップしつつ、後で元のslotIndexへ戻せるようにインデックス対応を保持
    const nonNull = [];
    const indexMap = [];
    orderedRelics.forEach((r, i) => { if (r) { nonNull.push(r); indexMap.push(i); } });
    const flagsList = computeBuildActiveFlags(nonNull, chaliceChar);
    const bySlot = new Array(build.slots.length).fill(null);
    indexMap.forEach((slotIdx, i) => { bySlot[slotIdx] = flagsList[i]; });
    return bySlot; // bySlot[slotIndex] = [true/false, ...] または null（空き枠）
  }, [build, relicById, chaliceChar]);

// 汎用ターゲット表記のゆれ（旧「攻撃力」「カット率」/新「すべての攻撃力」「全属性カット率」）を統一する
function normalizeAttackCutTarget(target) {
  if (target === "攻撃力") return "すべての攻撃力";
  if (target === "カット率") return "全属性カット率";
  return target;
}

// 「すべての攻撃力／カット率」→「属性攻撃力／属性カット率」→「具体的な属性」という入れ子構造を畳み込む。
// 具体的なターゲット行がある場合は、そこに上位の汎用倍率を掛け合わせて表示する。
// 具体的な行が無い場合（汎用バフだけが単独である場合）はそのまま残す。
const ATTACK_ALL_GENERIC = "すべての攻撃力";
const ATTACK_ATTR_GENERIC = "属性攻撃力";
const ATTACK_SPECIFIC_ATTR = new Set(["魔力攻撃力", "炎攻撃力", "雷攻撃力", "聖攻撃力"]);
const ATTACK_SPECIFIC_PHYS = "物理攻撃力";
const CUT_ALL_GENERIC = "全属性カット率";
const CUT_ATTR_GENERIC = "属性カット率";
const CUT_SPECIFIC_ATTR = new Set(["魔力カット率", "炎カット率", "雷カット率", "聖カット率"]);
const CUT_SPECIFIC_PHYS = "物理カット率";

function foldGenericLayers(rows) {
  const byTarget = new Map(rows.map((r) => [r.target, r]));
  const usedAsGeneric = new Set();

  function fold(allGenericName, attrGenericName, specificAttrSet, specificPhysName) {
    const allGenericRow = byTarget.get(allGenericName);
    const attrGenericRow = byTarget.get(attrGenericName);
    const specificTargets = [...byTarget.keys()].filter((t) => t === specificPhysName || specificAttrSet.has(t));
    specificTargets.forEach((t) => {
      const row = byTarget.get(t);
      if (row.type !== "mult") return; // 乗算以外（加算等）は畳み込み対象外
      let mult = row.multiplier;
      if (allGenericRow && allGenericRow.type === "mult") { mult *= allGenericRow.multiplier; usedAsGeneric.add(allGenericName); }
      if (specificAttrSet.has(t) && attrGenericRow && attrGenericRow.type === "mult") { mult *= attrGenericRow.multiplier; usedAsGeneric.add(attrGenericName); }
      const pct = Math.round((mult - 1) * 10000) / 100;
      row.multiplier = mult;
      row.totalLabel = `${pct >= 0 ? "+" : ""}${pct}%`;
      row.foldedFrom = [
        allGenericRow && usedAsGeneric.has(allGenericName) ? allGenericName : null,
        specificAttrSet.has(t) && attrGenericRow && usedAsGeneric.has(attrGenericName) ? attrGenericName : null,
      ].filter(Boolean);
    });
  }
  fold(ATTACK_ALL_GENERIC, ATTACK_ATTR_GENERIC, ATTACK_SPECIFIC_ATTR, ATTACK_SPECIFIC_PHYS);
  fold(CUT_ALL_GENERIC, CUT_ATTR_GENERIC, CUT_SPECIFIC_ATTR, CUT_SPECIFIC_PHYS);

  // 具体的な行に畳み込めた汎用行は、単独表示から除外する（畳み込めなかった汎用行はそのまま残す）
  return rows.filter((r) => !usedAsGeneric.has(r.target));
}

  const buildEffectsSummary = useMemo(() => {
    if (!build) return { permanent: [], conditionalCalc: [] };
    const nameGroups = new Map(); // (fullText + "::" + target) ごとにまとめる（複合効果は同じスキルが複数targetに分かれるため）
    const demeritMap = new Map();

    build.slots.forEach((relicId, slotIdx) => {
      if (!relicId) return;
      const relic = relicById.get(relicId);
      if (!relic) return;
      const flags = buildActiveFlags[slotIdx] || relic.skills.map(() => true);
      relic.skills.forEach((s, si) => {
        if (!flags[si]) return; // 発動しないスキルは集計から除外
        if (s.numeric) {
          const fullText = s.numeric.value === 0 ? s.numeric.base : `${s.numeric.base}+${s.numeric.value}`;
          const giList = getGroupInfo(s.numeric.base, s.numeric.value, relic.depth); // 配列（複合効果は複数要素）
          const pct = getPercent(s.numeric.base, s.numeric.value, relic.depth);
          const entryForClassify = lookupEffectEntry(fullText, relic.depth);
          const conditional = isConditionalEffect(fullText, entryForClassify);
          const duration = isDurationEffect(entryForClassify);
          const display = pct ? formatPercent(pct) : (s.numeric.value === 0 ? "" : `+${s.numeric.value}`);

          if (giList.length === 0) return; // 計算方式未確定/「計算しない」→ ビルド集計には出さず、カード表示のみに留める

          giList.forEach((gi) => {
            const target = normalizeAttackCutTarget(gi.target);
            const key = `${fullText}::${target}`;
            const cur = nameGroups.get(key) || {
              name: fullText,
              target,
              type: gi.type,
              unit: gi.unit || (gi.type === "mult" ? "%" : ""),
              stackable: gi.stackable,
              conditional,
              duration,
              durationSeconds: duration ? extractDurationSeconds(entryForClassify) : null,
              condition: entryForClassify ? entryForClassify.condition : null,
              values: [],
              entries: [],
            };
            cur.values.push(gi.type === "mult" ? gi.pct : gi.amount);
            cur.entries.push({ relicName: relic.name, display });
            nameGroups.set(key, cur);
          });
        }
        if (s.demeritNumeric) {
          const key = s.demerit;
          const cur = demeritMap.get(key) || { base: s.demerit, unit: s.demeritNumeric.label, total: 0, items: [] };
          cur.total += s.demeritNumeric.value;
          cur.items.push({ relicName: relic.name, value: s.demeritNumeric.value });
          demeritMap.set(key, cur);
        }
      });
    });

    // ステップ1：同名スキルの重ね掛け判定（stackable:falseなら1回分のみ、trueなら重ね掛けで合成）
    const nameContribs = [...nameGroups.values()].map((ng) => {
      const nums = ng.values.filter((v) => typeof v === "number");
      let contrib;
      if (ng.type === "mult") {
        contrib = ng.stackable === false
          ? (nums.length ? Math.max(...nums) : 0)
          // 複利で倍率を合成した後、％に戻す（target段階でも同じ「％」の土俵で扱うため）
          : (nums.reduce((mult, v) => mult * (1 + v / 100), 1) - 1) * 100;
      } else {
        contrib = ng.stackable === false
          ? (nums.length ? Math.max(...nums) : 0)
          : nums.reduce((a, b) => a + b, 0);
      }
      return { ...ng, contrib };
    });

    // ステップ2：同じtarget（強化枠）かつ同じ「発動条件グループ」を共有するスキル同士だけ重ね掛けする
    // （例：「敵を倒した時」と「致命の一撃時」はtargetが同じでも別グループなので合算しない）
    function aggregate(list) {
      const targetGroups = new Map();
      list.forEach((ng) => {
        const groupKey = `${ng.target}::${ng.condition ? conditionGroupOf(ng.condition) : ""}`;
        const cur = targetGroups.get(groupKey) || {
          target: ng.target, type: ng.type, unit: ng.unit, names: [], entries: [], conditions: new Set(),
          isDuration: false, durationSeconds: null, skillName: null,
        };
        cur.names.push(ng);
        cur.entries.push(...ng.entries);
        if (ng.condition) cur.conditions.add(ng.condition);
        if (ng.duration) {
          cur.isDuration = true;
          if (!cur.durationSeconds) cur.durationSeconds = ng.durationSeconds;
          if (!cur.skillName) cur.skillName = ng.name;
        }
        targetGroups.set(groupKey, cur);
      });
      const out = [];
      targetGroups.forEach((g) => {
        let totalLabel;
        let multiplier = 1;
        if (g.type === "mult") {
          let totalMult = 1;
          g.names.forEach((ng) => { totalMult *= 1 + ng.contrib / 100; });
          const totalPct = Math.round((totalMult - 1) * 10000) / 100;
          totalLabel = `${totalPct >= 0 ? "+" : ""}${totalPct}%`;
          multiplier = totalMult;
        } else {
          const total = Math.round(g.names.reduce((a, ng) => a + ng.contrib, 0) * 100) / 100;
          totalLabel = `${total >= 0 ? "+" : ""}${total}${g.unit}`;
        }
        out.push({
          target: g.target, totalLabel, entries: g.entries, type: g.type, multiplier,
          condition: [...g.conditions].join(" / ") || null,
          conditionGroup: g.names[0] && g.names[0].condition ? conditionGroupOf(g.names[0].condition) : "",
          demerit: false,
          isDuration: g.isDuration, durationSeconds: g.durationSeconds, skillName: g.skillName,
        });
      });
      return out;
    }

    // 2分割：常時／条件付き（持続発動＝一定時間バフも条件付きの一種としてまとめて扱う）
    const permanentContribs = nameContribs.filter((ng) => !ng.conditional);
    const conditionalCalcContribs = nameContribs.filter((ng) => ng.conditional);

    // 「すべての攻撃力／カット率」→「属性攻撃力／属性カット率」→「具体的な属性」の畳み込みは、
    // targetごとに常に1行しかない「常時」側だけに適用する（条件付き側は条件グループごとに行が分かれるため対象外）
    const permanent = foldGenericLayers(aggregate(permanentContribs));
    const conditionalCalc = aggregate(conditionalCalcContribs);

    demeritMap.forEach((d) => {
      permanent.push({
        target: d.base,
        totalLabel: `${d.total > 0 ? "+" : ""}${d.total}${d.unit}`,
        entries: d.items.map((it) => ({ relicName: it.relicName, display: `${it.value}${d.unit}` })),
        demerit: true,
      });
    });
    return { permanent, conditionalCalc };
  }, [build, relicById]);

  const canAssign = (relic) =>
    build &&
    !build.slots.includes(relic.id) &&
    build.slots.some((v, i) => v === null && slotAcceptsRelic(build, i, relic));

  const findMatchingSkill = useCallback((r) => {
    if (statCategory === "none") return null;

    if (statCategory === "demerit") {
      let best = null;
      r.skills.forEach((s) => {
        if (!s.demeritNumeric) return;
        if (statBase !== "all" && s.demerit !== statBase) return;
        const mag = Math.abs(s.demeritNumeric.value);
        if (mag < statMin) return;
        if (!best || mag > Math.abs(best.value)) best = { ...s.demeritNumeric, sortKey: mag, base: s.demerit };
      });
      return best;
    }

    let best = null;
    r.skills.forEach((s) => {
      if (!s.numeric || s.numeric.category !== statCategory) return;
      if (statBase !== "all" && s.numeric.base !== statBase) return;
      const pct = statUsePercent ? getPercent(s.numeric.base, s.numeric.value, r.depth) : null;
      const sortKey = statUsePercent ? (pct ? pct.value : null) : s.numeric.value;
      if (statUsePercent && sortKey === null) return; // ％換算表がない項目は％モードでは対象外
      if (sortKey < statMin) return;
      if (!best || sortKey > best.sortKey) best = { ...s.numeric, sortKey, pct };
    });
    return best;
  }, [statCategory, statBase, statMin, statUsePercent]);

  const filtered = useMemo(() => {
    const bandCounts = {}; // 点数 -> 件数
    let list = RELICS.filter((r) => {
      // フィルタは「何も選択されていない＝すべて表示」。ONにしたものだけに絞り込む
      if (slotFilter.size > 0 && !slotFilter.has(r.effectiveSlot > 3 ? 3 : r.effectiveSlot)) return false;
      if (colorFilter.size > 0 && !(colorFilter.has(r.effectiveColor) || (colorFilter.has("固有") && r.special))) return false;
      if (depthFilter.size > 0 && !depthFilter.has(r.depth)) return false; // 固有遺物は深度「景色」扱い（解析時に設定済み）なので、景色を選べば出て、昏景だけなら出ない
      if (favOnly && !r.fav) return false;
      if (sellOnly && !r.sell) return false;
      // 「重ね掛け不可」階層絞り込みは、他の売却候補と違い保留・note記載済みも含めて全部表示する
      const isTierFilter = sellCandidateFilter === "tierGeki" || sellCandidateFilter === "tierChar";
      if (sellCandidateFilter && !isTierFilter && (r.sell || reviewStatus[r.id])) return false;
      if (sellCandidateFilter === "complete" && !isCompleteDominated(r)) return false;
      if (sellCandidateFilter === "charMismatch" && !hasCharMismatchCombo(r)) return false;
      if (sellCandidateFilter === "magicNoAptitude" && !hasMagicNoAptitudeCombo(r)) return false;
      if (sellCandidateFilter === "prayerNoAptitude" && !hasPrayerNoAptitudeCombo(r)) return false;
      if (sellCandidateFilter === "tierGeki") {
        const target = tierCategory && tierTarget ? `出撃時の武器の${tierCategory}を「${tierTarget}」にする` : "";
        if (!target) return false; // 末端まで選び終えていなければ何も表示しない
        if (!r.skills.some((s) => skillFullText(s) === target)) return false;
      }
      if (sellCandidateFilter === "tierChar") {
        if (!tierCharSkill) return false; // 末端まで選び終えていなければ何も表示しない
        if (!r.skills.some((s) => skillFullText(s) === tierCharSkill)) return false;
      }
      if (reviewFilter.size > 0 && !reviewFilter.has(reviewStatus[r.id])) return false;
      if (scoreMin !== "" && scoreOf(r) < Number(scoreMin)) return false;
      if (scoreMax !== "" && scoreOf(r) > Number(scoreMax)) return false;
      // 検索条件：選んだ効果チップ（全体／レベル指定）と、入力した語（効果名・メモ）を、AND／ORで組み合わせる
      if (selectedEffects.length || kwTokens.length) {
        const blob = searchScope === "effect" ? r.effectBlob : searchScope === "memo" ? r.memoBlob : r.searchBlob;
        const results = [
          ...selectedEffects.map((e) => r.skills.some((s) => skillIdentity(s) === e.value && (e.tier == null || (s.numeric && s.numeric.value === e.tier)))),
          ...kwTokens.map((t) => blob.includes(t)),
        ];
        const ok = matchMode === "or" ? results.some(Boolean) : results.every(Boolean);
        if (!ok) return false;
      }
      if (statCategory !== "none" && !findMatchingSkill(r)) return false;
      // 点数別の件数の帯：「点数が低い」以外の絞り込みを通った遺物を、点数ごとに数える
      if (sellCandidateFilter === "lowScore") {
        const sc = scoreOf(r);
        bandCounts[sc] = (bandCounts[sc] || 0) + 1;
        if (!(lowScoreMax !== "" && sc <= Number(lowScoreMax))) return false;
      }
      return true;
    });
    if (statCategory !== "none") {
      list = [...list].sort((a, b) => {
        const va = findMatchingSkill(a)?.sortKey ?? 0;
        const vb = findMatchingSkill(b)?.sortKey ?? 0;
        return vb - va;
      });
    }
    // 点数での並び替え（指定があれば他の並びより優先。同点は元の並び＝入手順のまま）
    if (scoreSort) {
      list = [...list].sort((a, b) => (scoreSort === "high" ? scoreOf(b) - scoreOf(a) : scoreOf(a) - scoreOf(b)));
    }
    list.bandCounts = bandCounts;
    return list;
  }, [RELICS, matchMode, slotFilter, colorFilter, depthFilter, favOnly, sellOnly, kwTokens, statCategory, statBase, statMin, statUsePercent, findMatchingSkill, sellCandidateFilter, isCompleteDominated, reviewFilter, reviewStatus, selectedEffects, scoreMin, scoreMax, searchScope, scoreSort, scoreOf, lowScoreMax, tierCategory, tierTarget, tierChar, tierCharSkill]);

  // 「固有」が色フィルタに含まれている時だけ、未所持の固有遺物を「幽霊カード」として一覧の末尾に追加する。
  // RELICSには一切加えないため、審査・売却判定・重要度計算・ビルドの対象には一切ならない。
  const ghostSpecialCards = useMemo(() => {
    if (!colorFilter.has("固有")) return [];
    if (depthFilter.size > 0 && !depthFilter.has("景色")) return []; // 固有遺物は景色扱い。昏景だけを選んだ時は未所持の参考カードも出さない
    const ownedNames = new Set(RELICS.map((r) => r.name));
    const groupedNames = new Set(SPECIAL_ITEM_NAME_GROUPS.flat());
    const ghosts = [];

    // 別名グループ：グループ内のどれか1つでも所持していれば、幽霊カードは出さない
    SPECIAL_ITEM_NAME_GROUPS.forEach((names) => {
      if (names.some((n) => ownedNames.has(n))) return;
      const info = SPECIAL_ITEMS_DB[names[0]];
      if (!info) return;
      ghosts.push({
        __ghost: true,
        id: `ghost-${names.join("-")}`,
        name: names.join("／"),
        effectiveColor: info.color,
        skills: info.skills,
      });
    });

    // 別名グループに属さない、通常の固有遺物
    Object.entries(SPECIAL_ITEMS_DB).forEach(([name, info]) => {
      if (groupedNames.has(name) || ownedNames.has(name)) return;
      ghosts.push({ __ghost: true, id: `ghost-${name}`, name, effectiveColor: info.color, skills: info.skills });
    });

    return ghosts;
  }, [colorFilter, depthFilter, RELICS]);

  const visible = [...filtered.slice(0, visibleCount), ...ghostSpecialCards];
  const statBaseOptions = statCategory === "demerit" ? DEMERIT_BASES : (statCategory !== "none" ? NUMERIC_BASES[statCategory] : []);
  const statBaseHasPercent = statCategory !== "none" && statCategory !== "demerit" && statBase !== "all" && !!PERCENT_MAP[statBase];

  return (
    <div className="vault-root">
      <FontLoader />
      <style>{GLOBAL_CSS}</style>

      <header className="vault-header">
        <div className="eyebrow">NIGHTREIGN &middot; RELIC ARCHIVE</div>
        <h1>遺物庫</h1>
        <div className="count-line">
          {loaded ? `${filtered.length.toLocaleString()} 件` : "読込中…"}
          <span className="count-total"> / 全 {RELICS.length.toLocaleString()} 件</span>
        </div>
        <button className="data-toggle-btn" onClick={() => setShowDataPanel((v) => !v)}>
          {showDataPanel ? "データ管理を閉じる ▲" : "遺物データ／設定の共有・読込 ▾"}
        </button>
      </header>

      {showDataPanel && (
        <div className="data-panel">
          <div className="panel-title">遺物データの管理（友人との共有用）</div>
          <div className="chalice-note" style={{ marginTop: 0 }}>
            「遺物データ」＝遺物本体（1件ずつの効果・メモ・お気に入り・売却フラグ）。「個人設定」＝お気に入り・タグ・ビルド枠。
            友人に渡すときは遺物データのJSONを送るだけでOK。友人はこの画面の「データを丸ごと入れ替える」からそのファイルを選ぶと、自分の環境にすぐ反映されます（自分のお気に入り等は別で保持されます）。
          </div>
          <div className="data-group-title">① 取り込む</div>
          <div className="data-panel-row">
            <button className="data-btn" onClick={() => setShowOcrSync((v) => !v)}>
              {showOcrSync ? "新しいデータで更新する ▲" : "新しいデータで更新する（メモ・お気に入り・売却フラグを引き継ぐ） ▾"}
            </button>
            <label htmlFor="relic-import-input" className="data-btn secondary file-label-btn">
              データを丸ごと入れ替える（バックアップ復元用）
            </label>
            <label htmlFor="settings-import-input" className="data-btn secondary file-label-btn">
              個人設定を読み込む
            </label>
          </div>
          <div ref={ocrSyncPanelRef}>
          {showOcrSync && !ocrSyncResult && (
            <div className="paste-import-box">
              <div className="chalice-note" style={{ marginTop: 0 }}>
                OCRツールが出力した「&lt;動画名&gt;_relics.json」ファイルを選んでください。内容が同じ遺物は、今のnote・お気に入り・売却フラグを自動で引き継ぎます。
              </div>
              <input
                id="ocr-sync-file-input"
                ref={ocrSyncFileInputRef}
                type="file"
                accept=".json,application/json,text/plain,text/json"
                className="visually-hidden-file"
                onChange={(e) => {
                  const f = e.target.files && e.target.files[0];
                  if (f) handleOcrSyncFile(f);
                  e.target.value = "";
                }}
              />
              <label htmlFor="ocr-sync-file-input" className="data-btn file-label-btn">
                OCR結果ファイルを選ぶ
              </label>
            </div>
          )}
          {ocrSyncResult && (
            <div className="ocr-sync-review">
              <div className="chalice-note" style={{ marginTop: 0 }}>
                これはプレビューです。「インポートを確定」を押すまでデータは変更されません。
              </div>
              <ul className="ocr-sync-summary">
                <li>これまでの遺物数：{ocrSyncResult.summary.before.toLocaleString()}件</li>
                <li>新しい動画の遺物数：{ocrSyncResult.summary.newVideo.toLocaleString()}件</li>
                <li className="ocr-sync-summary-gap">新規（今回初めて検出）：{ocrSyncResult.summary.brandNew.toLocaleString()}件</li>
                <li>自動引き継ぎ：{ocrSyncResult.summary.uniqueCarried.toLocaleString()}件</li>
                <li>自動解決（同一内容だが引き継ぐ情報なし）：{ocrSyncResult.summary.autoResolved.toLocaleString()}件</li>
                <li>自動削除（売却フラグのみ／情報なし）：{ocrSyncResult.summary.vanishedSilent.toLocaleString()}件</li>
                <li className="ocr-sync-summary-gap">要確認</li>
                <li>・複数と内容完全一致、引き継ぎ判断が必要：{ocrSyncResult.summary.ambiguous.toLocaleString()}件</li>
                <li>・メモの内容が食い違っている：{ocrSyncResult.summary.noteConflicts.toLocaleString()}件</li>
                <li>・削除項目だがnote・お気に入りあり：{ocrSyncResult.summary.vanishedWithInfo.toLocaleString()}件</li>
              </ul>

              {ocrSyncResult.ambiguousGroups.length > 0 && (
                <>
                  <div className="review-panel-title" style={{ marginTop: 12 }}>
                    要確認：複数遺物と同一内容で完全一致（{ocrSyncResult.ambiguousGroups.length.toLocaleString()}件）
                  </div>
                  <div className="chalice-note" style={{ marginTop: 0 }}>どの遺物に前回データを引き継ぎますか？</div>
                  {ocrSyncResult.ambiguousGroups.map((g) => (
                    <div key={g.sig} className="ocr-sync-group">
                      <div className="review-panel-skill">{g.sampleRow[0]}</div>
                      <div className="ocr-sync-group-content">{formatRowSkillsForReview(g.sampleRow)}</div>
                      <div className="chalice-note" style={{ marginTop: 2, marginBottom: 6 }}>
                        新規{g.newRowIndexes.length}件 / 旧候補{g.oldCandidatesAll.length}件（うち引き継ぎ対象{g.oldCandidatesWithInfo.length}件）
                      </div>
                      {g.oldCandidatesWithInfo.map((old, oi) => (
                        <div key={oi} className="ocr-sync-old-row">
                          <span>
                            旧候補{oi + 1}：
                            {old[9] ? "★お気に入り " : ""}
                            {old[10] ? "売却予定 " : ""}
                            {parseReview(old[11]) ? REVIEW_LABELS[parseReview(old[11])] + " " : ""}
                            {old[8] ? `メモ「${old[8]}」` : ""}
                          </span>
                          <select
                            className="select-input"
                            value={(ocrSyncAssignments[g.sig] && ocrSyncAssignments[g.sig][oi]) ?? ""}
                            onChange={(e) => {
                              const v = e.target.value === "" ? "" : Number(e.target.value);
                              setOcrSyncAssignments((prev) => ({
                                ...prev,
                                [g.sig]: { ...(prev[g.sig] || {}), [oi]: v },
                              }));
                            }}
                          >
                            <option value="">引き継がない</option>
                            {g.newRowIndexes.map((fi, ni) => {
                              const nr = ocrSyncResult.finalRows[fi];
                              const nrInfo = [nr[9] ? "★" : "", nr[8] ? `メモ「${nr[8]}」` : ""].filter(Boolean).join(" ");
                              return (
                                <option key={fi} value={fi}>新規行{ni + 1}へ引き継ぐ{nrInfo ? `（この行は元々${nrInfo}を持つ）` : ""}</option>
                              );
                            })}
                          </select>
                        </div>
                      ))}
                    </div>
                  ))}
                </>
              )}

              {ocrSyncResult.vanishingWithInfo.length > 0 && (
                <>
                  <div className="review-panel-title" style={{ marginTop: 12 }}>要確認：note・お気に入り・審査状態（弱くない・代替なし・分からない）が付いたまま消える遺物</div>
                  {ocrSyncResult.vanishingWithInfo.map((row, i) => (
                    <label key={i} className="ocr-sync-vanish-row">
                      <input
                        type="checkbox"
                        checked={!!ocrSyncKeepVanished[i]}
                        onChange={(e) => setOcrSyncKeepVanished((prev) => ({ ...prev, [i]: e.target.checked }))}
                      />
                      <span>
                        <strong>{row[0]}</strong>：
                        {row[9] ? "★お気に入り " : ""}
                        {REVIEW_LABELS[row[11]] ? REVIEW_LABELS[row[11]] + " " : ""}
                        {row[8] ? `メモ「${row[8]}」` : ""}（チェックすると削除せず残します）
                        <div className="ocr-sync-group-content">{formatRowSkillsForReview(row)}</div>
                      </span>
                    </label>
                  ))}
                </>
              )}

              {ocrSyncResult.noteConflicts.length > 0 && (
                <>
                  <div className="review-panel-title" style={{ marginTop: 12 }}>要確認：メモの内容が食い違っている遺物（既定は旧メモを採用）</div>
                  {ocrSyncResult.noteConflicts.map((c, i) => {
                    const row = ocrSyncResult.finalRows[c.finalRowIndex];
                    const choice = ocrNoteConflictChoices[c.finalRowIndex] || "old";
                    return (
                      <div key={i} className="ocr-sync-group">
                        <div className="ocr-sync-group-title">{row[0]}</div>
                        <div className="ocr-sync-group-content">{formatRowSkillsForReview(row)}</div>
                        <label className="ocr-sync-vanish-row">
                          <input type="radio" name={`noteconflict-${i}`} checked={choice === "old"}
                            onChange={() => setOcrNoteConflictChoices((prev) => ({ ...prev, [c.finalRowIndex]: "old" }))} />
                          旧メモを使う：「{c.oldNote}」
                        </label>
                        <label className="ocr-sync-vanish-row">
                          <input type="radio" name={`noteconflict-${i}`} checked={choice === "new"}
                            onChange={() => setOcrNoteConflictChoices((prev) => ({ ...prev, [c.finalRowIndex]: "new" }))} />
                          新メモを使う：「{c.newNote}」
                        </label>
                      </div>
                    );
                  })}
                </>
              )}

              <div className="data-panel-row" style={{ marginTop: 12 }}>
                <button className="data-btn" onClick={handleOcrSyncConfirm}>インポートを確定</button>
                <button className="data-btn secondary" onClick={() => { setOcrSyncResult(null); setOcrSyncText(""); }}>キャンセル</button>
              </div>
            </div>
          )}
          </div>
          <div className="chalice-note">
            「更新する」＝検出ツールなどの新しいデータを取り込み、今のメモ・お気に入り・売却フラグを引き継ぎます（普段はこちら）。「丸ごと入れ替える」＝ファイルの中身で今のデータを全部置き換えます（引き継ぎなし）。
          </div>
          <input
            id="relic-import-input"
            ref={fileInputRef}
            type="file"
            accept=".json,application/json,text/plain,text/json"
            className="visually-hidden-file"
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              if (f) handleImportFile(f);
              e.target.value = "";
            }}
          />

          <div className="data-group-title">② 書き出す</div>
          <div className="data-panel-row">
            <button className="data-btn" onClick={handleExportData}>
              遺物データを書き出す（.json）
            </button>
            <button className="data-btn secondary" onClick={handleExportSettings}>
              個人設定（お気に入り・タグ・ビルド）を書き出す
            </button>
          </div>
          <input
            id="settings-import-input"
            ref={settingsFileInputRef}
            type="file"
            accept=".json,application/json,text/plain,text/json"
            className="visually-hidden-file"
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              if (f) handleImportSettingsFile(f);
              e.target.value = "";
            }}
          />
          <div className="data-group-title">③ 消す</div>
          <div className="data-panel-row">
            <button className="data-btn secondary danger" onClick={handleClearData}>
              空にする（箱だけの状態）
            </button>
          </div>
          <div className="chalice-note">
            「空にする」を押すと遺物データが0件になり、ツールが空の入れ物だけの状態になります。友人に配布するときや、自分の手持ちデータだけで作り直したいときに使えます。
          </div>
          {importMsg && <div className="data-msg">{importMsg}</div>}
          {importErr && <div className="data-err">{importErr}</div>}

        </div>
      )}

      <div className="filter-bar">
        <div className="filter-row">
          <span className="filter-label">スロット</span>
          {[3, 2, 1].map((n) => (
            <Chip key={n} active={slotFilter.has(n)} onClick={() => toggleSetVal(setSlotFilter, n)}>
              {"●".repeat(n)}
            </Chip>
          ))}
        </div>

        <div className="filter-row">
          <span className="filter-label">色</span>
          {[...COLORS, "固有"].map((c) => (
            <Chip
              key={c}
              active={colorFilter.has(c)}
              onClick={() => toggleSetVal(setColorFilter, c)}
              colorRing={COLOR_STYLE[c].ring}
            >
              {c}
            </Chip>
          ))}
        </div>

        <div className="filter-row">
          <span className="filter-label">深度</span>
          {["景色", "昏景"].map((d) => (
            <Chip key={d} active={depthFilter.has(d)} onClick={() => toggleSetVal(setDepthFilter, d)}>
              {d}
            </Chip>
          ))}
        </div>

        <div className="filter-row">
          <span className="filter-label">フラグ</span>
          <Chip active={favOnly} onClick={() => setFavOnly((v) => !v)} colorRing="#B9974A">
            <Star size={12} style={{ marginRight: 4, verticalAlign: -2 }} fill={favOnly ? "#B9974A" : "none"} />
            お気に入り
          </Chip>
          {[["notweak", "#8FC49A"], ["noalt", "#7FA9C9"], ["unknown", "#D6B87A"]].map(([code, ring]) => (
            <Chip key={code} active={reviewFilter.has(code)} onClick={() => toggleSetVal(setReviewFilter, code)} colorRing={ring}>
              {REVIEW_LABELS[code]}（{reviewCounts[code].toLocaleString()}件）
            </Chip>
          ))}
        </div>

        <div className="filter-row">
          <span className="filter-label">売却</span>
          <select
            className={`select-input sell-candidate-select${sellCandidateFilter ? " active" : ""}`}
            value={sellCandidateFilter}
            onChange={(e) => {
              setSellCandidateFilter(e.target.value);
              if (e.target.value !== "tierGeki" && e.target.value !== "tierChar") { setTierCategory(""); setTierTarget(""); setTierChar(""); setTierCharSkill(""); }
            }}
          >
            <option value="">売却候補で絞り込む ▾</option>
            <option value="complete">売却候補：完全上位互換（{completeUnresolvedCount.toLocaleString()}件）</option>
            <option value="charMismatch">売却候補：キャラ不適合の出撃時変更（{charMismatchUnresolvedCount.toLocaleString()}件）</option>
            <option value="magicNoAptitude">売却候補：魔術適性なし（{magicNoAptitudeUnresolvedCount.toLocaleString()}件）</option>
            <option value="prayerNoAptitude">売却候補：祈祷適性なし（{prayerNoAptitudeUnresolvedCount.toLocaleString()}件）</option>
            <option value="tierGeki">売却候補：出撃時の戦技/魔術/祈祷変更で未審査（{tierGekiTotalCount.toLocaleString()}件）</option>
            <option value="tierChar">売却候補：キャラ固有効果で未審査（{tierCharTotalCount.toLocaleString()}件）</option>
            <option value="lowScore">売却候補：点数で絞る</option>
          </select>
          {sellCandidateFilter === "lowScore" && (
            <>
              <input
                type="number" min={0} max={120} step={10} className="importance-range-input"
                placeholder="点以下" value={lowScoreMax}
                onChange={(e) => setLowScoreMax(e.target.value)}
              />
              <span className="importance-range-sep">点以下（{scoreChar ? `${scoreChar}の点数` : "10キャラの最高点"}で判定）</span>
            </>
          )}
          {sellCandidateFilter === "tierGeki" && (
            <>
              <select
                className="select-input"
                value={tierCategory}
                onChange={(e) => { setTierCategory(e.target.value); setTierTarget(""); }}
              >
                <option value="">種類を選ぶ ▾</option>
                <option value="戦技">戦技（{countNonStackableWithCategory("戦技").toLocaleString()}件）</option>
                <option value="魔術">魔術（{countNonStackableWithCategory("魔術").toLocaleString()}件）</option>
                <option value="祈祷">祈祷（{countNonStackableWithCategory("祈祷").toLocaleString()}件）</option>
              </select>

              {tierCategory && (
                <select className="select-input" value={tierTarget} onChange={(e) => setTierTarget(e.target.value)}>
                  <option value="">技名を選ぶ ▾</option>
                  {(tierCategory === "戦技" ? TIER_BREAKDOWN_GEKI : tierCategory === "魔術" ? TIER_BREAKDOWN_MAJUTSU : TIER_BREAKDOWN_KITOU).map((name) => {
                    const skillText = `出撃時の武器の${tierCategory}を「${name}」にする`;
                    return <option key={name} value={name}>（{countNonStackableWithSkill(skillText).toLocaleString()}件）{name}</option>;
                  })}
                </select>
              )}
            </>
          )}
          {sellCandidateFilter === "tierChar" && (
            <>
              <select className="select-input" value={tierChar} onChange={(e) => { setTierChar(e.target.value); setTierCharSkill(""); }}>
                <option value="">キャラを選ぶ ▾</option>
                {CHALICE_ORDER.filter((c) => TIER_BREAKDOWN_CHAR_SKILLS[c]).map((c) => (
                  <option key={c} value={c}>{c}（{countNonStackableWithChar(c).toLocaleString()}件）</option>
                ))}
              </select>
              {tierChar && (
                <select className="select-input" value={tierCharSkill} onChange={(e) => setTierCharSkill(e.target.value)}>
                  <option value="">効果名を選ぶ ▾</option>
                  {(TIER_BREAKDOWN_CHAR_SKILLS[tierChar] || []).map((name) => (
                    <option key={name} value={name}>（{countNonStackableWithSkill(name).toLocaleString()}件）{name}</option>
                  ))}
                </select>
              )}
            </>
          )}
          <Chip active={sellOnly} onClick={() => setSellOnly((v) => !v)} colorRing="#B4553A">
            <Trash2 size={12} style={{ marginRight: 4, verticalAlign: -2 }} />
            売却予定
          </Chip>
        </div>

        {sellCandidateFilter === "lowScore" && (
          <div className="score-band">
            <span className="score-band-summary">
              {lowScoreMax === "" ? "点数を選んでください" : `${lowScoreMax}点以下：${[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120].filter((p) => p <= Number(lowScoreMax)).reduce((a, p) => a + ((filtered.bandCounts && filtered.bandCounts[p]) || 0), 0).toLocaleString()}件`}
            </span>
            <span className="score-band-title">点数別の件数（今の絞り込み内・売却予定を除く）　押すとその点数以下に設定</span>
            <div className="score-band-cells">
              {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120].map((p) => (
                <button
                  key={p} type="button"
                  className={`band-cell${lowScoreMax !== "" && p <= Number(lowScoreMax) ? " in" : ""}${lowScoreMax !== "" && p === Number(lowScoreMax) ? " active" : ""}`}
                  onClick={() => setLowScoreMax(String(p))}
                >
                  <span>{p}点</span><b>{(filtered.bandCounts && filtered.bandCounts[p]) || 0}</b>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="filter-row">
          <button className="card-edit-btn" onClick={resetAllFilters}>絞り込みをリセット</button>
        </div>

        <div className="filter-row">
          <span className="filter-label">点数</span>
          <select
            className={`select-input${scoreChar ? " active" : ""}`}
            value={scoreChar}
            onChange={(e) => setScoreChar(e.target.value)}
          >
            <option value="">キャラ：全員（最高点）</option>
            {RATING_CHARS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            type="number" min={0} max={120} step={10} className="importance-range-input"
            placeholder="点以上" value={scoreMin}
            onChange={(e) => setScoreMin(e.target.value)}
          />
          <span className="importance-range-sep">点以上</span>
          <input
            type="number" min={0} max={120} step={10} className="importance-range-input"
            placeholder="点以下" value={scoreMax}
            onChange={(e) => setScoreMax(e.target.value)}
          />
          <span className="importance-range-sep">点以下</span>
          <select
            className={`select-input${scoreSort ? " active" : ""}`}
            value={scoreSort}
            onChange={(e) => setScoreSort(e.target.value)}
          >
            <option value="">並び：標準</option>
            <option value="high">並び：点数が高い順</option>
            <option value="low">並び：点数が低い順</option>
          </select>
          {(scoreChar || scoreMin !== "" || scoreMax !== "" || scoreSort) && (
            <button className="importance-range-clear" onClick={() => { setScoreChar(""); setScoreMin(""); setScoreMax(""); setScoreSort(""); }}>
              クリア
            </button>
          )}
        </div>

        <div className="search-row">
          <Search size={15} className="search-icon" />
          <input
            className="search-input"
            placeholder={searchScope === "memo" ? "メモで検索（スペース区切り）" : searchScope === "effect" ? "遺物名・効果名で検索（スペース区切り　例: 出血 攻撃力）" : "効果名・メモで検索（スペース区切り　例: 出血 攻撃力）"}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          {keyword && (
            <button className="clear-btn" onClick={() => setKeyword("")}>×</button>
          )}
          <select
            className={`select-input${searchScope !== "all" ? " active" : ""}`}
            value={searchScope}
            onChange={(e) => setSearchScope(e.target.value)}
            title="検索する範囲"
          >
            <option value="all">範囲：効果名＋メモ</option>
            <option value="effect">範囲：効果名のみ</option>
            <option value="memo">範囲：メモのみ</option>
          </select>
          <div className="mode-toggle" title="条件の組み合わせ方（入力した語・選んだ効果・メモ すべてに効きます）">
            <button type="button" className={matchMode === "and" ? "on" : ""} onClick={() => setMatchMode("and")}>AND（すべて）</button>
            <button type="button" className={matchMode === "or" ? "on" : ""} onClick={() => setMatchMode("or")}>OR（どれか）</button>
          </div>
        </div>
        <SuggestBox sg={searchSuggest} onPickEffect={pickEffectCandidate} onPickMemo={pickMemoWord} />
        {selectedEffects.length > 0 && (
          <div className="filter-row" style={{ marginTop: 8 }}>
            {selectedEffects.map((e) => (
              <span key={e.key} className="effect-chip">
                {e.label}
                <button type="button" onClick={() => removeSelectedEffect(e.key)}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>


      <div className="filter-bar">
        <div className="panel-title">数値効果で絞り込む（攻撃力・ステータス・デメリット）</div>
        <div className="filter-row">
          <span className="filter-label">種類</span>
          <Chip active={statCategory === "none"} onClick={() => setStatCategory("none")}>指定なし</Chip>
          <Chip active={statCategory === "attack"} onClick={() => setStatCategory("attack")} colorRing="#B4553A">攻撃力</Chip>
          <Chip active={statCategory === "stat"} onClick={() => setStatCategory("stat")} colorRing="#C9A227">ステータス</Chip>
          <Chip active={statCategory === "other"} onClick={() => setStatCategory("other")} colorRing="#5A6E8C">その他数値</Chip>
          <Chip active={statCategory === "demerit"} onClick={() => setStatCategory("demerit")} colorRing="#A85C4E">デメリット</Chip>
        </div>
        {statCategory !== "none" && (
          <div className="filter-row">
            <span className="filter-label">項目</span>
            <SearchableListbox
              buttonLabel={statBase === "all" ? "項目を選択（すべて）" : statBase}
              placeholder="項目名で検索…"
              options={[{ value: "all", label: "すべて" }, ...statBaseOptions.map((b) => ({ value: b, label: b }))]}
              onSelect={(v) => setStatBase(v)}
            />
            {statBaseHasPercent && (
              <Chip active={statUsePercent} onClick={() => { setStatUsePercent((v) => !v); setStatMin(0); }} colorRing="#B9974A">
                ％で判定
              </Chip>
            )}
            <span className="filter-label" style={{ width: "auto" }}>
              {statCategory === "demerit" ? "最低（絶対値）" : statUsePercent ? "最低％" : "最低段階"}
            </span>
            <NumberStepper
              value={statMin}
              min={0}
              step={statUsePercent ? 0.5 : 1}
              onChange={(v) => setStatMin(v)}
            />
            <span className="filter-label" style={{ width: "auto", color: "#6E6350" }}>
              以上（{statCategory === "demerit" ? "重い順" : "高い順"}に表示）
            </span>
          </div>
        )}
        {statCategory !== "none" && statCategory !== "demerit" && statBase !== "all" && statBaseHasPercent && PERCENT_MAP[statBase] && (
          <div className="chalice-info">
            実際の効果量：{Object.entries((PERCENT_MAP[statBase].deep || PERCENT_MAP[statBase].normal))
              .map(([k, v]) => `${k === "0" ? "" : "+" + k}→${v}${PERCENT_MAP[statBase].unit}`).join(" / ")}
          </div>
        )}
        {statCategory === "demerit" && statBase !== "all" && DEMERIT_MAP[statBase] && (
          <div className="chalice-info">
            「{statBase}」の効果量：{getDemeritInfo(statBase).display}
          </div>
        )}
      </div>

      <div className="chalice-bar">
        <div className="panel-title">盃（献器）から色を絞り込む・ビルドを組む</div>
        <div className="filter-row">
          <select
            className="select-input"
            value={chaliceChar}
            onChange={(e) => selectChalice(e.target.value, "")}
          >
            <option value="">キャラクターを選択…</option>
            {CHALICE_ORDER.filter((c) => CHALICES2[c]).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <ChaliceListbox
            placeholder="盃を選択…"
            disabled={!chaliceChar}
            value={chaliceName}
            onChange={(v) => selectChalice(chaliceChar, v)}
            options={[...(CHALICES2[chaliceChar] || []), ...(CHALICES2["共通"] || [])].map(([n, normalSlots, deepSlots]) => ({
              value: n,
              label: n,
              colors: normalSlots,
              deepColors: deepSlots,
            }))}
          />
        </div>

        {chaliceChar && (
          <div className="filter-row" style={{ marginTop: 8 }}>
            <SearchableListbox
              placeholder="ルール名で検索…"
              buttonLabel={selectedRequirement ? selectedRequirement.name : "ルールを選択…"}
              onSelect={(v) => { if (v === "__new__") { setReqDraft(emptyReqDraft()); setEditingReqId("new"); } else setSelectedRequirementId(v); }}
              options={[
                { value: "__new__", label: "＋ 新しいルールを作る" },
                ...buildRequirements.map((r) => ({ value: r.id, label: r.name })),
              ]}
            />
            {selectedRequirement && (
              <button className="card-edit-btn" onClick={() => { setReqDraft(JSON.parse(JSON.stringify(selectedRequirement))); setEditingReqId(selectedRequirement.id); }}>
                編集
              </button>
            )}
            {selectedRequirement && (
              <button className="card-edit-btn" onClick={() => {
                const copy = JSON.parse(JSON.stringify(selectedRequirement));
                copy.id = null; copy.name = `${selectedRequirement.name}のコピー`; copy.tieLog = [];
                setReqDraft(copy); setEditingReqId("new");
              }}>
                複製して編集
              </button>
            )}
            <button
              className="build-start-btn"
              disabled={!chaliceChar || !chaliceName || !selectedRequirement}
              onClick={runSelectedProposal}
            >
              提案する
            </button>
          </div>
        )}

        {editingReqId && (
          <RuleEditorInline
            reqDraft={reqDraft}
            setReqDraft={setReqDraft}
            buildRequirements={buildRequirements}
            setBuildRequirementsPersist={setBuildRequirementsPersist}
            setEditingReqId={setEditingReqId}
            MASTER_EFFECT_OPTIONS={MASTER_EFFECT_OPTIONS_BUILD}
            DEMERIT_OPTIONS_BUILD={DEMERIT_OPTIONS_BUILD}
            askConfirm={askConfirm}
            onSaved={(id) => setSelectedRequirementId(id)}
          />
        )}

        {chaliceName && (() => {
          const entry = getChaliceEntry(chaliceChar, chaliceName);
          if (!entry) return null;
          const [, normalSlots, deepSlots] = entry;
          return (
            <>
              <div className="filter-row">
                <ChaliceSwatch colors={normalSlots} /> 通常スロット（{normalSlots.join("・")}）
                <span style={{ width: 10, display: "inline-block" }} />
                <ChaliceSwatch colors={deepSlots} /> 深層スロット（{deepSlots.join("・")}）
              </div>

              <div className="build-list-row">
                {proposalBuildObject && (
                  <button
                    className={`build-tab proposal${activeBuildId === "__proposal__" ? " active" : ""}`}
                    onClick={() => setActiveBuildId("__proposal__")}
                  >
                    提案中
                  </button>
                )}
                {buildList.map((b) => (
                  <button
                    key={b.id}
                    className={`build-tab${activeBuildId === b.id ? " active" : ""}`}
                    onClick={() => selectBuild(b.id)}
                  >
                    {b.name}（{b.slots.filter(Boolean).length}/6）
                  </button>
                ))}
                {buildList.length < MAX_BUILDS_PER_CHALICE && (
                  <button className="build-tab new" onClick={() => createBuild(`ビルド${buildList.length + 1}`)}>
                    ＋ 新規ビルド
                  </button>
                )}
              </div>
              {buildList.length === 0 && (
                <div className="chalice-note">この盃にはまだビルドがありません。「＋ 新規ビルド」から作成してください（最大{MAX_BUILDS_PER_CHALICE}個）。</div>
              )}
            </>
          );
        })()}

        {build && (
          <div className="build-panel">
            {build.id === "__proposal__" ? (
              <>
                <div className="build-title">
                  <div className="build-name-input" style={{ display: "flex", alignItems: "center" }}>提案中：{build.name}</div>
                </div>
                {proposalResult && proposalResult.result.ok && (
                  <div className="chalice-note">
                    {proposalResult.result.timedOut && (
                      <div style={{ color: "#C08A7D", marginBottom: 4 }}>⚠ 計算に時間がかかったため、途中までの結果です。もっと良い組み合わせが残っている可能性があります。必須や有ったら嬉しいを減らすと、最後まで計算できます。</div>
                    )}
                    {proposalResult.result.best.combos.length > 1 && (
                      <>候補が{proposalResult.result.best.combos.length}件あります（1件目が先頭案。続くのは、同じ効果で遺物が違う案と、レベルは低いが下位の効果が付く別案です）。候補 {tieChoiceIndex + 1} / {proposalResult.result.best.combos.length}</>
                    )}
                    <div className="card-edit-row" style={{ marginTop: 4 }}>
                      {tieChoiceIndex > 0 && (
                        <button className="card-edit-btn" onClick={() => setTieChoiceIndex(tieChoiceIndex - 1)}>前の候補</button>
                      )}
                      {tieChoiceIndex < proposalResult.result.best.combos.length - 1 && (
                        <button className="card-edit-btn" onClick={() => setTieChoiceIndex(tieChoiceIndex + 1)}>次の候補</button>
                      )}
                      <button className="build-start-btn" onClick={confirmProposal}>この候補で確定</button>
                      <button className="card-edit-btn danger" onClick={() => { setProposalResult(null); setActiveBuildId(null); }}>提案を破棄</button>
                    </div>
                  </div>
                )}
                {proposalResult && !proposalResult.result.ok && (
                  <div className="chalice-note" style={{ color: "#C08A7D" }}>
                    提案できませんでした（{proposalResult.result.category}）：{proposalResult.result.reason}
                    <div className="card-edit-row" style={{ marginTop: 4 }}>
                      <button className="card-edit-btn danger" onClick={() => { setProposalResult(null); setActiveBuildId(null); }}>閉じる</button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="build-title">
                <input
                  className="build-name-input"
                  defaultValue={build.name}
                  key={build.id}
                  onBlur={(e) => { if (e.target.value !== build.name) renameBuild(build.id, e.target.value); }}
                />
                <div className="build-title-actions">
                  <button className="build-clear-btn" onClick={() => duplicateBuild(build.id)}>複製</button>
                  <button className="build-clear-btn" onClick={clearBuildSlots}>空にする</button>
                  <button className="build-clear-btn danger" onClick={() => askConfirm(`「${build.name}」を削除します。よろしいですか？`, () => deleteBuild(build.id))}>削除</button>
                </div>
              </div>
            )}

            {buildWarning && (
              <div className="build-warning">⚠ {buildWarning}</div>
            )}
            <div className="build-slots">
              {build.slots.map((relicId, i) => {
                const color = build.colors[i];
                const depthLabel = build.depths[i];
                const cs = COLOR_STYLE[color === "無" ? "固有" : color] || COLOR_STYLE["固有"];
                const relic = relicId ? relicById.get(relicId) : null;
                const isDup = relicId && build.slots.filter((v) => v === relicId).length > 1;
                return (
                  <div key={i} className="build-slot" style={{ borderColor: isDup ? "#B4553A" : cs.ring }}>
                    <div className="build-slot-color" style={{ color: cs.fg }}>{color}スロット（{depthLabel}）</div>
                    {relic ? (
                      <>
                        <div className="build-slot-name" style={{ color: cs.fg }}>
                          {relic.name}
                          {isDup && <span className="dup-badge">重複</span>}
                        </div>
                        <ul className="build-slot-skills">
                          {relic.skills.map((s, si) => {
                            const pct = s.numeric ? getPercent(s.numeric.base, s.numeric.value, relic.depth) : null;
                            const flags = buildActiveFlags[i];
                            const inactive = flags ? !flags[si] : false;
                            return (
                              <li key={si} className={inactive ? "skill-inactive" : ""} title={inactive ? "このスキルは発動しません（対象外のキャラ、同じ枠の左側が優先、または重ね掛け不可で既にセット済み）" : undefined}>
                                {s.numeric ? s.numeric.base : s.text}
                                {s.numeric ? `${s.numeric.value > 0 ? ` +${s.numeric.value}` : ""}${pct && formatPercent(pct) ? ` (${formatPercent(pct)})` : ""}` : ""}
                                {s.demeritNumeric ? `　→　${s.demerit}（${s.demeritNumeric.display}）` : ""}
                                {inactive && <span className="skill-inactive-mark"> ※不発動</span>}
                              </li>
                            );
                          })}
                        </ul>
                        <button className="build-slot-remove" onClick={() => removeFromBuild(i)}>外す</button>
                      </>
                    ) : (
                      <div className="build-slot-empty">空き － 遺物カードの「セット」から選択</div>
                    )}
                  </div>
                );
              })}
            </div>

            {(buildEffectsSummary.permanent.length > 0 || buildEffectsSummary.conditionalCalc.length > 0) && (
              <div className="build-summary">
                <div className="build-summary-title">常時効果の合計</div>
                {buildEffectsSummary.permanent.length > 0 ? (
                  <ul className="build-summary-list">
                    {buildEffectsSummary.permanent.map((e, i) => (
                      <li key={i} className={e.demerit ? "demerit" : "buff"}>
                        {e.target}：{e.demerit ? "" : "合計 "}{e.totalLabel}
                        {e.entries.length > 1 && (
                          <span className="build-summary-detail">
                            （{e.entries.map((it) => `${it.relicName}: ${it.display}`).join(" + ")}）
                          </span>
                        )}
                        {e.foldedFrom && e.foldedFrom.length > 0 && (
                          <span className="build-summary-detail"> ※{e.foldedFrom.join("・")}の汎用バフを乗算込み</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="build-summary-empty">常時発動する数値効果はありません</div>
                )}

                {(() => {
                  // 魔力属性の魔術の火力目安（倍率だけを表示。実測は魔術強化・魔力攻撃力上昇・流派強化の「乗算」で確認済み。端数は「約」で濁す）
                  const rowOf = (t) => buildEffectsSummary.permanent.find((e) => e.target === t && e.type === "mult");
                  const mMag = rowOf("魔術強化"), mAtk = rowOf("魔力攻撃力上昇");
                  // 流派強化（「◯◯の魔術を強化」）は付いている流派ごとに1行
                  const schools = buildEffectsSummary.permanent.filter((e) => e.type === "mult" && /の魔術を強化$/.test(e.target));
                  const mult = (r) => (r ? r.multiplier : 1);
                  const base = mult(mMag) * mult(mAtk);
                  if (!mMag && !mAtk && schools.length === 0) return null;
                  const pctOf = (m) => Math.round((m - 1) * 100);
                  return (
                    <>
                      <div className="build-summary-title">魔術の火力目安（魔力属性の魔術）</div>
                      <ul className="build-summary-list">
                        {(mMag || mAtk) && (
                          <li className="buff">魔術全般：約+{pctOf(base)}%増加</li>
                        )}
                        {schools.map((r) => (
                          <li key={r.target} className="buff">
                            {r.target.replace(/を強化$/, "")}：約+{pctOf(base * r.multiplier)}%増加
                          </li>
                        ))}
                      </ul>
                      <div className="build-summary-note">※魔術強化×魔力攻撃力上昇（×流派強化）の掛け算の目安です。実際の与ダメは1〜2%ほど高く出ることがあります。</div>
                    </>
                  );
                })()}

                {buildEffectsSummary.conditionalCalc.length > 0 && (
                  <>
                    <div className="build-summary-title conditional">条件付き効果（発動中はこの分が上乗せされます）</div>
                    <ul className="build-summary-list">
                      {buildEffectsSummary.conditionalCalc.map((e, i) => (
                        <li key={i} className="conditional">
                          {e.isDuration
                            ? `${e.skillName}〈${e.target}〉（${e.durationSeconds || "?"}秒）${e.totalLabel}`
                            : (e.condition ? `${e.condition}、${e.target}${e.totalLabel}` : `${e.target}${e.totalLabel}`)}
                          {e.entries.length > 1 && (
                            <span className="build-summary-detail">
                              （{e.entries.map((it) => `${it.relicName}: ${it.display}`).join(" + ")}）
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="build-summary-note">
                  ※重ね掛け計算ができない効果（計算方式未確定・単発の特殊効果など）は、この合計には含めず各遺物カード側に効果量をそのまま表示しています。同名スキルは重ね掛け不可なら1回分のみ・可能なら複利で合成し、別名スキル同士（同じ強化枠を共有するもの）は常に重ね掛けして計算しています。
                </div>
              </div>
            )}
          </div>
        )}

        <div className="chalice-note">{CHALICE_NOTE}</div>
      </div>

      <main className="card-grid">
        {autoReleaseMsg && (
          <div className="auto-release-note">
            <span>{autoReleaseMsg}</span>
            <button className="card-edit-btn" onClick={() => setAutoReleaseMsg("")}>閉じる</button>
          </div>
        )}
        {visible.length === 0 && loaded && (
          <div className="empty-state">
            条件に合う遺物が見つかりません。絞り込みを緩めてみてください。
          </div>
        )}
        {visible.map((r) => {
          if (r.__ghost) {
            const gcs = COLOR_STYLE[r.effectiveColor] || COLOR_STYLE["固有"];
            return (
              <article key={r.id} className="card ghost-card" style={{ boxShadow: `inset 3px 0 0 ${gcs.ring}` }}>
                <div className="ghost-card-badge">未所持</div>
                <div className="card-name" style={{ color: gcs.fg }}>{r.name}</div>
                <ul className="skill-list">
                  {r.skills.map((s, i) => (
                    <li key={i}><span className="skill-text">{s}</span></li>
                  ))}
                </ul>
              </article>
            );
          }
          const cs = COLOR_STYLE[r.effectiveColor] || COLOR_STYLE["固有"];
          const isReviewing = reviewRelicId === r.id;
          return (
            <article
              key={r.id}
              className={`card${r.sell ? " sell-flagged" : ""}${isReviewing ? " reviewing" : ""}`}
              style={{ boxShadow: `inset 3px 0 0 ${cs.ring}` }}
            >
              <div className="card-top">
                <div className="dots" style={{ color: cs.fg }}>
                  {"●".repeat(r.effectiveSlot > 3 ? 3 : r.effectiveSlot || 1)}
                </div>
                <div className="badges">
                  {r.depth === "昏景" && (
                    <span className="depth-badge" title="深層の遺物">
                      <Moon size={11} /> 昏景
                    </span>
                  )}
                  <button
                    className={`sell-btn${r.sell ? " active" : ""}`}
                    onClick={() => toggleSell(r.id)}
                    title={r.sell ? "売却フラグを解除" : "売却候補としてフラグを付ける"}
                  >
                    <Trash2 size={15} />
                  </button>
                  <button className="fav-btn" onClick={() => toggleFav(r.id)}>
                    <Star size={16} fill={r.fav ? "#D6B94A" : "none"} color={r.fav ? "#D6B94A" : "#5A5142"} />
                  </button>
                </div>
              </div>

              <div className="name-row">
                <h2 className="card-name" style={{ color: cs.fg }}>{r.name}</h2>
                {shopSourceOf(r) && <span className="shop-tag">店売り:{shopSourceOf(r)}</span>}
              </div>

              {editingId === r.id ? (
                <div className="edit-form">
                  <label className="edit-label">遺物名</label>
                  <input
                    className="edit-input name"
                    value={editDraft.name}
                    onChange={(e) => updateEditDraft("name", e.target.value)}
                  />
                  {[1, 2, 3].map((n) => (
                    <div className="edit-skill-block" key={n}>
                      <label className="edit-label">スキル{n}</label>
                      <input
                        className="edit-input"
                        placeholder={`スキル${n}（空欄可）`}
                        value={editDraft[`skill${n}`]}
                        onChange={(e) => updateEditDraft(`skill${n}`, e.target.value)}
                      />
                      <input
                        className="edit-input demerit"
                        placeholder="デメリット（あれば）"
                        value={editDraft[`demerit${n}`]}
                        onChange={(e) => updateEditDraft(`demerit${n}`, e.target.value)}
                      />
                    </div>
                  ))}
                  <label className="edit-label">メモ（note）</label>
                  <input
                    className="edit-input"
                    placeholder="メモ（空欄可）"
                    value={editDraft.note}
                    onChange={(e) => updateEditDraft("note", e.target.value)}
                  />
                  <div className="edit-actions">
                    <button className="data-btn" onClick={saveEdit}>保存</button>
                    <button className="data-btn secondary" onClick={cancelEdit}>キャンセル</button>
                    <button className="data-btn danger" onClick={() => deleteRelic(r.id)}>削除</button>
                  </div>
                </div>
              ) : (
                <>
                  <ul className="skill-list">
                    {r.skills.map((s, i) => {
                      const n = s.numeric;
                      const ns = n ? CATEGORY_STYLE[n.category] : null;
                      const pct = n ? getPercent(n.base, n.value, r.depth) : null;
                      const dn = s.demeritNumeric;
                      return (
                        <li key={i}>
                          <span className="skill-text">
                            {n ? n.base : s.text}
                            {n && n.value > 0 && (
                              <span
                                className="numeric-badge"
                                style={{ color: ns.fg, background: ns.bg }}
                                title={CATEGORY_LABEL[n.category]}
                              >
                                +{n.value}
                              </span>
                            )}
                          </span>
                          {n && pct && pct.text && pct.text !== "記載しない" && (
                            <div className="effect-amount-text" title={pct.note || undefined}>
                              {pct.text}
                              {pct.note && <span className="effect-amount-note-mark">※</span>}
                            </div>
                          )}
                          {(() => {
                            const reasons = protectionReasons.get(r.id);
                            if (!reasons) return null;
                            const skillBase = n ? n.base : s.text;
                            const hit = reasons.find((rr) => rr.base === skillBase);
                            if (!hit) return null;
                            return <div className="protection-note">※{hit.groupLabel}で保護あり</div>;
                          })()}
                          {s.demerit && (
                            <div className="demerit-text">
                              － {s.demerit}
                              {dn && <span className="demerit-badge">{dn.display}</span>}
                            </div>
                          )}
                          {(() => {
                            const text = n ? n.base : s.text;
                            const m = text.match(/^出撃時の武器の戦技を「(.+?)」にする$/);
                            if (!m) return null;
                            const available = GEKI_AVAILABLE[m[1]] || [];
                            return (
                              <div className="geki-available-row" title={`「${m[1]}」を使えるキャラ`}>
                                {CHALICE_ORDER.map((c) => (
                                  <span key={c} className={`geki-char${available.includes(c) ? " on" : ""}`}>{c[0]}</span>
                                ))}
                              </div>
                            );
                          })()}
                        </li>
                      );
                    })}
                  </ul>

                  {dominanceMap.has(r.id) && (() => {
                    const supersede = dominanceMap.get(r.id);
                    const fullOnes = supersede.filter((x) => x.type === "full");
                    const hasFull = fullOnes.length > 0;
                    // 完全上位互換に該当する場合は、完全支配の相手だけを見せる（部分支配の情報は混ぜない）
                    // 該当しない場合（その他上位互換のみ）は、部分支配の相手を見せる
                    const shownSource = hasFull ? fullOnes : supersede;
                    // 内容が同一のものは重複排除する（審査パネルと同じ考え方）
                    const seen = new Set();
                    const distinct = [];
                    shownSource.forEach((x) => {
                      const sig = x.skills.join("／");
                      if (seen.has(sig)) return;
                      seen.add(sig);
                      distinct.push(x);
                    });
                    const label = hasFull ? "完全上位互換あり。" : "上位互換あり（その他上位互換・精度に注意）";
                    const shown = distinct.slice(0, 2).map((x) => {
                      const skillsText = x.skills.join("／");
                      return x.type === "partial" ? `[${skillsText}]（部分）` : `[${skillsText}]`;
                    }).join("、");
                    const more = distinct.length - 2;
                    return (
                      <div className="dominance-badge">
                        ⚠ {label}：{shown}{more > 0 ? ` 他${more}件（内容の異なるもの）` : ""}
                      </div>
                    );
                  })()}

                  <div className="score-row" title="キャラ別の点数（最大120点）">
                    {RATING_CHARS.map((c, i) => {
                      const p = r.scores[i];
                      return (
                        <span
                          key={c}
                          className={`score-chip tier-${rankClassOf(p)}${scoreCharIndex === i ? " selected" : ""}`}
                          title={`${c}：${p}点`}
                        >
                          {c.slice(0, 1)}<b>{p}</b>
                        </span>
                      );
                    })}
                  </div>
                  {scoreCharIndex >= 0 && (() => {
                    const d = relicScoreDetail(r, scoreCharIndex);
                    return (
                      <div className="score-detail">
                        <div className="score-detail-title">{scoreChar}の内訳：{d.total}点</div>
                        {d.lines.map((ln, k) => (
                          <div className="score-detail-line" key={k}>
                            {ln.text}：{LEVEL_LABEL[ln.original]}{ln.lowered && ln.original !== "-" && ln.original !== "X" ? `→${LEVEL_LABEL[ln.level]}（最大tier未満）` : ""} {ln.pts > 0 ? `+${ln.pts}` : ln.pts < 0 ? `${ln.pts}` : "0"}
                            {ln.demerit && ln.demPts !== 0 ? `／デメリット「${ln.demerit}」×${ln.demPts}` : ""}
                          </div>
                        ))}
                        {d.raw < 0 && <div className="score-detail-line">合計がマイナスのため0点として扱います（{d.raw}）</div>}
                      </div>
                    );
                  })()}

                  {canAssign(r) && (
                    <button className="assign-btn" onClick={() => assignToBuild(r)}>
                      ビルド枠にセット
                    </button>
                  )}

                  <input
                    className="tag-input"
                    placeholder="メモを追加…（JSONのnote項目に保存されます）"
                    defaultValue={r.note || ""}
                    key={`${r.id}:${r.note}`}
                    onBlur={(e) => {
                      if (e.target.value !== (r.note || "")) updateNote(r.id, e.target.value);
                    }}
                  />

                  <div className="card-edit-row">
                    <button className="card-edit-btn" onClick={() => startEdit(r.id)}>編集</button>
                    <button className="card-edit-btn danger" onClick={() => deleteRelic(r.id)}>削除</button>
                    <button
                      className="card-edit-btn review"
                      onClick={() => { setReviewRelicId(isReviewing ? null : r.id); setReviewSkillIndex(0); }}
                    >
                      {isReviewing ? "審査を終了" : "この遺物を審査"}
                    </button>
                  </div>

                  {reviewStatus[r.id] && <div className={`review-status-badge ${reviewStatus[r.id]}`}>{REVIEW_LABELS[reviewStatus[r.id]]}（売却候補から除外中）</div>}

                  {isReviewing && reviewData && (
                    <div className="review-panel-inline">
                      {reviewData.isComplete ? (
                        <>
                          <div className="review-panel-skill">
                            この遺物は完全上位互換されています。個別スキルの確認は不要です。
                          </div>
                          <div className="chalice-note" style={{ marginBottom: 6 }}>
                            上回っている遺物（内容が異なるもの{reviewData.distinctDominators.length}件）：
                          </div>
                          <ul className="review-panel-list">
                            {reviewData.distinctDominators.map((d) => (
                              <li key={d.relic.id}>{d.relic.name}：{d.skillsText}</li>
                            ))}
                          </ul>
                        </>
                      ) : reviewData.otherSkills.length === 0 ? (
                        <div className="chalice-note">この遺物には審査対象のスキルがありません。</div>
                      ) : (
                        <>
                          <div className="review-panel-progress">
                            スキル {reviewData.idx + 1} / {reviewData.otherSkills.length} 件目を確認中
                          </div>
                          <div className="review-panel-skill">
                            対象：{reviewData.currentSkill.numeric ? reviewData.currentSkill.numeric.base : reviewData.currentSkill.text}
                            {reviewData.currentSkill.numeric && reviewData.currentSkill.numeric.value > 0 ? ` +${reviewData.currentSkill.numeric.value}` : ""}
                          </div>
                          {reviewData.currentSkill.demerit && (
                            <div className="review-demerit">デメリット：{reviewData.currentSkill.demerit}</div>
                          )}
                          {reviewData.alternatives.length > 0 ? (
                            <ul className="review-panel-list">
                              {reviewData.alternatives.map((alt) => (
                                <li key={alt.id}>
                                  {alt.name}：{alt.skills.map((s) => (s.numeric ? `${s.numeric.base}${s.numeric.value > 0 ? `+${s.numeric.value}` : ""}` : s.text) + (s.demerit ? `［デメリット：${s.demerit}］` : "")).join(" / ")}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="chalice-note">同じ色・深度で、同等以上のtierを持つ他の遺物は見つかりませんでした。この効果に関しては唯一無二の可能性があります。</div>
                          )}
                          <div className="card-edit-row">
                            {reviewData.idx > 0 && (
                              <button className="build-start-btn secondary" onClick={() => setReviewSkillIndex((v) => v - 1)}>
                                前のスキルへ
                              </button>
                            )}
                            {reviewData.idx < reviewData.otherSkills.length - 1 && (
                              <button className="build-start-btn" onClick={() => setReviewSkillIndex((v) => v + 1)}>
                                次のスキルへ
                              </button>
                            )}
                          </div>
                          {reviewData.idx >= reviewData.otherSkills.length - 1 && (
                            <div className="chalice-note">全スキルを確認しました。最終判断（お気に入り・売却フラグ・メモ）はご自身で行ってください。</div>
                          )}
                        </>
                      )}
                      <div className="review-reason-box">
                        <div className="review-reason-title">売却候補から外す理由</div>
                        <div className="review-reason-row">
                          {["notweak", "noalt", "unknown"].filter((code) => code !== "noalt" || protectionReasons.has(r.id) || reviewStatus[r.id] === "noalt").map((code) => (
                            <button key={code} className={`card-edit-btn review-reason-btn ${reviewStatus[r.id] === code ? "active" : ""}`} onClick={() => setRelicReviewStatus(r.id, code === "noalt" ? "noalt:" + (protectionReasons.get(r.id) || []).map((x) => x.base).join("|") : code)} title={REVIEW_DESC[code]}>
                              {REVIEW_LABELS[code]}
                              <span className="review-reason-desc">{REVIEW_DESC[code]}</span>
                            </button>
                          ))}
                        </div>
                        {reviewStatus[r.id] && (
                          <div className="card-edit-row" style={{ marginTop: 6 }}>
                            <button className="card-edit-btn" onClick={() => setRelicReviewStatus(r.id, null)}>未審査に戻す</button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </article>
          );
        })}
      </main>

      {visibleCount < filtered.length && (
        <div className="load-more-wrap">
          <button className="load-more" onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}>
            もっと見る（残り {(filtered.length - visibleCount).toLocaleString()} 件）
          </button>
        </div>
      )}

      {confirmDialog && (
        <div className="confirm-overlay" onClick={closeConfirm}>
          <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-message">{confirmDialog.message}</div>
            <div className="confirm-actions">
              <button className="data-btn danger" onClick={runConfirm}>実行する</button>
              <button className="data-btn secondary" onClick={closeConfirm}>キャンセル</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ビルド提案エンジンのUI
// 保存するのはルール（必須/重ね掛け/有ったら嬉しい/除外）のみ。キャラ・盃は提案の実行時に毎回選ぶ
function emptyReqDraft() {
  return { id: null, name: "", musts: [], stackable: null, nice: [], exclude: [] };
}

function DepthAwareSkillAdder({ MASTER_EFFECT_OPTIONS, onAdd, label, eligibleFilter, disabledValues, disabledCategories }) {
  const options = useMemo(() => {
    const filtered = eligibleFilter ? MASTER_EFFECT_OPTIONS.filter((o) => eligibleFilter(o.base, o.depthHint)) : MASTER_EFFECT_OPTIONS;
    return filtered.map((o) => ({
      value: o.value,
      label: o.count ? `${o.label}（所持${o.count}）` : `${o.label}（未所持）`,
      base: o.base,
      depthHint: o.depthHint,
    }));
  }, [MASTER_EFFECT_OPTIONS, eligibleFilter]);
  const disabledByValue = useMemo(() => {
    const set = new Set();
    options.forEach((o) => {
      // 選択済み判定はbase＋depthHintの組み合わせ単位（「最大HP上昇（通常）」と「（深層）」は別枠として独立に扱う）
      const key = o.depthHint ? `${o.base}#${o.depthHint}` : o.base;
      if (disabledValues && disabledValues.has(key)) { set.add(o.value); return; }
      if (disabledCategories && disabledCategories.size > 0) {
        const cat = weaponChangeCategory(o.base);
        if (cat && disabledCategories.has(cat)) set.add(o.value);
      }
    });
    return set;
  }, [options, disabledValues, disabledCategories]);
  return (
    <div className="filter-row" style={{ marginTop: 6, alignItems: "center" }}>
      <SearchableListbox
        options={options}
        placeholder={`${label}のスキルを検索…`}
        buttonLabel={`${label}を選ぶ`}
        disabledValues={disabledByValue}
        onSelect={(value) => {
          const opt = options.find((o) => o.value === value);
          if (!opt) return;
          onAdd({ skill: opt.base, depthHint: opt.depthHint });
        }}
      />
    </div>
  );
}

// ルール編集の一覧の1行：左に上下（常に同じ位置に表示、端は薄く表示して押しても何も起きない）、中央に名前（長ければ折り返す）、右に削除
function RuleListRow({ label, onUp, onDown, onDelete, showMove }) {
  const moveBtn = (text, fn, aria) => (
    <button className="card-edit-btn" aria-label={aria} style={{ minWidth: 40, minHeight: 40, padding: 0, opacity: fn ? 1 : 0.3 }} onClick={fn || undefined}>{text}</button>
  );
  return (
    <div className="ocr-sync-old-row" style={{ display: "grid", gridTemplateColumns: showMove ? "auto minmax(0, 1fr) auto" : "minmax(0, 1fr) auto", gap: 8, alignItems: "center" }}>
      {showMove && <span style={{ display: "flex", gap: 6 }}>{moveBtn("↑", onUp, "上へ")}{moveBtn("↓", onDown, "下へ")}</span>}
      <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{label}</span>
      <button className="card-edit-btn danger" style={{ minHeight: 40 }} onClick={onDelete}>削除</button>
    </div>
  );
}

// ビルド提案のルール編集フォーム（一覧・提案実行は「盃からビルドを組む」側の行に統合済み）
function RuleEditorInline({
  reqDraft, setReqDraft, buildRequirements, setBuildRequirementsPersist, setEditingReqId,
  MASTER_EFFECT_OPTIONS, DEMERIT_OPTIONS_BUILD, askConfirm, onSaved,
}) {
  const cancelEdit = () => { setReqDraft(null); setEditingReqId(null); };

  const saveReq = () => {
    if (!reqDraft.name.trim()) return;
    const withId = { ...reqDraft, id: reqDraft.id || genUuid(), tieLog: reqDraft.tieLog || [] };
    const exists = buildRequirements.some((r) => r.id === withId.id);
    const next = exists ? buildRequirements.map((r) => (r.id === withId.id ? withId : r)) : [...buildRequirements, withId];
    setBuildRequirementsPersist(next);
    setReqDraft(null);
    setEditingReqId(null);
    if (onSaved) onSaved(withId.id);
  };

  const deleteReq = () => {
    if (!reqDraft.id) { cancelEdit(); return; }
    askConfirm("このルールを削除します。よろしいですか？", () => {
      setBuildRequirementsPersist(buildRequirements.filter((r) => r.id !== reqDraft.id));
      setReqDraft(null);
      setEditingReqId(null);
    });
  };

  // 必須/重ね掛け/有ったら嬉しい/除外、4枠全体を通して同じ遺物効果名の二重登録を防ぐ
  // 選択済み判定はbase＋depthHintの組み合わせ単位（「最大HP上昇（通常）」と「（深層）」は独立に扱う）
  const itemKey = (item) => (item.depthHint ? `${item.skill}#${item.depthHint}` : item.skill);
  const disabled = new Set([
    ...reqDraft.musts.map(itemKey),
    ...(reqDraft.stackable ? [itemKey(reqDraft.stackable)] : []),
    ...reqDraft.nice.map(itemKey),
    ...reqDraft.exclude.map(itemKey),
  ]);
  // 戦技/魔術/祈祷/付加/探索は、左側優先で1つしか発動しないため、同じ枠を2つ以上登録できないようにする
  const disabledCats = new Set([
    ...reqDraft.musts.map((m) => m.skill),
    ...(reqDraft.stackable ? [reqDraft.stackable.skill] : []),
    ...reqDraft.nice.map((n) => n.skill),
    ...reqDraft.exclude.map((e) => e.skill),
  ].map((b) => weaponChangeCategory(b)).filter(Boolean));

  return (
    <div className="review-panel-inline">
      <div className="filter-row">
        <input className="paste-textarea" style={{ minHeight: "auto", flex: 1 }} placeholder="ビルド名"
          value={reqDraft.name} onChange={(e) => setReqDraft({ ...reqDraft, name: e.target.value })} />
      </div>

      <div className="review-panel-title" style={{ marginTop: 10 }}>必須（重ね掛け不可、複数選べます）</div>
      {reqDraft.musts.map((m, i) => (
        <RuleListRow key={i} label={`${m.skill}${m.depthHint ? `（${m.depthHint}）` : ""}`}
          onDelete={() => setReqDraft({ ...reqDraft, musts: reqDraft.musts.filter((_, j) => j !== i) })} />
      ))}
      <DepthAwareSkillAdder MASTER_EFFECT_OPTIONS={MASTER_EFFECT_OPTIONS} label="必須" eligibleFilter={isMustEligibleBase}
        disabledValues={disabled} disabledCategories={disabledCats} onAdd={(item) => setReqDraft({ ...reqDraft, musts: [...reqDraft.musts, item] })} />

      <div className="review-panel-title" style={{ marginTop: 10 }}>重ね掛け枠（1種類のみ、あるだけ積む対象）</div>
      {reqDraft.stackable ? (
        <RuleListRow label={`${reqDraft.stackable.skill}${reqDraft.stackable.depthHint ? `（${reqDraft.stackable.depthHint}）` : ""}`}
          onDelete={() => setReqDraft({ ...reqDraft, stackable: null })} />
      ) : (
        <DepthAwareSkillAdder MASTER_EFFECT_OPTIONS={MASTER_EFFECT_OPTIONS} label="重ね掛け" eligibleFilter={isStackableEligibleBase}
          disabledValues={disabled} disabledCategories={disabledCats} onAdd={(item) => setReqDraft({ ...reqDraft, stackable: item })} />
      )}

      <div className="review-panel-title" style={{ marginTop: 10 }}>有ったら嬉しい（上から優先されます）</div>
      {reqDraft.nice.map((n, i) => (
        <RuleListRow key={i} showMove label={`#${i + 1} ${n.skill}${n.depthHint ? `（${n.depthHint}）` : ""}`}
          onUp={i > 0 ? () => { const arr = [...reqDraft.nice]; [arr[i-1], arr[i]] = [arr[i], arr[i-1]]; setReqDraft({ ...reqDraft, nice: arr }); } : null}
          onDown={i < reqDraft.nice.length - 1 ? () => { const arr = [...reqDraft.nice]; [arr[i+1], arr[i]] = [arr[i], arr[i+1]]; setReqDraft({ ...reqDraft, nice: arr }); } : null}
          onDelete={() => setReqDraft({ ...reqDraft, nice: reqDraft.nice.filter((_, j) => j !== i) })} />
      ))}
      <DepthAwareSkillAdder MASTER_EFFECT_OPTIONS={MASTER_EFFECT_OPTIONS} label="有ったら嬉しい"
        disabledValues={disabled} disabledCategories={disabledCats} onAdd={(item) => setReqDraft({ ...reqDraft, nice: [...reqDraft.nice, item] })} />

      <div className="review-panel-title" style={{ marginTop: 10 }}>除外条件（該当するデメリットを持つ遺物を丸ごと対象外にします）</div>
      {reqDraft.exclude.map((ex, i) => (
        <RuleListRow key={i} label={`${ex.skill}${ex.depthHint ? `（${ex.depthHint}）` : ""}`}
          onDelete={() => setReqDraft({ ...reqDraft, exclude: reqDraft.exclude.filter((_, j) => j !== i) })} />
      ))}
      <DepthAwareSkillAdder MASTER_EFFECT_OPTIONS={DEMERIT_OPTIONS_BUILD} label="除外"
        disabledValues={disabled} disabledCategories={disabledCats}
        onAdd={(item) => setReqDraft({ ...reqDraft, exclude: [...reqDraft.exclude, item] })} />

      <div className="card-edit-row" style={{ marginTop: 12 }}>
        <button className="data-btn" onClick={saveReq} disabled={!reqDraft.name.trim()}>保存</button>
        <button className="data-btn secondary" onClick={cancelEdit}>キャンセル</button>
        {reqDraft.id && <button className="card-edit-btn danger" onClick={deleteReq}>削除</button>}
      </div>
    </div>
  );
}

// 描画中に予期しないエラーが起きても、画面が真っ白になったまま固まるのではなく、
// エラー内容とリロード導線を見せる（データ自体は各操作のたびに保存済みなので失われない）
class RelicVaultErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("RelicVault rendering error:", error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: "100vh", background: "#16130F", color: "#E8DFC9",
          fontFamily: "'Zen Kaku Gothic New', sans-serif", padding: "24px",
          display: "flex", flexDirection: "column", gap: "12px", alignItems: "flex-start",
        }}>
          <div style={{ fontSize: "16px", fontWeight: 700 }}>画面の表示中にエラーが発生しました</div>
          <div style={{ fontSize: "12.5px", color: "#B7AD94", maxWidth: "600px" }}>
            データはこれまでの操作のたびに保存されているため、失われていません。ページを再読み込みしてください。
          </div>
          <div style={{ fontSize: "11px", color: "#6E6350", maxWidth: "600px", wordBreak: "break-word" }}>
            {String(this.state.error && this.state.error.message)}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              fontFamily: "'Zen Kaku Gothic New', sans-serif", fontSize: "13px",
              background: "rgba(185,151,74,0.12)", border: "1px solid #B9974A", color: "#EFE6CC",
              padding: "8px 16px", borderRadius: "6px", cursor: "pointer",
            }}
          >
            ページを再読み込み
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function RelicVault() {
  return (
    <RelicVaultErrorBoundary>
      <RelicVaultInner />
    </RelicVaultErrorBoundary>
  );
}

const GLOBAL_CSS = `
.vault-root {
  min-height: 100%;
  background: #16130F;
  background-image: radial-gradient(circle at 20% 0%, rgba(185,151,74,0.06), transparent 40%);
  color: #E8DFC9;
  font-family: 'Noto Serif JP', serif;
  padding: 28px 16px 60px;
  box-sizing: border-box;
}
.vault-header { text-align: center; margin-bottom: 22px; }
.eyebrow {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  letter-spacing: 0.22em;
  color: #8C7F68;
  margin-bottom: 6px;
}
.vault-header h1 {
  font-family: 'Shippori Mincho', serif;
  font-weight: 800;
  font-size: 34px;
  margin: 0;
  letter-spacing: 0.08em;
  color: #EFE6CC;
  text-shadow: 0 0 24px rgba(185,151,74,0.25);
}
.count-line {
  margin-top: 8px;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 13px;
  color: #B9974A;
}
.count-total { color: #6E6350; }

.filter-bar {
  max-width: 880px;
  margin: 0 auto 28px;
  border: 1px solid #3A322A;
  border-radius: 10px;
  padding: 14px 16px;
  background: rgba(33,28,22,0.6);
}
.filter-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.filter-row:last-of-type { margin-bottom: 0; }
.filter-label {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  color: #6E6350;
  width: 52px;
  flex-shrink: 0;
}
.chip {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12.5px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid #3A322A;
  background: transparent;
  cursor: pointer;
  transition: all 0.15s ease;
  line-height: 1.4;
}
.chip:hover { border-color: #B9974A; }

.search-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  border-top: 1px solid #2B241C;
  padding-top: 12px;
  position: relative;
}

.chalice-bar {
  max-width: 880px;
  margin: 0 auto 18px;
  border: 1px solid #3A322A;
  border-radius: 10px;
  padding: 14px 16px;
  background: rgba(33,28,22,0.4);
}
.panel-title {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12.5px;
  color: #B9974A;
  letter-spacing: 0.04em;
  margin-bottom: 10px;
}
.build-toggle-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12.5px;
  color: #B9974A;
  letter-spacing: 0.04em;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
}
.select-input {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12.5px;
  background: #14100C;
  color: #E8DFC9;
  border: 1px solid #3A322A;
  border-radius: 6px;
  padding: 6px 8px;
  outline: none;
  max-width: 100%;
}
.select-input:disabled { color: #4A4636; }
.select-input.sell-candidate-select {
  border-color: #3A322A;
  max-width: 100%;
}
.select-input.sell-candidate-select.active {
  border-color: #B4553A;
  color: #F0D8D2;
}
.number-input {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12.5px;
  background: #14100C;
  color: #E8DFC9;
  border: 1px solid #3A322A;
  border-radius: 6px;
  padding: 6px 8px;
  width: 56px;
  outline: none;
}
.number-stepper {
  display: inline-flex;
  align-items: stretch;
  border: 1px solid #3A322A;
  border-radius: 6px;
  overflow: hidden;
}
.stepper-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 15px;
  line-height: 1;
  background: #1B1712;
  color: #B9974A;
  border: none;
  width: 32px;
  cursor: pointer;
  touch-action: manipulation;
}
.stepper-btn:active { background: rgba(185,151,74,0.18); }
.stepper-input {
  border: none;
  border-left: 1px solid #3A322A;
  border-right: 1px solid #3A322A;
  border-radius: 0;
  width: 52px;
  text-align: center;
  -moz-appearance: textfield;
}
.stepper-input::-webkit-outer-spin-button,
.stepper-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.chalice-info {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #8FC49A;
  margin-top: 8px;
}
.chalice-note {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  color: #59503F;
  margin-top: 8px;
  line-height: 1.5;
}
.build-start-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  background: rgba(185,151,74,0.12);
  border: 1px solid #B9974A;
  color: #EFE6CC;
  padding: 7px 14px;
  border-radius: 6px;
  cursor: pointer;
  margin-top: 10px;
}
.build-start-btn.secondary {
  background: transparent;
  border-color: #3A322A;
  color: #8C7F68;
  margin-right: 8px;
}
.build-panel {
  margin-top: 14px;
  border-top: 1px solid #2B241C;
  padding-top: 12px;
}
.build-title {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12.5px;
  color: #EFE6CC;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.build-clear-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  background: transparent;
  border: 1px solid #3A322A;
  color: #8C7F68;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.build-clear-btn.danger { border-color: #B4553A; color: #D98F8F; }
.build-list-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.build-tab {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  background: rgba(185,151,74,0.06);
  border: 1px solid #3A322A;
  color: #B9AD91;
  padding: 6px 12px;
  border-radius: 999px;
  cursor: pointer;
}
.build-tab.active {
  background: rgba(185,151,74,0.20);
  border-color: #B9974A;
  color: #EFE6CC;
}
.build-tab.new {
  border-style: dashed;
  color: #8C7F68;
}
.build-tab.proposal {
  border-color: #7FA9C9;
  color: #7FA9C9;
}
.build-tab.proposal.active {
  background: rgba(127,169,201,0.20);
  border-color: #7FA9C9;
  color: #EFE6CC;
}
.build-name-input {
  background: transparent;
  border: none;
  border-bottom: 1px solid #3A322A;
  color: #EFE6CC;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 13px;
  font-weight: 700;
  padding: 2px 4px;
  outline: none;
  flex: 1;
  min-width: 100px;
}
.build-name-input:focus { border-color: #B9974A; }
.build-title-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}
.auto-fill-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 8px;
}
.auto-fill-row .build-start-btn {
  margin-top: 0;
}
.auto-fill-row .build-start-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.build-slots {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 10px;
}
.build-slot {
  border: 1px dashed #3A322A;
  border-radius: 8px;
  padding: 10px 12px;
  background: #14100C;
  min-height: 84px;
}
.build-slot-color {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  margin-bottom: 6px;
  letter-spacing: 0.04em;
}
.build-slot-name {
  font-family: 'Shippori Mincho', serif;
  font-weight: 800;
  font-size: 14px;
  margin-bottom: 4px;
}
.build-slot-skills {
  list-style: none;
  margin: 0 0 6px;
  padding: 0;
}
.build-slot-skills li {
  font-size: 11.5px;
  color: #B7AD94;
  line-height: 1.5;
}
.build-slot-skills li.skill-inactive {
  color: #5A5142;
  opacity: 0.6;
}
.skill-inactive-mark {
  color: #8C6A4A;
  font-size: 10.5px;
}
.build-slot-empty {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  color: #45402F;
}
.build-slot-remove {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  background: transparent;
  border: 1px solid #3A322A;
  color: #A85C4E;
  padding: 3px 9px;
  border-radius: 999px;
  cursor: pointer;
  margin-top: 2px;
}
.dup-badge {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 9.5px;
  font-weight: 700;
  color: #F0D8D2;
  background: #B4553A;
  border-radius: 999px;
  padding: 1px 7px;
  margin-left: 6px;
  vertical-align: 2px;
}
.build-warning {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #F0D8D2;
  background: rgba(180,85,58,0.18);
  border: 1px solid #B4553A;
  border-radius: 6px;
  padding: 8px 10px;
  margin-bottom: 10px;
  line-height: 1.5;
}
.build-summary {
  margin-top: 14px;
  border-top: 1px solid #2B241C;
  padding-top: 12px;
}
.build-summary-title {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  color: #B9974A;
  margin-bottom: 8px;
}
.build-summary-title.conditional {
  margin-top: 14px;
  color: #B389D9;
}
.build-summary-title.duration {
  margin-top: 14px;
  color: #7FB4D9;
}
.build-summary-empty {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #6E6350;
}
.build-summary-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.build-summary-list li {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  line-height: 1.7;
}
.build-summary-list li.buff { color: #8FC49A; }
.build-summary-list li.demerit { color: #D98F8F; }
.build-summary-list li.conditional { color: #D6B87A; }
.build-summary-list li.duration { color: #7FB4D9; }
.build-summary-detail {
  font-size: 10.5px;
  color: #6E6350;
  margin-left: 6px;
}
.build-summary-condition {
  display: block;
  font-size: 10.5px;
  color: #8A8067;
  margin-bottom: 1px;
}
.build-summary-note {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10px;
  color: #59503F;
  margin-top: 8px;
  line-height: 1.5;
}
.chalice-swatch-wrap {
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  margin-right: 8px;
  vertical-align: middle;
}
.chalice-swatch {
  display: inline-flex;
  gap: 3px;
}
.chalice-swatch.deep {
  padding-left: 2px;
  position: relative;
}
.chalice-swatch.deep::before {
  content: "";
  position: absolute;
  left: -3px;
  top: 0;
  bottom: 0;
  width: 1px;
  background: #3A322A;
}
.chalice-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  box-shadow: 0 0 0 1px rgba(0,0,0,0.35);
}
.chalice-swatch.deep .chalice-dot {
  box-shadow: 0 0 0 1px rgba(139,126,200,0.7);
}
.searchable-listbox {
  position: relative;
  display: inline-block;
}
.searchable-listbox-menu {
  position: absolute;
  z-index: 25;
  top: calc(100% + 4px);
  left: 0;
  width: 320px;
  max-width: 80vw;
  background: #1B1712;
  border: 1px solid #3A322A;
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}
.searchable-listbox-input {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 6px;
}
.searchable-listbox-list {
  max-height: 280px;
  overflow-y: auto;
}
.searchable-listbox-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: transparent;
  border: none;
  color: #E8DFC9;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  padding: 7px 8px;
  border-radius: 5px;
  cursor: pointer;
  text-align: left;
}
.searchable-listbox-item:hover { background: rgba(185,151,74,0.12); }
.searchable-listbox-item.disabled {
  color: #5A5142;
  cursor: default;
}
.searchable-listbox-item.disabled:hover { background: transparent; }
.searchable-listbox-selected-tag {
  font-size: 10px;
  color: #8C7F68;
  margin-left: 8px;
  border: 1px solid #4A4636;
  border-radius: 4px;
  padding: 1px 5px;
}
.searchable-listbox-count {
  font-size: 10px;
  color: #6E6350;
  margin-left: 8px;
}
.searchable-listbox-empty {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #6E6350;
  padding: 10px;
  text-align: center;
}
.effect-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  background: rgba(185,151,74,0.14);
  border: 1px solid #B9974A;
  color: #EFE6CC;
  padding: 5px 6px 5px 10px;
  border-radius: 999px;
}
.effect-chip button {
  background: transparent;
  border: none;
  color: #B9974A;
  cursor: pointer;
  font-size: 13px;
  line-height: 1;
  padding: 0 2px;
}
.dominance-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  color: #F0D8D2;
  background: rgba(180,85,58,0.22);
  border: 1px solid #B4553A;
  border-radius: 6px;
  padding: 6px 8px;
  margin-top: 8px;
  line-height: 1.5;
}
.chalice-listbox {
  position: relative;
  min-width: 200px;
}
.chalice-listbox.disabled { opacity: 0.5; }
.chalice-listbox-btn {
  width: 100%;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12.5px;
  background: #14100C;
  color: #E8DFC9;
  border: 1px solid #3A322A;
  border-radius: 6px;
  padding: 6px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.chalice-listbox-btn .placeholder { color: #6E6350; }
.chalice-listbox-caret { color: #6E6350; font-size: 10px; margin-left: 8px; }
.chalice-listbox-menu {
  position: absolute;
  z-index: 20;
  top: calc(100% + 4px);
  left: 0;
  min-width: 100%;
  max-height: 260px;
  overflow-y: auto;
  background: #1B1712;
  border: 1px solid #3A322A;
  border-radius: 8px;
  padding: 4px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
}
.chalice-listbox-item {
  width: 100%;
  display: flex;
  align-items: center;
  background: transparent;
  border: none;
  color: #E8DFC9;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  padding: 7px 8px;
  border-radius: 5px;
  cursor: pointer;
  text-align: left;
  white-space: nowrap;
}
.chalice-listbox-item:hover { background: rgba(185,151,74,0.12); }
.chalice-listbox-item.active { background: rgba(185,151,74,0.2); color: #EFE6CC; }
.data-panel {
  margin: 0 0 16px;
  border: 1px solid #2B241C;
  border-radius: 10px;
  padding: 14px 16px;
  background: #1B1712;
}
.data-panel-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}
.importance-search-input {
  flex: 1;
  min-width: 160px;
  background: #14100C;
  border: 1px solid #2E2820;
  border-radius: 5px;
  padding: 7px 10px;
  font-size: 12px;
  color: #B9974A;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  outline: none;
}
.importance-search-input:focus { border-color: #B9974A; }
.importance-adjust-list {
  margin-top: 12px;
  max-height: 420px;
  overflow-y: auto;
  border: 1px solid #2B241C;
  border-radius: 8px;
}
.importance-adjust-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 12px;
  border-bottom: 1px solid #241F18;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
}
.importance-adjust-row:last-child { border-bottom: none; }
.importance-adjust-name {
  flex: 1;
  color: #D8CBB0;
}
.importance-adjust-original {
  color: #5A5142;
  font-size: 10.5px;
  white-space: nowrap;
}
.importance-adjust-input {
  width: 50px;
  background: #14100C;
  border: 1px solid #2E2820;
  border-radius: 5px;
  padding: 4px 6px;
  font-size: 12px;
  color: #B9974A;
  text-align: center;
  outline: none;
}
.importance-adjust-input:focus { border-color: #B9974A; }
.importance-adjust-reset {
  background: none;
  border: 1px solid #2E2820;
  border-radius: 5px;
  color: #8A8067;
  font-size: 10.5px;
  padding: 4px 8px;
  cursor: pointer;
  white-space: nowrap;
  font-family: 'Zen Kaku Gothic New', sans-serif;
}
.importance-adjust-reset:hover { border-color: #B9974A; color: #B9974A; }
.data-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  background: rgba(185,151,74,0.10);
  border: 1px solid #B9974A;
  color: #EFE6CC;
  padding: 7px 12px;
  border-radius: 6px;
  cursor: pointer;
}
.data-btn.secondary {
  background: transparent;
  border-color: #3A322A;
  color: #B7AD94;
}
.file-label-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.paste-import-box {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ocr-sync-review {
  margin-top: 10px;
  padding: 12px 14px;
  border-radius: 8px;
  background: rgba(185,151,74,0.08);
  border: 1px solid rgba(185,151,74,0.4);
}
.ocr-sync-summary {
  list-style: none;
  margin: 8px 0;
  padding: 0;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  color: #B7AD94;
}
.ocr-sync-summary li {
  line-height: 1.8;
}
.ocr-sync-summary li.ocr-sync-summary-gap {
  margin-top: 8px;
}
.ocr-sync-group {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  background: rgba(0,0,0,0.15);
}
.ocr-sync-group-content {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #C9BFA5;
  line-height: 1.6;
  margin-bottom: 4px;
}
.ocr-sync-old-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #B7AD94;
  padding: 4px 0;
}
.ocr-sync-vanish-row {
  display: block;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  color: #B7AD94;
  padding: 4px 0;
}
.paste-textarea {
  width: 100%;
  box-sizing: border-box;
  min-height: 100px;
  background: #0F0C09;
  border: 1px solid #3A322A;
  color: #E8DFC9;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  padding: 8px;
  border-radius: 6px;
  resize: vertical;
}
.data-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.data-btn.danger {
  border-color: #B4553A;
  color: #E0A99A;
}
.data-btn.danger:hover {
  background: rgba(180,85,58,0.14);
}
.visually-hidden-file {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.data-msg {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #8FC49A;
  margin-top: 8px;
}
.data-err {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  color: #D98F8F;
  margin-top: 8px;
}
.data-toggle-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  background: transparent;
  border: 1px solid #3A322A;
  color: #8C7F68;
  padding: 5px 12px;
  border-radius: 999px;
  cursor: pointer;
  margin: 6px auto 0;
  display: block;
}
.assign-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  background: rgba(185,151,74,0.12);
  border: 1px solid #B9974A;
  color: #EFE6CC;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 8px;
}
.search-icon { color: #6E6350; flex-shrink: 0; }
.search-input {
  flex: 1 1 160px;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: #E8DFC9;
  font-family: 'Noto Serif JP', serif;
  font-size: 14px;
}
.search-input::placeholder { color: #59503F; }
.clear-btn {
  background: transparent;
  border: none;
  color: #6E6350;
  font-size: 16px;
  cursor: pointer;
}

.card-grid {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}
.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  color: #6E6350;
  padding: 40px 0;
  font-size: 14px;
}
.card {
  background: #1C1712;
  border: 1px solid #2E2820;
  border-radius: 8px;
  padding: 14px 16px 34px;
  display: flex;
  flex-direction: column;
  position: relative;
  content-visibility: auto; /* 画面の外にあるカードは描画を省いて軽くする */
  contain-intrinsic-block-size: auto 430px; /* 省いている間のおおよその高さ（高さだけ指定。幅は触らない） */
}
.card.ghost-card {
  background: #EFE8D8;
  border: 1px solid #D9CFB4;
  padding: 14px 16px 18px;
}
.card.ghost-card .card-name {
  filter: brightness(0.7);
}
.card.ghost-card .skill-text {
  color: #4A4030;
}
.ghost-card-badge {
  display: inline-block;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  color: #6E6350;
  background: rgba(0,0,0,0.08);
  border: 1px solid #B9AD91;
  border-radius: 5px;
  padding: 2px 8px;
  margin-bottom: 8px;
  align-self: flex-start;
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.dots { font-size: 10px; letter-spacing: 2px; }
.badges { display: flex; align-items: center; gap: 8px; }
.name-row { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 8px; margin: 0 0 10px; }
.name-row .card-name { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.shop-tag {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10px;
  color: #8A7A55;
  border: 1px solid #B9AD91;
  border-radius: 4px;
  padding: 0 6px;
  white-space: nowrap;
  line-height: 1.5;
  margin-left: auto; /* 名前の右端に寄せる（狭くて入らない時は次の行に折り返す） */
  align-self: center;
}

.depth-badge {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  color: #9C8FD0;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  background: rgba(139,126,200,0.12);
  padding: 2px 7px;
  border-radius: 999px;
}
.fav-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px;
  display: flex;
}
.sell-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px;
  display: flex;
  color: #5A5142;
}
.sell-btn:hover { color: #D98F8F; }
.sell-btn.active { color: #D98F8F; }
.card.sell-flagged {
  opacity: 0.55;
}
.card-name {
  font-family: 'Shippori Mincho', serif;
  font-weight: 800;
  font-size: 17px;
  margin: 0 0 10px;
  letter-spacing: 0.03em;
}
.edit-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}
.edit-label {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10px;
  color: #8C7F68;
  margin-top: 4px;
}
.edit-input {
  width: 100%;
  box-sizing: border-box;
  background: #0F0C09;
  border: 1px solid #3A322A;
  color: #E8DFC9;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  padding: 6px 8px;
  border-radius: 5px;
}
.edit-input.name {
  font-family: 'Shippori Mincho', serif;
  font-weight: 700;
  font-size: 14px;
  color: #EFE6CC;
}
.edit-input.demerit {
  color: #D98F8F;
  margin-top: 4px;
}
.edit-skill-block {
  border-top: 1px solid #2B241C;
  padding-top: 6px;
}
.edit-actions {
  display: flex;
  gap: 6px;
  margin-top: 10px;
}
.card-edit-row {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}
.card-edit-btn {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  background: transparent;
  border: 1px solid #3A322A;
  color: #8C7F68;
  padding: 5px 10px;
  border-radius: 5px;
  cursor: pointer;
}
.card-edit-btn.danger {
  border-color: #6B3A2E;
  color: #C08A7D;
}
.card-edit-btn.danger:hover {
  background: rgba(180,85,58,0.14);
}
.card-edit-btn.review {
  border-color: #7FA9C9;
  color: #7FA9C9;
}
.review-step-hint {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  color: #7FA9C9;
  margin-top: 8px;
}
/* 審査中のカードは、内容が読みやすいようグリッドの横幅いっぱいに広げる（通常のブロック要素として展開するだけで、
   固定位置や画面切り替えを使わないため、スマホのビューポート挙動に左右されにくい） */
.card.reviewing {
  grid-column: 1 / -1;
}
.review-panel-inline {
  margin-top: 10px;
  padding: 12px 14px;
  border-radius: 8px;
  background: rgba(185,151,74,0.08);
  border: 1px solid rgba(185,151,74,0.4);
}
.review-status-badge {
  display: inline-block;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  border-radius: 6px;
  padding: 4px 8px;
  margin-top: 6px;
}
.review-status-badge.unknown {
  color: #F5E9CC;
  background: rgba(214,184,122,0.20);
  border: 1px solid #D6B87A;
}
.review-status-badge.notweak {
  color: #DCF0DE;
  background: rgba(143,196,154,0.20);
  border: 1px solid #8FC49A;
}
.review-status-badge.noalt {
  color: #DCE9F5;
  background: rgba(127,169,201,0.20);
  border: 1px solid #7FA9C9;
}
.review-reason-box { margin-top: 10px; }
.review-reason-title { font-size: 11px; color: #A89C80; margin-bottom: 4px; }
.review-reason-row { display: flex; gap: 6px; flex-wrap: wrap; }
.review-reason-btn { flex: 1 1 130px; display: flex; flex-direction: column; align-items: flex-start; text-align: left; gap: 2px; padding: 8px 10px; }
.review-reason-btn.active { border-color: #D6B87A; color: #F5E9CC; }
.review-reason-desc { font-size: 10px; color: #8A7F66; font-weight: 400; }
.auto-release-note {
  grid-column: 1 / -1;
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  font-size: 12px; color: #DCE9F5; background: rgba(127,169,201,0.14);
  border: 1px solid #7FA9C9; border-radius: 8px; padding: 8px 12px;
}
.review-panel-progress {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  color: #8C7F68;
  margin-bottom: 4px;
}
.review-panel-skill {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 13px;
  color: #EFE6CC;
  margin-bottom: 8px;
}
.review-panel-list {
  list-style: none;
  margin: 0 0 10px;
  padding: 0;
}
.review-panel-list li {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 12px;
  color: #B7AD94;
  line-height: 1.7;
  padding: 4px 0;
  border-bottom: 1px solid rgba(185,151,74,0.15);
}
.skill-list {
  list-style: none;
  margin: 0 0 10px;
  padding: 0;
  flex: 1;
}
.skill-list li {
  font-size: 13.5px;
  line-height: 1.55;
  padding: 7px 0;
  border-top: 1px solid #262019;
}
.skill-list li:first-child { border-top: none; }
.skill-text { color: #D8CDB2; }
.numeric-badge {
  display: inline-block;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-weight: 700;
  font-size: 11.5px;
  padding: 1px 7px;
  border-radius: 999px;
  margin-left: 6px;
  vertical-align: 1px;
}
.demerit-text {
  color: #A85C4E;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11.5px;
  margin-top: 3px;
}
.demerit-badge {
  display: inline-block;
  font-weight: 700;
  margin-left: 6px;
  color: #C97A6A;
}
.geki-available-row {
  display: flex;
  gap: 3px;
  margin: 3px 0 6px;
  opacity: 0.75;
}
.geki-char {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 9.5px;
  width: 15px;
  height: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  color: #4A4636;
  background: rgba(90,81,66,0.10);
}
.geki-char.on {
  color: #9C9178;
  background: rgba(185,151,74,0.14);
}
.range-text {
  color: #6E6350;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  margin-top: 2px;
}
.effect-amount-text {
  color: #8FB5A8;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  margin-top: 2px;
  line-height: 1.4;
}
.effect-condition-label {
  color: #C99A5C;
}
.effect-amount-sep {
  color: #45402F;
}
.effect-amount-value {
  color: #8FB5A8;
}
.effect-amount-note-mark {
  color: #B9974A;
  margin-left: 3px;
  cursor: help;
}
.protection-note {
  color: #7FA9C9;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 10.5px;
  margin-top: 1px;
}
.tag-input {
  background: #14100C;
  border: 1px solid #2E2820;
  border-radius: 5px;
  padding: 6px 9px;
  font-size: 12px;
  color: #B9974A;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  outline: none;
}
.tag-input:focus { border-color: #B9974A; }
.tag-input::placeholder { color: #45402F; }

.importance-range-input {
  width: 64px;
  background: #14100C;
  border: 1px solid #2E2820;
  border-radius: 5px;
  padding: 6px 8px;
  font-size: 12px;
  color: #B9974A;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  outline: none;
}
.importance-range-input:focus { border-color: #B9974A; }
.importance-range-input::placeholder { color: #45402F; }
.importance-range-sep { color: #6E6350; font-size: 12px; }
.importance-range-clear {
  background: none;
  border: 1px solid #2E2820;
  border-radius: 5px;
  color: #8A8067;
  font-size: 11px;
  padding: 5px 9px;
  cursor: pointer;
  font-family: 'Zen Kaku Gothic New', sans-serif;
}
.importance-range-clear:hover { border-color: #B9974A; color: #B9974A; }

.score-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin: 8px 0 4px; }
.score-chip {
  display: flex; align-items: baseline; justify-content: center; gap: 3px;
  padding: 1px 2px; border-radius: 4px; font-size: 11px; min-width: 0;
  border: 1px solid #3A3526; color: #8A7F66; background: transparent;
}
.score-chip b { font-weight: 600; font-size: 12px; }
/* 点数チップの色（ゲームの武器の色の並び：金＞紫＞青＞白） */
.score-chip.tier-ex { border-color: #B09450; color: #2A2010; background: linear-gradient(135deg, #C9B070 0%, #A58238 50%, #7A5F28 100%); }
.score-chip.tier-ex b { color: #211909; font-weight: 700; }
.score-chip.tier-gold { border-color: rgba(190,160,90,0.6); color: #B09760; background: rgba(190,160,90,0.08); }
.score-chip.tier-gold b { color: #CDB475; }
.score-chip.tier-purple { border-color: rgba(155,135,200,0.55); color: #9A8FBA; background: rgba(135,115,190,0.16); }
.score-chip.tier-purple b { color: #BDB2DD; }
.score-chip.tier-blue { border-color: rgba(105,150,200,0.5); color: #7F9BB8; background: rgba(85,130,185,0.14); }
.score-chip.tier-blue b { color: #9FBEDD; }
.score-chip.tier-white { border-color: rgba(170,166,156,0.3); color: #8A867B; background: rgba(180,176,166,0.04); }
.score-chip.tier-white b { color: #AEAA9E; }
.score-chip.tier-plain { border-color: #2F2B1F; color: #6F6550; background: transparent; }
.score-chip.tier-plain b { color: #8F856C; }
.score-chip.tier-zero { border-color: #221E15; color: #3A3328; background: transparent; }
.score-chip.tier-zero b { color: #3A3328; }
.suggest-box { display: none; max-height: 150px; overflow-y: auto; margin-top: 8px; padding: 4px 6px; border: 1px solid #3A3526; border-radius: 8px; background: rgba(0,0,0,0.18); }
.search-row:focus-within + .suggest-box, .suggest-box.has-token { display: block; }
.suggest-box .suggest-row { margin-top: 4px; }
.suggest-chip small { margin-left: 4px; font-size: 10px; color: #8A7F66; }
.suggest-chip.memo { color: #B3A77F; }
.mode-toggle { flex-shrink: 0; white-space: nowrap; display: inline-flex; border: 1px solid #4F4A38; border-radius: 8px; overflow: hidden; }
.mode-toggle button { background: transparent; color: #8A7F66; border: none; padding: 5px 10px; font-size: 12px; cursor: pointer; font-family: 'Zen Kaku Gothic New', sans-serif; }
.mode-toggle button.on { background: rgba(185,151,74,0.22); color: #F2D27A; }
.score-band { margin: 8px 0; padding: 8px; border: 1px solid #3A3526; border-radius: 8px; }
.score-band-summary { display: block; font-size: 15px; color: #F2D27A; font-weight: 600; margin-bottom: 2px; }
.score-band-title { display: block; font-size: 11px; color: #8A7F66; margin-bottom: 6px; }
.score-band-cells { display: flex; flex-wrap: wrap; gap: 4px; }
.band-cell { display: flex; flex-direction: column; align-items: center; min-width: 48px; padding: 3px 6px; border: 1px solid #3A3526; border-radius: 6px; background: transparent; color: #8A7F66; cursor: pointer; font-size: 11px; font-family: 'Zen Kaku Gothic New', sans-serif; }
.band-cell b { font-size: 14px; color: #D8B964; font-weight: 600; }
.band-cell.in { border-color: #B9974A; background: rgba(185,151,74,0.14); }
.band-cell.active { outline: 2px solid #D6B94A; outline-offset: 1px; }
.suggest-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
.suggest-label { font-size: 11px; color: #8A7F66; }
.suggest-chip {
  border: 1px solid #4F4A38; background: transparent; color: #D8B964; border-radius: 12px;
  padding: 2px 9px; font-size: 12px; cursor: pointer; font-family: 'Zen Kaku Gothic New', sans-serif;
}
.suggest-chip:hover { border-color: #B9974A; background: rgba(185,151,74,0.12); }
.suggest-more { font-size: 11px; color: #8A7F66; }
.review-demerit { font-size: 12px; color: #C98A7A; margin: 2px 0 6px; font-family: 'Zen Kaku Gothic New', sans-serif; }
.data-group-title { font-size: 12px; color: #B9974A; margin: 12px 0 4px; letter-spacing: 0.04em; }
.score-chip.selected { outline: 2px solid #D6B94A; outline-offset: 1px; }
.score-detail { margin: 4px 0 6px; padding: 6px 8px; border-left: 2px solid #B9974A; background: rgba(185,151,74,0.06); font-size: 11.5px; color: #B3A77F; }
.score-detail-title { color: #D8B964; margin-bottom: 2px; }
.score-detail-line { line-height: 1.5; }
.importance-badge {
  position: absolute;
  bottom: 10px;
  right: 12px;
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 11px;
  color: #8A8067;
  background: #14100C;
  border: 1px solid #2E2820;
  border-radius: 5px;
  padding: 2px 7px;
}


.load-more-wrap { text-align: center; margin-top: 26px; }
.load-more {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  background: transparent;
  border: 1px solid #B9974A;
  color: #B9974A;
  padding: 10px 22px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 13px;
  letter-spacing: 0.05em;
}
.load-more:hover { background: rgba(185,151,74,0.1); }

.confirm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}
.confirm-box {
  background: #1B1712;
  border: 1px solid #3A322A;
  border-radius: 10px;
  padding: 20px;
  max-width: 360px;
  width: 100%;
  box-shadow: 0 12px 32px rgba(0,0,0,0.5);
}
.confirm-message {
  font-family: 'Zen Kaku Gothic New', sans-serif;
  font-size: 13px;
  color: #E8DFC9;
  line-height: 1.6;
  margin-bottom: 16px;
}
.confirm-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

@media (max-width: 480px) {
  .vault-header h1 { font-size: 26px; }
  .filter-label { width: 100%; margin-bottom: 2px; }
  .card-grid { grid-template-columns: 1fr; }
}
`;
