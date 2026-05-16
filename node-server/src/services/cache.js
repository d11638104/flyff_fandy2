import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { FlyffTcpServer, PACKET, PORT, PacketReader, PacketWriter, hex32 } from "../protocol.js";

const NULL_ID = 0xffffffff;
const WORLD_MADRIGAL = 1;
const OT_ITEM = 4;
const OT_MOVER = 5;
const SNAPSHOTTYPE_CHAT = 0x0001;
const SNAPSHOTTYPE_CREATEITEM = 0x0003;
const SNAPSHOTTYPE_MOVEITEM = 0x0004;
const SNAPSHOTTYPE_DOEQUIP = 0x0006;
const SNAPSHOTTYPE_CREATESFXOBJ = 0x000f;
const SNAPSHOTTYPE_SETPOS = 0x0010;
const SNAPSHOTTYPE_SETLEVEL = 0x0011;
const SNAPSHOTTYPE_SETEXPERIENCE = 0x0012;
const SNAPSHOTTYPE_OPENSHOPWND = 0x0014;
const SNAPSHOTTYPE_UPDATE_ITEM = 0x0018;
const SNAPSHOTTYPE_USESKILL = 0x0019;
const SNAPSHOTTYPE_CLEAR_USESKILL = 0x001a;
const SNAPSHOTTYPE_SETDESTPARAM = 0x001c;
const SNAPSHOTTYPE_SETPOINTPARAM = 0x001e;
const SNAPSHOTTYPE_SETSKILLSTATE = 0x004c;
const SNAPSHOTTYPE_BANKWINDOW = 0x0056;
const SNAPSHOTTYPE_CHANGEBANKPASS = 0x0057;
const SNAPSHOTTYPE_CONFIRMBANKPASS = 0x0058;
const SNAPSHOTTYPE_SETSTATE = 0x006a;
const SNAPSHOTTYPE_DOUSESKILLPOINT = 0x007d;
const SNAPSHOTTYPE_SET_STAT_LEVEL = 0x00a4;
const SNAPSHOTTYPE_SET_JOB_SKILL = 0x00a7;
const SNAPSHOTTYPE_SET_GROWTH_LEARNING_POINT = 0x00a6;
const SNAPSHOTTYPE_SETTARGET = 0x00ae;
const SNAPSHOTTYPE_SETACTIONPOINT = 0x00c5;
const SNAPSHOTTYPE_DOAPPLYUSESKILL = 0x00d7;
const SNAPSHOTTYPE_ADD_OBJ = 0x00f0;
const SNAPSHOTTYPE_ENDSKILLQUEUE = 0x00e5;
const SNAPSHOTTYPE_WORLD_READINFO = 0x9910;
const SNAPSHOTTYPE_DAMAGE = 0x0013;
const SNAPSHOTTYPE_RUNSCRIPTFUNC = 0x0024;
const SNAPSHOTTYPE_TEXT = 0x00a0;
const SNAPSHOTTYPE_TASKBAR = 0x0097;
const SNAPSHOTTYPE_DESTPOS = 0x00c1;
const SNAPSHOTTYPE_MOVERSETDESTOBJ = 0x00c2;
const SNAPSHOTTYPE_MOVERDEATH = 0x00c7;
const SNAPSHOTTYPE_MOVERMOVED = 0x00ca;
const SNAPSHOTTYPE_MOVERBEHAVIOR = 0x00cb;
const SNAPSHOTTYPE_MOVERMOVED2 = 0x00cc;
const SNAPSHOTTYPE_MOVERBEHAVIOR2 = 0x00cd;
const SNAPSHOTTYPE_MOVERANGLE = 0x00ce;
const SNAPSHOTTYPE_MELEE_ATTACK = 0x00e0;
const SNAPSHOTTYPE_MAGIC_ATTACK = 0x00e1;
const SNAPSHOTTYPE_RANGE_ATTACK = 0x00e2;
const SNAPSHOTTYPE_MELEE_ATTACK2 = 0x00e4;
const SNAPSHOTTYPE_DEL_OBJ = 0x00f1;
const MAX_HUMAN_PARTS = 31;
const MAX_INVENTORY = 42;
const MAX_BANK = 42;
const MAX_POCKET = 3;
const MAX_SLOT_APPLET = 18;
const MAX_SLOT_ITEM = 9;
const MAX_SLOT_ITEM_COUNT = 8;
const MAX_SLOT_QUEUE = 5;
const MAX_SHORTCUT_STRING = 128;
const MAX_JOB = 32;
const MAX_JOB_SKILL = 3;
const MAX_SKILL_JOB = 45;
const MAX_SKILL_LEVEL = 20;
const SM_MAX = 26;
const MAX_HONOR_TITLE = 150;
const MI_AIBATT1 = 20;
const MI_AIBATT2 = 21;
const MI_BURUDENG1 = 24;
const MI_BURUDENG2 = 25;
const MI_MUSHPANG1 = 96;
const MI_MUSHPANG2 = 97;
const MI_MAFL_LOSHA = 210;
const MI_MAFL_BOBOKU = 211;
const MI_MAFL_MARCHE = 214;
const MI_MASA_BULROX = 215;
const MI_MASA_TINA = 216;
const MI_MASA_KARIN = 217;
const MI_MASA_MARTIN = 218;
const MI_MASA_BILL = 219;
const MI_MADA_CHITLLER = 226;
const NULL_CHGPARAM = 0x7fffffff;
const AF_GENERIC = 0x00000001;
const AF_MISS = 0x00000002;
const AF_MAGIC = 0x00000008;
const AF_MELEESKILL = 0x00000010;
const AF_MAGICSKILL = 0x00000020;
const AF_CRITICAL = 0x000000c0;
const AF_RANGE = 0x00004000;
const BELLI_PEACEFUL = 1;
const BELLI_MELEE2X = 11;
const BUFF_SKILL = 1;
const SHORTCUT_NONE = 0;
const SHORTCUT_ITEM = 5;
const SHORTCUT_SKILL = 6;
const SHORTCUT_CHAT = 8;
const SUT_QUEUESTART = 1;
const SUT_QUEUEING = 2;
const TEXT_GENERAL = 0x01;
const TEXT_DIAG = 0x02;
const FUNCTYPE_ADDKEY = 0x0010;
const FUNCTYPE_SAY = 0x0012;
const FUNCTYPE_EXIT = 0x0016;
const FUNCTYPE_REMOVEALLKEY = 0x001d;
const FUNCTYPE_NEWQUEST = 0x0026;
const FUNCTYPE_CURRQUEST = 0x0027;
const DST_STR = 1;
const DST_DEX = 2;
const DST_INT = 3;
const DST_STA = 4;
const DST_YOY_DMG = 5;
const DST_BOW_DMG = 6;
const DST_BLOCK_RANGE = 8;
const DST_CHR_CHANCECRITICAL = 9;
const DST_SPEED = 11;
const DST_BLOCK_MELEE = 14;
const DST_CHR_DMG = 63;
const DST_ATKPOWER_RATE = 66;
const DST_ATTACKSPEED = 24;
const DST_ADJDEF = 26;
const DST_RESIST_MAGIC = 27;
const DST_HP_MAX = 35;
const DST_MP_MAX = 36;
const DST_FP_MAX = 37;
const DST_HP = 38;
const DST_MP = 39;
const DST_FP = 40;
const DST_ADJ_HITRATE = 47;
const DST_HP_MAX_RATE = 52;
const DST_MP_MAX_RATE = 53;
const DST_FP_MAX_RATE = 54;
const DST_CHR_CHANCESTUN = 57;
const DST_CHRSTATE = 64;
const DST_MP_DEC_RATE = 73;
const DST_FP_DEC_RATE = 74;
const DST_CRITICAL_BONUS = 77;
const DST_ATTACKSPEED_RATE = 51;
const DST_ATKPOWER = 83;
const DST_YOYOMASTER_DMG = 87;
const DST_BOWMASTER_DMG = 88;
const DST_HAWKEYE_RATE = 90;
const DST_RESIST_MAGIC_RATE = 91;
const DST_STAT_ALLUP = 10003;
const DST_GOLD = 10000;
const DST_LOCOMOTION = 10010;
const UI_NUM = 0;
const STATIC_NPC_ID = 2000100;
const STATIC_NPC_CHARACTER_KEY = "MaFl_Boboku";
const ITEM_WOODEN_SWORD = 21;
const ITEM_MALE_VAGRANT_SUIT = 502;
const ITEM_FEMALE_VAGRANT_SUIT = 504;
const ITEM_MALE_VAGRANT_GAUNTLET = 506;
const ITEM_FEMALE_VAGRANT_GAUNTLET = 508;
const ITEM_MALE_VAGRANT_BOOTS = 510;
const ITEM_FEMALE_VAGRANT_BOOTS = 512;
const ITEM_GREEN_SHIELD = 2001;
const ITEM_MAGIC_BROOM = 5000;
const ITEM_HOVER_BOARD = 5101;
const ITEM_RIDING_CLOUD = 5800;
const ITEM_LOLLIPOP = 2800;
const ITEM_TWINKLESTONE = 2950;
const ITEM_REFRESHER_HOLD = 10207;
const ITEM_VITAL_X = 10208;
const ITEM_ACROBAT_ARROW = 2028;
const DEFAULT_VAGRANT_SKILLS = [1, 2, 3];
const SKILL_CLEANHIT = 1;
const SKILL_BRANDISH = 2;
const SKILL_OVERCUTTER = 3;
const MAX_VENDOR_INVENTORY = 100;
const MAX_VENDOR_INVENTORY_TAB = 4;
const MAX_VAGRANT_LEVEL = 15;
const MAX_GOLD = 2147483647;
const SKILL_FULL_RESOURCE_REQUIREMENT = 9999999;
const ACTION_POINT_MAX = 100;
const ACTION_POINT_REGEN_INTERVAL_MS = 3000;
const ACTION_POINT_REGEN_AMOUNT = 2;
const ACTION_SLOT_COSTS = [0, 6, 8, 11, 30];
const BABARIO_QUEST_ID = "babario_aibatt_cleanup";
const BABARIO_QUEST_TARGET = 3;
const BABARIO_QUEST_REWARD = { exp: 120, gold: 250, itemId: ITEM_TWINKLESTONE, itemCount: 1 };
const AUTO_ATTACK_INTERVAL_MS = 850;
const ATTACK_ANIMATION_BASE_MS = 1350;
const RANGE_ATTACK_REACH = 15;
const RANGE_ATTACK_DISTANCE_GRACE = 3;
const MAGIC_ATTACK_REACH = 15;
const MAGIC_ATTACK_DISTANCE_GRACE = 0.5;
const RANGE_AUTO_MOVE_PAUSE_MS = 450;
const RANGE_SFX_DUPLICATE_SUPPRESS_MS = 900;
const MELEE_ATTACK_REACH = 5;
const SKILL_ATTACK_REACH = 28;
const ATTACK_APPROACH_GRACE_MS = 20000;
const RANGE_SFX_FALLBACK_DAMAGE_MS = 2200;
const SFX_DAMAGE_EXPIRE_MS = 10000;
const BLINKPOOL_TELEPORT_WINDOW_MS = 6000;
const MIN_PHYSICAL_DAMAGE = 1;
const MONSTER_CLAIM_TIMEOUT_MS = 5000;
const SKILL_RANGE_WORLD_SCALE = SKILL_ATTACK_REACH / 4;
const MONSTER_RESPAWN_MS = 8000;
const MONSTER_RESPAWN_ADD_DELAY_MS = 750;
const MONSTER_AI_TICK_MS = 1500;
const MONSTER_WANDER_MIN_DELAY_MS = 2000;
const MONSTER_WANDER_MAX_DELAY_MS = 7000;
const MONSTER_WANDER_RADIUS = 14;
const MONSTER_WANDER_MIN_RADIUS = 3;
const MONSTER_WANDER_MAX_PER_TICK = 64;
const MONSTER_SPAWN_DENSITY = 0.25;
const MONSTER_SPAWN_GROUP_MAX = 18;
const MONSTER_WANDER_ENABLED = true;
const MONSTER_CHASE_RANGE = 28;
const MONSTER_LEASH_RANGE = 120;
const MONSTER_ATTACK_REACH = 3.4;
const MONSTER_CHASE_STEP = 8;
const MONSTER_RETURN_STEP = 7;
const MONSTER_AGGRO_FIRST_ATTACK_DELAY_MS = 700;
const MONSTER_ATTACK_INTERVAL_MS = 1800;
const NPC_GUARD_WANDER_RADIUS = 5;
const DROP_PROBABILITY_MAX = 3000000000;
const DROP_WEIGHT_MULTIPLIER = 4;
const DROP_WEIGHT_FLOOR = DROP_PROBABILITY_MAX / 35;
const DROP_SECOND_CHANCE = 0.7;
const DROP_THIRD_CHANCE = 0.3;
const DROP_MAX_PER_MONSTER = 3;
const DROP_PICKUP_RANGE = 10;
const DROP_PICKUP_FALLBACK_RANGE = 14;
const DROP_PICKUP_TRUST_RANGE = 42;
const DROP_PICKUP_RETRY_MS = 350;
const DROP_PICKUP_MAX_RETRIES = 6;
const NPC_BUFF_RANGE = 12;
const DROP_DESPAWN_MS = 120000;
const DESTOBJ_LOG_INTERVAL_MS = 1200;
const POSITION_SAVE_INTERVAL_MS = 2000;
const LOG_COMBAT_EVENTS = false;
const WORLD_OBJECT_VISIBILITY_RANGE = 260;
const WORLD_OBJECT_VISIBILITY_RANGE_SQ = WORLD_OBJECT_VISIBILITY_RANGE * WORLD_OBJECT_VISIBILITY_RANGE;
const WORLD_NPC_VISIBILITY_RANGE = 900;
const WORLD_NPC_VISIBILITY_RANGE_SQ = WORLD_NPC_VISIBILITY_RANGE * WORLD_NPC_VISIBILITY_RANGE;
const WORLD_DROP_VISIBILITY_RANGE = 120;
const WORLD_DROP_VISIBILITY_RANGE_SQ = WORLD_DROP_VISIBILITY_RANGE * WORLD_DROP_VISIBILITY_RANGE;
const SNAPSHOT_OBJECT_CHUNK_SIZE = 48;
const WORLD_ORIGIN = { x: 6971.984, y: 99.8, z: 3336.884 };
const OBJMSG_PICKUP = 11;
const OBJMSG_ATK1 = 29;
const OBJMSG_ATK_RANGE1 = 35;
const OBJMSG_ATK_MAGIC1 = 36;
const JOB_VAGRANT = 0;
const JOB_MERCENARY = 1;
const JOB_ACROBAT = 2;
const JOB_ASSIST = 3;
const JOB_MAGICIAN = 4;
const JOB_CHANGE_NPC_CHARACTER_KEY = "MaDa_Chitller";
const JOB_CHANGE_NPC_ROLE = "jobChanger";
const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const RESOURCE_DIR = path.resolve(MODULE_DIR, "../../../Resource");
const DEFINE_OBJ_PATH = path.resolve(RESOURCE_DIR, "defineObj.h");
const DEFINE_ITEM_PATH = path.resolve(RESOURCE_DIR, "defineItem.h");
const DEFINE_ITEMKIND_PATH = path.resolve(RESOURCE_DIR, "defineItemkind.h");
const DEFINE_ATTRIBUTE_PATH = path.resolve(RESOURCE_DIR, "defineAttribute.h");
const DEFINE_SKILL_PATH = path.resolve(RESOURCE_DIR, "defineSkill.h");
const DEFINE_JOB_PATH = path.resolve(RESOURCE_DIR, "defineJob.h");
const DEFINE_NEUZ_PATH = path.resolve(RESOURCE_DIR, "defineNeuz.h");
const DEFINE_WORLD_PATH = path.resolve(RESOURCE_DIR, "defineWorld.h");
const PROP_JOB_PATH = path.resolve(RESOURCE_DIR, "propJob.inc");
const PROP_MOVER_PATH = path.resolve(RESOURCE_DIR, "propMover.txt");
const PROP_MOVER_EX_PATH = path.resolve(RESOURCE_DIR, "propMoverEx.inc");
const PROP_ITEM_PATH = path.resolve(RESOURCE_DIR, "propItem.txt");
const PROP_ITEM_ETC_PATH = path.resolve(RESOURCE_DIR, "propItemEtc.inc");
const PROP_SKILL_PATH = path.resolve(RESOURCE_DIR, "propSkill.txt");
const PROP_SKILL_ADD_PATH = path.resolve(RESOURCE_DIR, "propSkillAdd.csv");
const ACCESSORY_PATH = path.resolve(RESOURCE_DIR, "accessory.inc");
const CHARACTER_INC_PATH = path.resolve(RESOURCE_DIR, "character.inc");
const CHARACTER_TXT_PATH = path.resolve(RESOURCE_DIR, "character.txt.txt");
const WDMADRIGAL_RGN_PATH = path.resolve(RESOURCE_DIR, "World/WdMadrigal/WdMadrigal.rgn");
const WDMADRIGAL_DYO_PATH = path.resolve(RESOURCE_DIR, "World/WdMadrigal/WdMadrigal.dyo");
const EXP_TABLE_PATH = path.resolve(RESOURCE_DIR, "expTable.inc");
const FALLBACK_EXP_CHARACTER = [
  0, 0, 14, 20, 36, 90, 152, 250, 352, 480, 591, 743, 973, 1290, 1632, 1928, 2340
];
const FALLBACK_STAT_POINTS = FALLBACK_EXP_CHARACTER.map((_, level) => (level >= 2 ? 2 : 0));
const DEST_PARAM_VALUES = new Map([
  ["DST_HP_MAX", DST_HP_MAX],
  ["DST_MP_MAX", DST_MP_MAX],
  ["DST_FP_MAX", DST_FP_MAX],
  ["DST_HP", DST_HP],
  ["DST_MP", DST_MP],
  ["DST_FP", DST_FP],
  ["DST_STR", DST_STR],
  ["DST_STA", DST_STA],
  ["DST_DEX", DST_DEX],
  ["DST_INT", DST_INT],
  ["DST_YOY_DMG", DST_YOY_DMG],
  ["DST_BOW_DMG", DST_BOW_DMG],
  ["DST_BLOCK_RANGE", DST_BLOCK_RANGE],
  ["DST_CHR_CHANCECRITICAL", DST_CHR_CHANCECRITICAL],
  ["DST_SPEED", DST_SPEED],
  ["DST_BLOCK_MELEE", DST_BLOCK_MELEE],
  ["DST_CHR_DMG", DST_CHR_DMG],
  ["DST_ATKPOWER", DST_ATKPOWER],
  ["DST_ATKPOWER_RATE", DST_ATKPOWER_RATE],
  ["DST_ATTACKSPEED", DST_ATTACKSPEED],
  ["DST_ATTACKSPEED_RATE", DST_ATTACKSPEED_RATE],
  ["DST_ADJDEF", DST_ADJDEF],
  ["DST_RESIST_MAGIC", DST_RESIST_MAGIC],
  ["DST_ADJ_HITRATE", DST_ADJ_HITRATE],
  ["DST_HP_MAX_RATE", DST_HP_MAX_RATE],
  ["DST_MP_MAX_RATE", DST_MP_MAX_RATE],
  ["DST_FP_MAX_RATE", DST_FP_MAX_RATE],
  ["DST_CHR_CHANCESTUN", DST_CHR_CHANCESTUN],
  ["DST_CHRSTATE", DST_CHRSTATE],
  ["DST_MP_DEC_RATE", DST_MP_DEC_RATE],
  ["DST_FP_DEC_RATE", DST_FP_DEC_RATE],
  ["DST_CRITICAL_BONUS", DST_CRITICAL_BONUS],
  ["DST_YOYOMASTER_DMG", DST_YOYOMASTER_DMG],
  ["DST_BOWMASTER_DMG", DST_BOWMASTER_DMG],
  ["DST_HAWKEYE_RATE", DST_HAWKEYE_RATE],
  ["DST_RESIST_MAGIC_RATE", DST_RESIST_MAGIC_RATE],
  ["DST_STAT_ALLUP", DST_STAT_ALLUP],
  ["DST_GOLD", DST_GOLD],
  ["DST_LOCOMOTION", DST_LOCOMOTION]
]);
const EXP_CHARACTER = loadCharacterExpTable();
const EXP_CHARACTER_GP = loadCharacterStatPointTable();
const MAX_CHARACTER_LEVEL = Math.max(MAX_VAGRANT_LEVEL, Math.min(120, EXP_CHARACTER.length - 1));
const DEFINE_OBJ_IDS = loadDefineObjIds();
const MOVER_PROPS = loadMoverProps();
const DEFINE_ITEM_IDS = loadNumericDefines(DEFINE_ITEM_PATH, ["II_"]);
const DEFINE_SKILL_IDS = loadNumericDefines(DEFINE_SKILL_PATH, ["SI_", "SA_"]);
const DEFINE_WORLD_IDS = loadNumericDefines(DEFINE_WORLD_PATH, ["WI_"], false);
const DEFINE_SCRIPT_VALUES = new Map([
  ...loadNumericDefines(DEFINE_ITEMKIND_PATH, ["IK1_", "IK2_", "IK3_"], false),
  ...loadNumericDefines(DEFINE_ATTRIBUTE_PATH, ["AR_", "HD_"], false),
  ...DEFINE_SKILL_IDS,
  ...DEFINE_WORLD_IDS,
  ...loadNumericDefines(DEFINE_JOB_PATH, ["JOB_"], false),
  ...loadNumericDefines(DEFINE_NEUZ_PATH, ["PARTS_"], false)
]);
const SKILL_BLINKPOOL = skillDefine("SI_MAG_MAG_BLINKPOOL");
const JOB_PROPS = loadJobProps();
const ITEM_PROPS = loadItemProps();
const SET_ITEM_BONUSES = loadSetItemBonuses();
const SET_UPGRADE_BONUSES = loadSetUpgradeBonuses();
const ACCESSORY_BONUSES = loadAccessoryBonuses();
const SKILL_PROPS = loadSkillProps();
const SKILL_ADD_PROPS = loadSkillAddProps();
const MOVER_DROPS = loadMoverDrops();
const CHARACTER_VENDOR_SHOPS = loadCharacterVendorShops();
const CHARACTER_NPC_BUFFS = loadCharacterNpcBuffs();
const CHARACTER_TEXT_BY_ID = loadCharacterTextEntries();
const CHARACTER_DEFINITIONS = loadCharacterDefinitions();
const QUEST_NPC_POSITION_HINTS = loadQuestNpcPositionHints();
const IK2_FOOD = itemKind("IK2_FOOD");
const IK2_REFRESHER = itemKind("IK2_REFRESHER");
const IK2_POTION = itemKind("IK2_POTION");
const IK2_BLINKWING = itemKind("IK2_BLINKWING");
const IK2_BULLET = itemKind("IK2_BULLET");
const IK3_BLINKWING = itemKind("IK3_BLINKWING");
const IK3_TOWNBLINKWING = itemKind("IK3_TOWNBLINKWING");
const IK3_SWD = itemKind("IK3_SWD");
const IK3_AXE = itemKind("IK3_AXE");
const IK3_BOW = itemKind("IK3_BOW");
const IK3_YOYO = itemKind("IK3_YOYO");
const IK3_WAND = itemKind("IK3_WAND");
const IK3_STAFF = itemKind("IK3_STAFF");
const IK3_ARROW = itemKind("IK3_ARROW");
const IK3_YOBO = itemKind("IK3_YOBO");
const IK3_SHIELD = itemKind("IK3_SHIELD");
const IK3_MAGICBOTH = itemKind("IK3_MAGICBOTH");
const HD_TWO = resolveScriptValue("HD_TWO", 2);
const HD_DUAL = resolveScriptValue("HD_DUAL", 3);
const ITEM_ESCAPE_BLINKWING = DEFINE_ITEM_IDS.get("II_CHR_SYS_SCR_ESCAPEBLINKWING") ?? 10435;
const BLINKWING_TOWN_TARGETS = [
  { key: "flaris", worldId: WORLD_MADRIGAL, pos: { x: 7161, y: 100, z: 3264 }, angle: 143 },
  { key: "saintmorning", worldId: WORLD_MADRIGAL, pos: { x: 8321, y: 100, z: 3720 }, angle: 207 },
  { key: "darkon", worldId: WORLD_MADRIGAL, pos: { x: 3896, y: 59, z: 4378 }, angle: 67 },
  { key: "darkon1", worldId: WORLD_MADRIGAL, pos: { x: 5519, y: 75, z: 3894 }, angle: 0 },
  { key: "darkon3", worldId: WORLD_MADRIGAL, pos: { x: 3221, y: 10, z: 3416 }, angle: 0 },
  { key: "harmonin", worldId: WORLD_MADRIGAL, pos: { x: 5936, y: 100, z: 5421 }, angle: 143 }
];
const TELEPORT_DESTINATION_LABELS = [
  "Flaris",
  "Saint Morning",
  "Darkon 1",
  "Darkon 2",
  "Darkon 3",
  "Harmonin",
  "Mars Dungeon",
  "Garden of Rhisis",
  "Ivillis Dungeon",
  "Deadwalderness",
  "Dekane Mine",
  "Volcane",
  "Aminus",
  "Aminus Master"
];

const BABARIO_SHOP = [
  { tab: 0, slot: 0, itemId: ITEM_WOODEN_SWORD, count: 1, price: 8, name: "Wooden Sword" },
  { tab: 0, slot: 1, itemId: ITEM_GREEN_SHIELD, count: 1, price: 130, name: "Green Shield" },
  { tab: 1, slot: 0, itemId: ITEM_LOLLIPOP, count: 99, price: 20, name: "Lollipop" },
  { tab: 1, slot: 1, itemId: ITEM_TWINKLESTONE, count: 99, price: 160, name: "Twinkle Stone" },
  { tab: 2, slot: 0, itemId: ITEM_MALE_VAGRANT_SUIT, count: 1, price: 12, name: "Vagrant Suit (M)" },
  { tab: 2, slot: 1, itemId: ITEM_FEMALE_VAGRANT_SUIT, count: 1, price: 12, name: "Vagrant Suit (F)" },
  { tab: 2, slot: 2, itemId: ITEM_MALE_VAGRANT_GAUNTLET, count: 1, price: 8, name: "Vagrant Gauntlet (M)" },
  { tab: 2, slot: 3, itemId: ITEM_FEMALE_VAGRANT_GAUNTLET, count: 1, price: 8, name: "Vagrant Gauntlet (F)" },
  { tab: 2, slot: 4, itemId: ITEM_MALE_VAGRANT_BOOTS, count: 1, price: 4, name: "Vagrant Boots (M)" },
  { tab: 2, slot: 5, itemId: ITEM_FEMALE_VAGRANT_BOOTS, count: 1, price: 4, name: "Vagrant Boots (F)" }
];

const SHOP_ITEM_BY_TAB_SLOT = new Map(BABARIO_SHOP.map((item) => [`${item.tab}:${item.slot}`, item]));
const SHOP_PRICE_BY_ITEM = new Map(BABARIO_SHOP.map((item) => [item.itemId, item.price]));
const SAFE_GM_ITEM_IDS = new Set([
  ...BABARIO_SHOP.map((item) => item.itemId),
  ITEM_MAGIC_BROOM,
  ITEM_HOVER_BOARD,
  ITEM_RIDING_CLOUD,
  ITEM_REFRESHER_HOLD,
  ITEM_VITAL_X,
  ...[
    "II_SYS_BLI_BLI_FLARIS",
    "II_SYS_BLI_BLI_SAINTMORNING",
    "II_SYS_BLI_TWO_TOWNBLINKWING",
    "II_SYS_BLI_BLI_DARKON",
    "II_SYS_BLI_BLI_DARKON1",
    "II_SYS_BLI_BLI_DARKON3",
    "II_SYS_BLI_BLI_HARMONIN"
  ].map((symbol) => DEFINE_ITEM_IDS.get(symbol)).filter(Boolean)
]);
const SAFE_GM_MONSTER_IDS = new Set([
  MI_AIBATT1,
  MI_AIBATT2,
  MI_MUSHPANG1,
  MI_MUSHPANG2,
  MI_BURUDENG1,
  MI_BURUDENG2
]);
const STACK_MAX_BY_ITEM = new Map([
  [ITEM_LOLLIPOP, 99],
  [ITEM_TWINKLESTONE, 99],
  [ITEM_REFRESHER_HOLD, 99],
  [ITEM_VITAL_X, 99],
  [ITEM_ACROBAT_ARROW, 9999]
]);

const GM_ITEM_ALIASES = new Map([
  ["sword", ITEM_WOODEN_SWORD],
  ["wooden_sword", ITEM_WOODEN_SWORD],
  ["shield", ITEM_GREEN_SHIELD],
  ["green_shield", ITEM_GREEN_SHIELD],
  ["lollipop", ITEM_LOLLIPOP],
  ["twinkle", ITEM_TWINKLESTONE],
  ["twinklestone", ITEM_TWINKLESTONE],
  ["suit_m", ITEM_MALE_VAGRANT_SUIT],
  ["suit_f", ITEM_FEMALE_VAGRANT_SUIT],
  ["gauntlet_m", ITEM_MALE_VAGRANT_GAUNTLET],
  ["gauntlet_f", ITEM_FEMALE_VAGRANT_GAUNTLET],
  ["boots_m", ITEM_MALE_VAGRANT_BOOTS],
  ["boots_f", ITEM_FEMALE_VAGRANT_BOOTS],
  ["broom", ITEM_MAGIC_BROOM],
  ["magic_broom", ITEM_MAGIC_BROOM],
  ["hover", ITEM_HOVER_BOARD],
  ["hover_board", ITEM_HOVER_BOARD],
  ["hoverboard", ITEM_HOVER_BOARD],
  ["cloud", ITEM_RIDING_CLOUD],
  ["riding_cloud", ITEM_RIDING_CLOUD],
  ["wing_flaris", DEFINE_ITEM_IDS.get("II_SYS_BLI_BLI_FLARIS")],
  ["wing_saint", DEFINE_ITEM_IDS.get("II_SYS_BLI_BLI_SAINTMORNING")],
  ["wing_town", DEFINE_ITEM_IDS.get("II_SYS_BLI_TWO_TOWNBLINKWING")],
  ["wing_darkon", DEFINE_ITEM_IDS.get("II_SYS_BLI_BLI_DARKON")],
  ["wing_darkon1", DEFINE_ITEM_IDS.get("II_SYS_BLI_BLI_DARKON1")],
  ["wing_darkon3", DEFINE_ITEM_IDS.get("II_SYS_BLI_BLI_DARKON3")],
  ["wing_harmonin", DEFINE_ITEM_IDS.get("II_SYS_BLI_BLI_HARMONIN")],
  ["refresher", ITEM_REFRESHER_HOLD],
  ["refresher_hold", ITEM_REFRESHER_HOLD],
  ["vital", ITEM_VITAL_X],
  ["vital_x", ITEM_VITAL_X]
]);

const GM_MONSTER_ALIASES = new Map([
  ["aibatt", MI_AIBATT1],
  ["aibatt1", MI_AIBATT1],
  ["aibatt2", MI_AIBATT2],
  ["mushpang", MI_MUSHPANG1],
  ["mushpang1", MI_MUSHPANG1],
  ["mushpang2", MI_MUSHPANG2],
  ["burudeng", MI_BURUDENG1],
  ["burudeng1", MI_BURUDENG1],
  ["burudeng2", MI_BURUDENG2]
]);

const FIRST_JOB_OPTIONS = [
  {
    job: JOB_MERCENARY,
    label: "Mercenary",
    key: "job_mercenary",
    skills: [
      "SI_MER_ONE_SPLMASH",
      "SI_MER_ONE_KEENWHEEL",
      "SI_MER_ONE_BLINDSIDE",
      "SI_MER_SUP_SWORDMASTER",
      "SI_MER_SUP_AXEMASTER",
      "SI_MER_SHIELD_PROTECTION",
      "SI_MER_SHIELD_PANBARRIER",
      "SI_MER_ONE_SPECIALHIT",
      "SI_MER_ONE_GUILOTINE",
      "SI_MER_ONE_SNEAKER",
      "SI_MER_ONE_REFLEXHIT",
      "SI_MER_SUP_BLAZINGSWORD",
      "SI_MER_SUP_SMITEAXE",
      "SI_MER_SUP_IMPOWERWEAPON",
      "SI_MER_ONE_BLOODYSTRIKE"
    ]
  },
  {
    job: JOB_ACROBAT,
    label: "Acrobat",
    key: "job_acrobat",
    skills: [
      "SI_ACR_SUP_YOYOMASTER",
      "SI_ACR_SUP_BOWMASTER",
      "SI_ACR_SUP_DARKILLUSION",
      "SI_ACR_BOW_JUNKBOW",
      "SI_ACR_SUP_FASTWALKER",
      "SI_ACR_BOW_AIMEDSHOT",
      "SI_ACR_SUP_SLOWSTEP",
      "SI_ACR_BOW_SILENTSHOT",
      "SI_ACR_YOYO_ABSOLUTEBLOCK",
      "SI_ACR_BOW_ARROWRAIN",
      "SI_ACR_YOYO_CROSSLINE",
      "SI_ACR_BOW_AUTOSHOT",
      "SI_ACR_YOYO_SNITCH",
      "SI_ACR_YOYO_COUNTER",
      "SI_ACR_YOYO_DEADLYSWING",
      "SI_ACR_YOYO_PULLING"
    ]
  },
  {
    job: JOB_ASSIST,
    label: "Assist",
    key: "job_assist",
    skills: [
      "SI_ASS_HEAL_HEALING",
      "SI_ASS_HEAL_RESURRECTION",
      "SI_ASS_HEAL_PATIENCE",
      "SI_ASS_HEAL_PREVENTION",
      "SI_ASS_CHEER_HEAPUP",
      "SI_ASS_CHEER_CANNONBALL",
      "SI_ASS_CHEER_CIRCLEHEALING",
      "SI_ASS_CHEER_MENTALSIGN",
      "SI_ASS_CHEER_BEEFUP",
      "SI_ASS_CHEER_HASTE",
      "SI_ASS_CHEER_STONEHAND",
      "SI_ASS_CHEER_QUICKSTEP",
      "SI_ASS_CHEER_CATSREFLEX",
      "SI_ASS_CHEER_ACCURACY",
      "SI_ASS_KNU_TAMPINGHOLE",
      "SI_ASS_KNU_BURSTCRACK",
      "SI_ASS_KNU_POWERFIST"
    ]
  },
  {
    job: JOB_MAGICIAN,
    label: "Magician",
    key: "job_magician",
    skills: [
      "SI_MAG_FIRE_FIRESTRIKE",
      "SI_MAG_WIND_WINDCUTTER",
      "SI_MAG_WATER_WATERBALL",
      "SI_MAG_WATER_SPRINGWATER",
      "SI_MAG_ELECTRICITY_LIGHTINGPARM",
      "SI_MAG_ELECTRICITY_LIGHTINGSHOCK",
      "SI_MAG_EARTH_ROCKCRASH",
      "SI_MAG_EARTH_LOOTING",
      "SI_MAG_FIRE_BOOMERANG",
      "SI_MAG_FIRE_HOTAIR",
      "SI_MAG_WIND_SWORDWIND",
      "SI_MAG_WIND_STRONGWIND",
      "SI_MAG_MAG_BLINKPOOL",
      "SI_MAG_WATER_ICEMISSILE",
      "SI_MAG_ELECTRICITY_LIGHTINGBALL",
      "SI_MAG_EARTH_SPIKESTONE",
      "SI_MAG_MAG_MENTALSTRIKE"
    ]
  }
].map((option) => ({
  ...option,
  skills: option.skills.map((name) => skillDefine(name)).filter(isValidSkillId)
}));

const FIRST_JOB_BY_KEY = new Map(FIRST_JOB_OPTIONS.map((option) => [option.key, option]));
const FIRST_JOB_BY_ID = new Map(FIRST_JOB_OPTIONS.map((option) => [option.job, option]));
const FIRST_JOB_BY_ALIAS = new Map([
  ["mercenary", FIRST_JOB_BY_ID.get(JOB_MERCENARY)],
  ["merc", FIRST_JOB_BY_ID.get(JOB_MERCENARY)],
  ["acrobat", FIRST_JOB_BY_ID.get(JOB_ACROBAT)],
  ["acro", FIRST_JOB_BY_ID.get(JOB_ACROBAT)],
  ["assist", FIRST_JOB_BY_ID.get(JOB_ASSIST)],
  ["ass", FIRST_JOB_BY_ID.get(JOB_ASSIST)],
  ["magician", FIRST_JOB_BY_ID.get(JOB_MAGICIAN)],
  ["mage", FIRST_JOB_BY_ID.get(JOB_MAGICIAN)],
  ["mag", FIRST_JOB_BY_ID.get(JOB_MAGICIAN)]
]);

const SKILL_DAMAGE_BONUSES = new Map([
  [SKILL_CLEANHIT, { multiplier: 1.2, flatPerLevel: 8 }],
  [SKILL_BRANDISH, { multiplier: 1.35, flatPerLevel: 12 }],
  [SKILL_OVERCUTTER, { multiplier: 1.55, flatPerLevel: 16 }],
  [skillDefine("SI_KNT_TWO_POWERSWING"), { multiplier: 1.45, flatPerLevel: 28 }],
  [skillDefine("SI_KNT_TWOSW_EARTHDIVIDER"), { multiplier: 1.35, flatPerLevel: 24 }],
  [skillDefine("SI_KNT_TWOSW_CHARGE"), { multiplier: 1.3, flatPerLevel: 22 }],
  [skillDefine("SI_KNT_TWOAX_PAINDEALER"), { multiplier: 1.4, flatPerLevel: 26 }],
  [skillDefine("SI_KNT_TWOAX_POWERSTUMP"), { multiplier: 1.5, flatPerLevel: 30 }]
]);

const NPC_BUFF_BONUSES = new Map([
  [skillDefine("SI_ASS_HEAL_PATIENCE"), { hpPerLevel: 25 }],
  [skillDefine("SI_ASS_CHEER_HEAPUP"), { staPerLevel: 3 }],
  [skillDefine("SI_ASS_CHEER_CANNONBALL"), { dexPerLevel: 3 }],
  [skillDefine("SI_ASS_CHEER_MENTALSIGN"), { intPerLevel: 3 }],
  [skillDefine("SI_ASS_CHEER_BEEFUP"), { strPerLevel: 3 }],
  [skillDefine("SI_ASS_CHEER_ACCURACY"), { dexPerLevel: 1 }],
  [skillDefine("SI_GEN_EVE_HEAPUP"), { sta: 12 }],
  [skillDefine("SI_GEN_EVE_ACCURACY"), { dex: 5 }],
  [skillDefine("SI_GEN_EVE_QUICKSTEP"), { dex: 3 }]
].filter(([skillId]) => skillId > 0));

const NOISY_PACKET_TYPES = new Set([
  PACKET.PING,
  PACKET.KEEP_ALIVE,
  PACKET.SNAPSHOT,
  PACKET.PLAYERMOVED,
  PACKET.PLAYERBEHAVIOR,
  PACKET.PLAYERMOVED2,
  PACKET.PLAYERBEHAVIOR2,
  PACKET.PLAYERCORR,
  PACKET.PLAYERSETDESTOBJ,
  PACKET.QUERYGETPOS,
  PACKET.PLAYERANGLE,
  PACKET.SETTARGET,
  PACKET.MELEE_ATTACK,
  PACKET.MAGIC_ATTACK,
  PACKET.RANGE_ATTACK,
  PACKET.MELEE_ATTACK2,
  PACKET.SFX_ID,
  PACKET.SFX_CLEAR,
  PACKET.SFX_HIT,
  PACKET.REMOVE_APPLET_TASKBAR,
  PACKET.ADD_APPLET_TASKBAR,
  PACKET.ADD_ITEM_TASKBAR,
  PACKET.REMOVE_ITEM_TASKBAR,
  PACKET.SKILLTASKBAR,
  PACKET.QUERY_PLAYER_DATA,
  PACKET.ENDSKILLQUEUE,
  PACKET.CREATEANGEL,
  PACKET.CREATEANGEL_SIGNED,
  PACKET.MOVERFOCOUS
]);

const PARTS = {
  UPPER_BODY: 2,
  HAND: 4,
  FOOT: 5,
  CAP: 6,
  LWEAPON: 9,
  RWEAPON: 10,
  SHIELD: 11,
  MASK: 12,
  RIDE: 13,
  NECKLACE1: 19,
  RING1: 20,
  RING2: 21,
  EARRING1: 22,
  EARRING2: 23,
  BULLET: 25,
  HAT: 26,
  CLOTH: 27,
  GLOVE: 28,
  BOOTS: 29
};

const ITEM_PART = new Map([
  [ITEM_WOODEN_SWORD, PARTS.RWEAPON],
  [ITEM_MALE_VAGRANT_SUIT, PARTS.UPPER_BODY],
  [ITEM_FEMALE_VAGRANT_SUIT, PARTS.UPPER_BODY],
  [ITEM_MALE_VAGRANT_GAUNTLET, PARTS.HAND],
  [ITEM_FEMALE_VAGRANT_GAUNTLET, PARTS.HAND],
  [ITEM_MALE_VAGRANT_BOOTS, PARTS.FOOT],
  [ITEM_FEMALE_VAGRANT_BOOTS, PARTS.FOOT],
  [ITEM_GREEN_SHIELD, PARTS.SHIELD]
]);

function loadCharacterExpTable() {
  try {
    const text = fs.readFileSync(EXP_TABLE_PATH, "utf8");
    const values = [];
    let inBlock = false;
    for (const line of text.split(/\r?\n/)) {
      const stripped = line.replace(/\/\/.*$/, "").trim();
      if (!stripped) continue;
      if (stripped.startsWith("expCharacter")) {
        inBlock = true;
        continue;
      }
      if (!inBlock || stripped === "{") continue;
      if (stripped.startsWith("}")) break;
      const value = Number.parseInt(stripped.split(/\s+/)[0], 10);
      if (Number.isFinite(value)) values.push(value);
    }
    return values.length > 2 ? values : FALLBACK_EXP_CHARACTER;
  } catch {
    return FALLBACK_EXP_CHARACTER;
  }
}

function loadCharacterStatPointTable() {
  try {
    const text = fs.readFileSync(EXP_TABLE_PATH, "utf8");
    const values = [];
    let inBlock = false;
    for (const line of text.split(/\r?\n/)) {
      const stripped = line.replace(/\/\/.*$/, "").trim();
      if (!stripped) continue;
      if (stripped.startsWith("expCharacter")) {
        inBlock = true;
        continue;
      }
      if (!inBlock || stripped === "{") continue;
      if (stripped.startsWith("}")) break;
      const tokens = stripped.split(/\s+/);
      const value = Number.parseInt(tokens[2], 10);
      values.push(Number.isFinite(value) ? value : 0);
    }
    return values.length > 2 ? values : FALLBACK_STAT_POINTS;
  } catch {
    return FALLBACK_STAT_POINTS;
  }
}

function loadSetUpgradeBonuses() {
  const bonuses = new Map();
  try {
    const text = readTextFileAuto(EXP_TABLE_PATH);
    let inBlock = false;
    let abilityOption = 1;
    for (const rawLine of text.split(/\r?\n/)) {
      const stripped = rawLine.replace(/\/\/.*$/, "").trim();
      if (!stripped) continue;
      if (/^Setitem\b/i.test(stripped)) {
        inBlock = true;
        continue;
      }
      if (!inBlock || stripped === "{") continue;
      if (stripped.startsWith("}")) break;
      const tokens = stripped.split(/\s+/).map((token) => Number.parseInt(token, 10));
      if (tokens.length < 5 || tokens.some((value) => !Number.isFinite(value))) continue;
      bonuses.set(abilityOption, {
        hitRate: clampInt(tokens[0], 0, MAX_GOLD),
        block: clampInt(tokens[1], 0, MAX_GOLD),
        hpRate: clampInt(tokens[2], 0, MAX_GOLD),
        addMagic: clampInt(tokens[3], 0, MAX_GOLD),
        allStats: clampInt(tokens[4], 0, MAX_GOLD)
      });
      abilityOption += 1;
    }
    console.log(`[Cache] SET_UPGRADE_LOAD levels=${bonuses.size}`);
  } catch (error) {
    console.warn(`[Cache] failed to load set upgrade bonuses: ${error.message}`);
  }
  return bonuses;
}

function loadAccessoryBonuses() {
  const bonuses = new Map();
  try {
    const text = readTextFileAuto(ACCESSORY_PATH);
    const tokens = text
      .split(/\r?\n/)
      .map((line) => line.replace(/\/\/.*$/, ""))
      .join("\n")
      .match(/[{}]|[^\s{}]+/g) ?? [];
    let index = 0;

    while (index < tokens.length) {
      if (tokens[index++] !== "Accessory") continue;
      if (tokens[index] === "{") index += 1;

      while (index < tokens.length && tokens[index] !== "}") {
        const itemToken = tokens[index++];
        const itemId = resolveScriptValue(itemToken, -1);
        if (tokens[index] === "{") index += 1;

        const levels = new Map();
        while (index < tokens.length && tokens[index] !== "}") {
          const level = clampInt(parseResourceNumber(tokens[index++], -1), -1, 20);
          if (tokens[index] === "{") index += 1;

          const effects = [];
          while (index < tokens.length && tokens[index] !== "}") {
            const dst = resolveDestParam(tokens[index++], -1);
            const value = parseResourceNumber(tokens[index++], 0);
            if (dst >= 0) effects.push({ dst, value });
          }
          if (tokens[index] === "}") index += 1;
          if (level >= 0 && effects.length > 0) levels.set(level, effects);
        }
        if (tokens[index] === "}") index += 1;
        if (itemId > 0 && levels.size > 0) bonuses.set(itemId, levels);
      }
      break;
    }
    console.log(`[Cache] ACCESSORY_BONUS_LOAD items=${bonuses.size}`);
  } catch (error) {
    console.warn(`[Cache] failed to load accessory bonuses: ${error.message}`);
  }
  return bonuses;
}

function readTextFileAuto(filePath) {
  const buffer = fs.readFileSync(filePath);
  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) {
    return buffer.toString("utf16le").replace(/^\uFEFF/, "");
  }
  if (buffer.length >= 2 && buffer[0] === 0xfe && buffer[1] === 0xff) {
    return buffer.swap16().toString("utf16le").replace(/^\uFEFF/, "");
  }
  return buffer.toString("utf8").replace(/^\uFEFF/, "");
}

function parseResourceNumber(value, fallback = 0) {
  if (!value || value === "=") return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function loadNumericDefines(filePath, prefixes, overwrite = true) {
  const values = new Map();
  try {
    const text = readTextFileAuto(filePath);
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^#define\s+([A-Z][A-Z0-9_]+)\s+(-?\d+)/);
      if (!match) continue;
      const name = match[1];
      if (!prefixes.some((prefix) => name.startsWith(prefix))) continue;
      if (!overwrite && values.has(name)) continue;
      values.set(name, Number.parseInt(match[2], 10));
    }
  } catch (error) {
    console.warn(`[Cache] failed to load defines from ${filePath}: ${error.message}`);
  }
  return values;
}

function skillDefine(name) {
  return DEFINE_SKILL_IDS.get(name) ?? 0;
}

function loadDefineObjIds() {
  const ids = new Map();
  try {
    const text = readTextFileAuto(DEFINE_OBJ_PATH);
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^#define\s+((?:MI|XI)_\S+)\s+(\d+)/);
      if (!match) continue;
      ids.set(match[1], Number.parseInt(match[2], 10));
    }
  } catch (error) {
    console.warn(`[Cache] failed to load defineObj.h: ${error.message}`);
  }
  return ids;
}

function loadMoverProps() {
  const props = new Map();
  try {
    const text = readTextFileAuto(PROP_MOVER_PATH);
    for (const line of text.split(/\r?\n/)) {
      const stripped = line.replace(/\/\/.*$/, "").trim();
      if (!stripped) continue;
      const tokens = stripped.split(/\s+/);
      const id = DEFINE_OBJ_IDS.get(tokens[0]);
      if (!id) continue;
      const ai = tokens[2] ?? "";
      const level = Math.max(1, parseResourceNumber(tokens[12], 1));
      const attackMin = Math.max(1, parseResourceNumber(tokens[20], level));
      const attackMax = Math.max(attackMin, parseResourceNumber(tokens[21], attackMin));
      const hp = Math.max(1, parseResourceNumber(tokens[35], 100));
      const exp = Math.max(0, parseResourceNumber(tokens[61], 0));
      const gold = Math.max(0, parseResourceNumber(tokens[56], 0));
      props.set(id, {
        id,
        symbol: tokens[0],
        ai,
        belligerenceToken: tokens[10] ?? "",
        level,
        attackMin,
        attackMax,
        reAttackDelayMs: Math.max(500, parseResourceNumber(tokens[34], MONSTER_ATTACK_INTERVAL_MS)),
        hp,
        exp,
        gold,
        speed: parseResourceNumber(tokens[44], 0),
        flying: parseResourceNumber(tokens[46], 0) !== 0,
        isMonster: ai === "AII_MONSTER"
      });
    }
  } catch (error) {
    console.warn(`[Cache] failed to load propMover.txt: ${error.message}`);
  }
  return props;
}

function loadJobProps() {
  const props = new Map();
  try {
    const text = readTextFileAuto(PROP_JOB_PATH);
    for (const rawLine of text.split(/\r?\n/)) {
      const stripped = rawLine.replace(/\/\/.*$/, "").trim();
      if (!stripped) continue;
      const tokens = stripped.split(/\s+/);
      const job = resolveScriptValue(tokens[0], -1);
      if (job < 0) continue;
      props.set(job, {
        job,
        attackSpeed: parseResourceNumber(tokens[1], 75.0),
        factorMaxHp: parseResourceNumber(tokens[2], 0.9),
        factorMaxMp: parseResourceNumber(tokens[3], 0.3),
        factorMaxFp: parseResourceNumber(tokens[4], 0.3)
      });
    }
    console.log(`[Cache] JOB_PROP_LOAD jobs=${props.size}`);
  } catch (error) {
    console.warn(`[Cache] failed to load propJob.inc: ${error.message}`);
  }
  return props;
}

function resolveScriptValue(token, fallback = 0) {
  if (token === undefined || token === null || token === "=") return fallback;
  const numeric = Number.parseInt(String(token), 10);
  if (Number.isFinite(numeric)) return numeric;
  return DEFINE_SCRIPT_VALUES.get(String(token))
    ?? DEFINE_ITEM_IDS.get(String(token))
    ?? DEFINE_OBJ_IDS.get(String(token))
    ?? fallback;
}

function resolveDestParam(token, fallback = -1) {
  if (token === undefined || token === null || token === "=") return fallback;
  const numeric = Number.parseInt(String(token), 10);
  if (Number.isFinite(numeric)) return numeric;
  return DEST_PARAM_VALUES.get(String(token)) ?? resolveScriptValue(token, fallback);
}

function itemKind(name) {
  return DEFINE_SCRIPT_VALUES.get(name) ?? -1;
}

function parseItemEffects(tokens) {
  const effects = [];
  for (let i = 0; i < 3; i += 1) {
    const dst = resolveDestParam(tokens[53 + i], -1);
    if (dst < 0) continue;
    const rawValue = parseResourceNumber(tokens[56 + i], -1);
    effects.push({
      dst,
      value: rawValue >= 0 ? clampInt(rawValue, 0, MAX_GOLD) : null
    });
  }
  return effects;
}

function parseItemSex(token) {
  if (token === "SEX_MALE") return 0;
  if (token === "SEX_FEMALE") return 1;
  return null;
}

function loadItemProps() {
  const items = new Map();
  try {
    const text = readTextFileAuto(PROP_ITEM_PATH);
    for (const line of text.split(/\r?\n/)) {
      const stripped = line.replace(/\/\/.*$/, "").trim();
      if (!stripped || stripped.startsWith("//")) continue;
      const tokens = stripped.split(/\s+/);
      if (tokens.length < 26 || !/^\d+$/.test(tokens[0])) continue;
      const symbol = tokens[1];
      const id = DEFINE_ITEM_IDS.get(symbol);
      if (!id) continue;
      items.set(id, {
        id,
        symbol,
        nameId: tokens[2] ?? "",
        packMax: clampInt(parseResourceNumber(tokens[4], 1), 1, 32767),
        kind1Token: tokens[5] ?? "",
        kind2Token: tokens[6] ?? "",
        kind3Token: tokens[7] ?? "",
        kind1: resolveScriptValue(tokens[5], -1),
        kind2: resolveScriptValue(tokens[6], -1),
        kind3: resolveScriptValue(tokens[7], -1),
        jobToken: tokens[8] ?? "",
        job: resolveScriptValue(tokens[8], -1),
        requiredSex: parseItemSex(tokens[11]),
        cost: clampInt(parseResourceNumber(tokens[12], 1), 1, MAX_GOLD),
        handedToken: tokens[16] ?? "",
        handed: resolveScriptValue(tokens[16], -1),
        parts: resolveScriptValue(tokens[18], -1),
        partSub: resolveScriptValue(tokens[19], -1),
        itemLevel: clampInt(parseResourceNumber(tokens[23], 0), 0, 1000),
        itemRare: clampInt(parseResourceNumber(tokens[24], parseResourceNumber(tokens[23], 0)), -1, 1000),
        shopAble: parseResourceNumber(tokens[25], -1),
        linkKindBulletToken: tokens[28] ?? "=",
        linkKindBullet: resolveScriptValue(tokens[28], -1),
        abilityMin: clampInt(parseResourceNumber(tokens[30], 0), 0, MAX_GOLD),
        abilityMax: clampInt(parseResourceNumber(tokens[31], 0), 0, MAX_GOLD),
        weaponTypeToken: tokens[39] ?? "",
        weaponType: resolveScriptValue(tokens[39], 0),
        itemAtkOrder1: parseResourceNumber(tokens[40], 0),
        itemAtkOrder2: parseResourceNumber(tokens[41], 0),
        itemAtkOrder3: parseResourceNumber(tokens[42], 0),
        itemAtkOrder4: parseResourceNumber(tokens[43], 0),
        attackSpeed: parseResourceNumber(tokens[49], 0),
        dmgShift: parseResourceNumber(tokens[50], 0),
        attackRangeToken: tokens[51] ?? "",
        attackRange: resolveScriptValue(tokens[51], 0),
        reqMp: normalizeSkillCost(parseResourceNumber(tokens[68], 0)),
        limitLevel1: clampInt(parseResourceNumber(tokens[116], 0), 0, 1000),
        sfxObj: resolveScriptValue(tokens[79], NULL_ID),
        sfxObj3: resolveScriptValue(tokens[81], NULL_ID),
        effects: parseItemEffects(tokens)
      });
    }
  } catch (error) {
    console.warn(`[Cache] failed to load propItem.txt: ${error.message}`);
  }
  return items;
}

function loadSetItemBonuses() {
  const sets = [];
  try {
    const text = readTextFileAuto(PROP_ITEM_ETC_PATH);
    let current = null;
    let mode = "";

    const flush = () => {
      if (current && current.items.size > 0 && current.effects.length > 0) sets.push(current);
      current = null;
      mode = "";
    };

    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.replace(/\/\/.*$/, "").trim();
      if (!line) continue;

      const setMatch = line.match(/^SetItem\s+(\d+)\b/);
      if (setMatch) {
        flush();
        current = {
          id: Number.parseInt(setMatch[1], 10),
          items: new Map(),
          effects: []
        };
        continue;
      }
      if (!current) continue;

      if (line === "Elem") {
        mode = "elem";
        continue;
      }
      if (line === "Avail") {
        mode = "avail";
        continue;
      }
      if (line === "{") continue;
      if (line === "}") {
        mode = "";
        continue;
      }

      if (mode === "elem") {
        const match = line.match(/^(II_[A-Z0-9_]+)\s+(PARTS_[A-Z0-9_]+)/);
        if (!match) continue;
        const itemId = resolveScriptValue(match[1], 0);
        const part = resolveScriptValue(match[2], -1);
        if (itemId) current.items.set(itemId, part);
      } else if (mode === "avail") {
        const match = line.match(/^(DST_[A-Z0-9_]+)\s+(-?\d+)\s+(\d+)/);
        if (!match) continue;
        const dst = resolveDestParam(match[1], -1);
        if (dst < 0) continue;
        current.effects.push({
          dst,
          value: clampInt(Number.parseInt(match[2], 10), -MAX_GOLD, MAX_GOLD),
          requiredPieces: clampInt(Number.parseInt(match[3], 10), 1, MAX_HUMAN_PARTS)
        });
      }
    }
    flush();
    console.log(`[Cache] SET_ITEM_LOAD sets=${sets.length}`);
  } catch (error) {
    console.warn(`[Cache] failed to load propItemEtc.inc: ${error.message}`);
  }
  return sets;
}

function loadSkillProps() {
  const props = new Map();
  try {
    const text = readTextFileAuto(PROP_SKILL_PATH);
    for (const rawLine of text.split(/\r?\n/)) {
      const stripped = rawLine.replace(/\/\/.*$/, "").trim();
      if (!stripped || !/^\d+\s+SI_/.test(stripped)) continue;
      const tokens = stripped.split(/\s+/);
      const id = DEFINE_SKILL_IDS.get(tokens[1]);
      if (!isValidSkillId(id)) continue;
      props.set(id, {
        id,
        symbol: tokens[1],
        requiredKind3Token: tokens[29] ?? "=",
        requiredKind3: resolveScriptValue(tokens[29], -1),
        requiredHandedToken: tokens[16] ?? "=",
        requiredHanded: resolveScriptValue(tokens[16], -1),
        linkKindBulletToken: tokens[28] ?? "=",
        linkKindBullet: resolveScriptValue(tokens[28], -1),
        requiredBulletKind3Token: tokens[28] ?? "=",
        requiredBulletKind3: resolveScriptValue(tokens[28], -1),
        skillReadyTypeToken: tokens[75] ?? "=",
        skillReadyTimeMs: clampInt(parseResourceNumber(tokens[76], 0), 0, MAX_GOLD),
        sfxObj1: resolveScriptValue(tokens[79], NULL_ID),
        sfxObj2: resolveScriptValue(tokens[80], NULL_ID),
        sfxObj3: resolveScriptValue(tokens[81], NULL_ID),
        motionId: resolveScriptValue(tokens[84], 0),
        exeTargetToken: tokens[87] ?? "",
        useChanceToken: tokens[88] ?? "",
        spellRegionToken: tokens[89] ?? "SRO_DIRECT",
        dstParam: resolveDestParam(tokens[91], -1),
        attackValue: clampInt(parseResourceNumber(tokens[95], 0), 0, MAX_GOLD),
        kindToken: tokens[97] ?? "",
        subDefine: resolveScriptValue(tokens[106], 0)
      });
    }
    console.log(`[Cache] SKILL_PROP_LOAD skills=${props.size}`);
  } catch (error) {
    console.warn(`[Cache] failed to load propSkill.txt: ${error.message}`);
  }
  return props;
}

function parseSkillAddNumber(token, fallback = null) {
  if (token === undefined || token === null || token === "=") return fallback;
  const numeric = Number.parseInt(String(token), 10);
  if (Number.isFinite(numeric)) return numeric;
  const resolved = resolveScriptValue(token, fallback);
  return Number.isFinite(resolved) ? resolved : fallback;
}

function normalizeSkillCost(value) {
  if (value === null || value === undefined || value === NULL_ID) return 0;
  return clampInt(value, 0, MAX_GOLD);
}

function loadSkillAddProps() {
  const props = new Map();
  try {
    const text = readTextFileAuto(PROP_SKILL_ADD_PATH);
    let rows = 0;
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.replace(/\/\/.*$/, "").trim();
      if (!line) continue;

      const tokens = line.split(",").map((token) => token.trim());
      if (tokens.length < 32) continue;

      const skillId = resolveScriptValue(tokens[1], 0);
      const level = clampInt(parseSkillAddNumber(tokens[2], 1), 1, MAX_SKILL_LEVEL);
      if (!isValidSkillId(skillId)) continue;

      const effects = [];
      for (const pair of [
        [tokens[12], tokens[14]],
        [tokens[13], tokens[15]]
      ]) {
        const dst = resolveDestParam(pair[0], -1);
        if (dst < 0) continue;
        const value = parseSkillAddNumber(pair[1], null);
        if (value === null) continue;
        effects.push({ dst, value: clampInt(value, -MAX_GOLD, MAX_GOLD) });
      }

      const skillBaseProp = SKILL_PROPS.get(skillId);
      const cooldown = parseSkillAddNumber(tokens[26], null);
      const cooldownMs = cooldown === null || cooldown === NULL_ID
        ? (skillBaseProp?.skillReadyTimeMs ?? 0)
        : cooldown;
      const castingTime = parseSkillAddNumber(tokens[27], null);
      const durationMs = clampInt(parseSkillAddNumber(tokens[31], 0), 0, MAX_GOLD);
      const prop = {
        skillId,
        level,
        durationMs,
        effects,
        reqMp: normalizeSkillCost(parseSkillAddNumber(tokens[24], 0)),
        reqFp: normalizeSkillCost(parseSkillAddNumber(tokens[25], 0)),
        cooldownMs: clampInt(cooldownMs, 0, MAX_GOLD),
        castingTimeMs: clampInt(castingTime === null || castingTime === NULL_ID ? 0 : castingTime, 0, MAX_GOLD),
        range: clampInt(parseSkillAddNumber(tokens[28], 0), 0, MAX_GOLD),
        circleTimeMs: clampInt(parseSkillAddNumber(tokens[29], 0), 0, MAX_GOLD),
        painTimeMs: clampInt(parseSkillAddNumber(tokens[30], 0), 0, MAX_GOLD),
        skillTimeMs: durationMs,
        skillCount: clampInt(parseSkillAddNumber(tokens[32], 1), 1, MAX_GOLD),
        comboSkillTimeMs: clampInt(parseSkillAddNumber(tokens[35], 0), 0, MAX_GOLD)
      };

      if (!props.has(skillId)) props.set(skillId, new Map());
      props.get(skillId).set(level, prop);
      rows += 1;
    }
    console.log(`[Cache] SKILL_ADD_LOAD skills=${props.size} rows=${rows}`);
  } catch (error) {
    console.warn(`[Cache] failed to load propSkillAdd.csv: ${error.message}`);
  }
  return props;
}

function skillAddPropFor(skillId, level) {
  const byLevel = SKILL_ADD_PROPS.get(skillId);
  if (!byLevel) return null;
  const requestedLevel = clampInt(level, 1, MAX_SKILL_LEVEL);
  if (byLevel.has(requestedLevel)) return byLevel.get(requestedLevel);

  let best = null;
  for (const prop of byLevel.values()) {
    if (!best || Math.abs(prop.level - requestedLevel) < Math.abs(best.level - requestedLevel)) best = prop;
  }
  return best;
}

function countBraces(text) {
  return (text.match(/{/g) ?? []).length - (text.match(/}/g) ?? []).length;
}

function parseDropArgs(args) {
  return args.split(",").map((part) => part.trim()).filter(Boolean);
}

function parseMoverDropBlock(symbol, body) {
  const id = DEFINE_OBJ_IDS.get(symbol);
  if (!id) return null;

  const table = { items: [], kinds: [], maxItems: 1 };
  const maxMatch = body.match(/\bMaxitem\s*=\s*(\d+)/);
  if (maxMatch) table.maxItems = clampInt(Number.parseInt(maxMatch[1], 10), 1, 32);

  for (const match of body.matchAll(/\bDropItem\s*\(([^)]*)\)/g)) {
    const args = parseDropArgs(match[1]);
    if (args.length < 4) continue;
    const itemId = resolveScriptValue(args[0], 0);
    if (!itemId || !ITEM_PROPS.has(itemId)) continue;
    table.items.push({
      itemId,
      probability: clampNumber(Number.parseInt(args[1], 10), 1, DROP_PROBABILITY_MAX),
      level: clampInt(Number.parseInt(args[2], 10), 0, 255),
      count: clampInt(Number.parseInt(args[3], 10), 1, 32767)
    });
  }

  for (const match of body.matchAll(/\bDropKind\s*\(([^)]*)\)/g)) {
    const args = parseDropArgs(match[1]);
    if (args.length < 3) continue;
    const kind3 = resolveScriptValue(args[0], -1);
    if (kind3 < 0) continue;
    table.kinds.push({
      kind3,
      rareMin: clampInt(Number.parseInt(args[1], 10), 0, 255),
      rareMax: clampInt(Number.parseInt(args[2], 10), 0, 255)
    });
  }

  return table.items.length || table.kinds.length ? [id, table] : null;
}

function loadMoverDrops() {
  const drops = new Map();
  try {
    const text = readTextFileAuto(PROP_MOVER_EX_PATH);
    let symbol = null;
    let depth = 0;
    let lines = [];

    const finishBlock = () => {
      const parsed = parseMoverDropBlock(symbol, lines.join("\n"));
      if (parsed) drops.set(parsed[0], parsed[1]);
      symbol = null;
      depth = 0;
      lines = [];
    };

    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.replace(/\/\/.*$/, "");
      const stripped = line.trim();
      if (!stripped) continue;

      if (depth === 0) {
        if (symbol && stripped.startsWith("{")) {
          depth = 1;
          const rest = line.slice(line.indexOf("{") + 1);
          if (rest.trim()) lines.push(rest);
          depth += countBraces(rest);
          if (depth <= 0) finishBlock();
          continue;
        }

        const match = stripped.match(/^(MI_[A-Z0-9_]+)\b/);
        if (!match) continue;
        symbol = match[1];
        lines = [];
        const openAt = line.indexOf("{");
        if (openAt >= 0) {
          depth = 1;
          const rest = line.slice(openAt + 1);
          if (rest.trim()) lines.push(rest);
          depth += countBraces(rest);
          if (depth <= 0) finishBlock();
        }
        continue;
      }

      depth += countBraces(line);
      lines.push(depth <= 0 ? line.replace(/}\s*$/, "") : line);
      if (depth <= 0) finishBlock();
    }

    console.log(`[Cache] DROP_LOAD movers=${drops.size}`);
  } catch (error) {
    console.warn(`[Cache] failed to load mover drops: ${error.message}`);
  }
  return drops;
}

function countVendorRules(shops) {
  let count = 0;
  for (const shop of shops.values()) {
    for (const rules of shop.rulesByTab.values()) count += rules.length;
    for (const direct of shop.directByTab.values()) count += direct.length;
  }
  return count;
}

function parseCharacterBlock(lines) {
  const text = lines.join("\n").replace(/\/\/.*$/gm, "");
  const rulesByTab = new Map();
  const directByTab = new Map();
  const vendorTypeMatch = text.match(/SetVenderType\s*\(\s*(-?\d+)\s*\)/);

  for (const match of text.matchAll(/AddVend(?:e|o)rItem\s*\(\s*(\d+)\s*,\s*([A-Z0-9_]+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)/g)) {
    const tab = clampInt(Number.parseInt(match[1], 10), 0, MAX_VENDOR_INVENTORY_TAB - 1);
    const rule = {
      tab,
      kind3: resolveScriptValue(match[2], -1),
      job: Number.parseInt(match[3], 10),
      rareMin: Number.parseInt(match[4], 10),
      rareMax: Number.parseInt(match[5], 10),
      totalNum: Number.parseInt(match[6], 10)
    };
    if (rule.kind3 < 0) continue;
    if (!rulesByTab.has(tab)) rulesByTab.set(tab, []);
    rulesByTab.get(tab).push(rule);
  }

  for (const match of text.matchAll(/AddVendorItemLang\s*\(([^)]*)\)/g)) {
    const args = parseDropArgs(match[1]);
    if (args.length < 8) continue;
    const tab = clampInt(Number.parseInt(args[2], 10), 0, MAX_VENDOR_INVENTORY_TAB - 1);
    const rule = {
      tab,
      kind3: resolveScriptValue(args[3], -1),
      job: Number.parseInt(args[4], 10),
      rareMin: Number.parseInt(args[5], 10),
      rareMax: Number.parseInt(args[6], 10),
      totalNum: Number.parseInt(args[7], 10),
      lang: args[0],
      subLang: Number.parseInt(args[1], 10)
    };
    if (rule.kind3 < 0) continue;
    if (!rulesByTab.has(tab)) rulesByTab.set(tab, []);
    rulesByTab.get(tab).push(rule);
  }

  for (const match of text.matchAll(/AddVend(?:e|o)rItem2\s*\(\s*(\d+)\s*,\s*([A-Z0-9_]+)/g)) {
    const tab = clampInt(Number.parseInt(match[1], 10), 0, MAX_VENDOR_INVENTORY_TAB - 1);
    const itemId = resolveScriptValue(match[2], 0);
    if (!itemId) continue;
    if (!directByTab.has(tab)) directByTab.set(tab, []);
    directByTab.get(tab).push(itemId);
  }

  return {
    vendorType: vendorTypeMatch ? Number.parseInt(vendorTypeMatch[1], 10) : 0,
    rulesByTab,
    directByTab
  };
}

function loadCharacterVendorShops() {
  const shops = new Map();
  try {
    const text = readTextFileAuto(CHARACTER_INC_PATH);
    const lines = text.split(/\r?\n/);
    let pendingKey = "";
    let currentKey = "";
    let depth = 0;
    let blockLines = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!currentKey) {
        const keyMatch = trimmed.match(/^([A-Za-z][A-Za-z0-9_]*)(?:\s+\/\/.*)?$/);
        if (keyMatch) pendingKey = keyMatch[1];
        if (pendingKey && trimmed === "{") {
          currentKey = pendingKey;
          pendingKey = "";
          depth = 1;
          blockLines = [];
        }
        continue;
      }

      blockLines.push(line);
      depth += (line.match(/\{/g) ?? []).length;
      depth -= (line.match(/\}/g) ?? []).length;
      if (depth > 0) continue;

      const shop = parseCharacterBlock(blockLines);
      if (shop.rulesByTab.size > 0 || shop.directByTab.size > 0) {
        shops.set(currentKey, { key: currentKey, ...shop });
      }
      currentKey = "";
      blockLines = [];
      depth = 0;
    }
    console.log(`[Cache] SHOP_LOAD npcs=${shops.size} rules=${countVendorRules(shops)} itemProps=${ITEM_PROPS.size}`);
  } catch (error) {
    console.warn(`[Cache] failed to load character vendor shops: ${error.message}`);
  }
  return shops;
}

function parseNpcBuffBlock(lines) {
  const text = lines.join("\n").replace(/\/\/.*$/gm, "");
  const buffs = [];

  for (const match of text.matchAll(/SetBuffSkill\s*\(([^)]*)\)/g)) {
    const args = parseDropArgs(match[1]);
    if (args.length < 5) continue;
    const skillId = resolveScriptValue(args[0], 0);
    if (!skillId) continue;
    buffs.push({
      skillId,
      level: clampInt(Number.parseInt(args[1], 10), 1, MAX_SKILL_LEVEL),
      minLevel: clampInt(Number.parseInt(args[2], 10), 1, 255),
      maxLevel: clampInt(Number.parseInt(args[3], 10), 1, 255),
      durationMs: clampInt(Number.parseInt(args[4], 10), 1000, 24 * 60 * 60 * 1000)
    });
  }

  return buffs;
}

function loadCharacterNpcBuffs() {
  const buffsByNpc = new Map();
  try {
    const text = readTextFileAuto(CHARACTER_INC_PATH);
    const lines = text.split(/\r?\n/);
    let pendingKey = "";
    let currentKey = "";
    let depth = 0;
    let blockLines = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!currentKey) {
        const keyMatch = trimmed.match(/^([A-Za-z][A-Za-z0-9_]*)(?:\s+\/\/.*)?$/);
        if (keyMatch) pendingKey = keyMatch[1];
        if (pendingKey && trimmed === "{") {
          currentKey = pendingKey;
          pendingKey = "";
          depth = 1;
          blockLines = [];
        }
        continue;
      }

      blockLines.push(line);
      depth += (line.match(/\{/g) ?? []).length;
      depth -= (line.match(/\}/g) ?? []).length;
      if (depth > 0) continue;

      const buffs = parseNpcBuffBlock(blockLines);
      if (buffs.length > 0) buffsByNpc.set(currentKey, buffs);
      currentKey = "";
      blockLines = [];
      depth = 0;
    }
    const count = [...buffsByNpc.values()].reduce((sum, buffs) => sum + buffs.length, 0);
    console.log(`[Cache] NPC_BUFF_LOAD npcs=${buffsByNpc.size} buffs=${count}`);
  } catch (error) {
    console.warn(`[Cache] failed to load npc buffs: ${error.message}`);
  }
  return buffsByNpc;
}

function characterTextValue(id) {
  return CHARACTER_TEXT_BY_ID.get(id)?.trim() ?? "";
}

function parseCharacterDefinitionBlock(lines) {
  const text = lines.join("\n").replace(/\/\/.*$/gm, "");
  const dialogMatch = text.match(/m_szDialog\s*=\s*"([^"]+)"/);
  const imageMatch = text.match(/SetImage\s*\(\s*(IDS_CHARACTER_INC_[0-9]+)\s*\)/s);
  const nameMatch = text.match(/SetName\s*\(\s*(IDS_CHARACTER_INC_[0-9]+)\s*\)/s);
  const menus = [...text.matchAll(/AddMenu(?:Lang)?\s*\([^)]*(MMI_[A-Z0-9_]+)/g)]
    .map((match) => match[1])
    .filter((menu, index, values) => values.indexOf(menu) === index);
  const vendorSlots = [...text.matchAll(/AddVendorSlot(?:Lang)?\s*\([^)]*(\d+)\s*,\s*(IDS_CHARACTER_INC_[0-9]+)\s*\)/g)]
    .map((match) => ({
      tab: clampInt(Number.parseInt(match[1], 10), 0, MAX_VENDOR_INVENTORY_TAB - 1),
      labelId: match[2],
      label: characterTextValue(match[2])
    }));
  const teleports = [...text.matchAll(/AddTeleport\s*\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/g)]
    .map((match, index) => {
      const x = finiteNumber(Number.parseFloat(match[1]), WORLD_ORIGIN.x);
      const z = finiteNumber(Number.parseFloat(match[2]), WORLD_ORIGIN.z);
      return {
        index,
        worldId: WORLD_MADRIGAL,
        pos: { x, y: WORLD_ORIGIN.y, z }
      };
    });
  const structureMatch = text.match(/m_nStructure\s*=\s*(SRT_[A-Z0-9_]+)/);
  const outputMatch = text.match(/SetOutput\s*\(\s*(true|false)\s*\)/i);
  return {
    dialog: dialogMatch ? dialogMatch[1] : "",
    imageId: imageMatch ? imageMatch[1] : "",
    image: imageMatch ? characterTextValue(imageMatch[1]) : "",
    nameId: nameMatch ? nameMatch[1] : "",
    displayName: nameMatch ? characterTextValue(nameMatch[1]) : "",
    menus,
    vendorSlots,
    teleports,
    structure: structureMatch ? structureMatch[1] : "",
    output: outputMatch ? outputMatch[1].toLowerCase() !== "false" : true,
    hasDialog: menus.includes("MMI_DIALOG"),
    hasTrade: menus.includes("MMI_TRADE"),
    hasNpcBuff: menus.includes("MMI_NPC_BUFF"),
    hasTeleporter: menus.includes("MMI_TELEPORTER")
  };
}

function loadCharacterTextEntries() {
  const entries = new Map();
  try {
    const text = readTextFileAuto(CHARACTER_TXT_PATH);
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("//")) continue;
      const match = line.match(/^(IDS_CHARACTER_INC_[0-9]+)\s+(.+)$/);
      if (!match) continue;
      entries.set(match[1], match[2].trim());
    }
  } catch (error) {
    console.warn(`[Cache] failed to load character text: ${error.message}`);
  }
  return entries;
}

function loadCharacterDefinitions() {
  const definitions = new Map();
  try {
    const text = readTextFileAuto(CHARACTER_INC_PATH);
    const lines = text.split(/\r?\n/);
    let pendingKey = "";
    let currentKey = "";
    let depth = 0;
    let blockLines = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!currentKey) {
        const keyMatch = trimmed.match(/^([A-Za-z][A-Za-z0-9_]*)(?:\s+\/\/.*)?$/);
        if (keyMatch) pendingKey = keyMatch[1];
        if (pendingKey && trimmed === "{") {
          currentKey = pendingKey;
          pendingKey = "";
          depth = 1;
          blockLines = [];
        }
        continue;
      }

      blockLines.push(line);
      depth += (line.match(/\{/g) ?? []).length;
      depth -= (line.match(/\}/g) ?? []).length;
      if (depth > 0) continue;

      const parsed = parseCharacterDefinitionBlock(blockLines);
      definitions.set(currentKey, { key: currentKey, ...parsed });
      currentKey = "";
      blockLines = [];
      depth = 0;
    }
    console.log(`[Cache] CHARACTER_LOAD npcs=${definitions.size}`);
  } catch (error) {
    console.warn(`[Cache] failed to load character definitions: ${error.message}`);
  }
  return definitions;
}

function loadQuestNpcPositionHints() {
  const hints = new Map();
  try {
    const files = fs.readdirSync(RESOURCE_DIR)
      .filter((fileName) => /^propQuest.*\.inc$/i.test(fileName));

    for (const fileName of files) {
      const text = readTextFileAuto(path.join(RESOURCE_DIR, fileName));
      for (const match of text.matchAll(/SetEndCondCharacter\s*\(\s*"([^"]+)"\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g)) {
        const key = match[1];
        if (!CHARACTER_DEFINITIONS.has(key)) continue;

        const x = Number.parseFloat(match[2]);
        const z = Number.parseFloat(match[3]);
        if (!Number.isFinite(x) || !Number.isFinite(z) || x < 0 || z < 0) continue;

        const roundedKey = `${Math.round(x)}:${Math.round(z)}`;
        if (!hints.has(key)) hints.set(key, new Map());
        const positions = hints.get(key);
        const current = positions.get(roundedKey) ?? { x, y: WORLD_ORIGIN.y, z, count: 0, source: fileName };
        current.count += 1;
        positions.set(roundedKey, current);
      }
    }

    const bestHints = new Map();
    for (const [key, positions] of hints.entries()) {
      const best = [...positions.values()].sort((a, b) => b.count - a.count)[0];
      if (best) bestHints.set(key, best);
    }
    console.log(`[Cache] QUEST_NPC_POS_LOAD npcs=${bestHints.size}`);
    return bestHints;
  } catch (error) {
    console.warn(`[Cache] failed to load quest npc positions: ${error.message}`);
    return new Map();
  }
}

function buildShopItemsForCharacterKey(characterKey) {
  const shop = CHARACTER_VENDOR_SHOPS.get(characterKey);
  if (!shop) return [];

  const result = [];
  for (let tab = 0; tab < MAX_VENDOR_INVENTORY_TAB; tab += 1) {
    const tabItems = [];
    for (const rule of shop.rulesByTab.get(tab) ?? []) {
      const items = [...ITEM_PROPS.values()]
        .filter((item) => (
          item.kind3 === rule.kind3 &&
          item.itemRare >= rule.rareMin &&
          item.itemRare <= rule.rareMax &&
          item.shopAble !== -1 &&
          (rule.job === -1 || item.job === rule.job)
        ))
        .sort((a, b) => (a.kind1 - b.kind1) || (a.itemRare - b.itemRare) || (a.id - b.id));
      tabItems.push(...items);
    }

    for (const itemId of shop.directByTab.get(tab) ?? []) {
      const item = ITEM_PROPS.get(itemId);
      if (item) tabItems.push(item);
    }

    const seen = new Set();
    let slot = 0;
    for (const item of tabItems) {
      if (seen.has(item.id) || slot >= MAX_VENDOR_INVENTORY) continue;
      seen.add(item.id);
      result.push({
        tab,
        slot,
        itemId: item.id,
        count: item.packMax,
        price: item.cost,
        name: item.symbol
      });
      slot += 1;
    }
  }
  return result;
}

function npcShopItems(object) {
  if (!object?.characterKey) return [];
  const items = buildShopItemsForCharacterKey(object.characterKey);
  if (items.length > 0) return items;
  return isBobokuCharacterKey(object.characterKey) ? BABARIO_SHOP : [];
}

function itemEquipPart(itemId) {
  const hardcodedPart = ITEM_PART.get(itemId);
  if (hardcodedPart !== undefined) return hardcodedPart;
  const propPart = ITEM_PROPS.get(itemId)?.parts;
  return Number.isInteger(propPart) && propPart >= 0 && propPart < MAX_HUMAN_PARTS
    ? propPart
    : undefined;
}

function itemEquipParts(itemId) {
  const hardcodedPart = ITEM_PART.get(itemId);
  if (hardcodedPart !== undefined) return [hardcodedPart];
  const item = ITEM_PROPS.get(itemId);
  const parts = [];
  for (const part of [item?.parts, item?.partSub]) {
    if (Number.isInteger(part) && part >= 0 && part < MAX_HUMAN_PARTS && !parts.includes(part)) {
      parts.push(part);
    }
  }
  return parts;
}

function itemCanEquipPart(itemId, part) {
  return itemEquipParts(itemId).includes(part);
}

function preferredEquipPart(client, itemId, requestedPart = -1) {
  const parts = itemEquipParts(itemId);
  const item = ITEM_PROPS.get(itemId);
  if (item?.handed === HD_TWO && parts.includes(PARTS.RWEAPON)) return PARTS.RWEAPON;
  if (requestedPart >= 0 && parts.includes(requestedPart)) return requestedPart;
  return parts.find((part) => !client.itemRecords?.some((record) => record.part === part)) ?? parts[0];
}

function moverProp(index) {
  return MOVER_PROPS.get(index) ?? null;
}

function moverMaxHp(index) {
  const prop = moverProp(index);
  if (prop?.hp) return clampInt(prop.hp, 1, 2000000000);
  if (index === MI_BURUDENG1 || index === MI_BURUDENG2) return 160;
  if (index === MI_MUSHPANG1 || index === MI_MUSHPANG2) return 120;
  return 90;
}

function moverReward(index) {
  const prop = moverProp(index);
  const level = Math.max(1, finiteInt(prop?.level, 1));
  const exp = prop?.exp > 0 ? prop.exp : level * 10;
  const gold = prop?.gold > 0 ? prop.gold : level * 15;
  return { level, exp: clampInt(exp, 1, MAX_GOLD), gold: clampInt(gold, 1, MAX_GOLD) };
}

function moverBelligerence(index, characterKey = "") {
  if (characterKey) return BELLI_PEACEFUL;
  const prop = moverProp(index);
  if (prop?.belligerenceToken === "BELLI_PEACEFUL") return BELLI_PEACEFUL;
  return prop?.isMonster ? BELLI_MELEE2X : BELLI_PEACEFUL;
}

function readCString(buffer, offset, size) {
  const end = Math.min(offset + size, buffer.length);
  let nullAt = offset;
  while (nullAt < end && buffer[nullAt] !== 0) nullAt += 1;
  return buffer.subarray(offset, nullAt).toString("latin1").trim();
}

function finiteInt(value, fallback = 0) {
  return Number.isFinite(value) ? Math.trunc(value) : fallback;
}

function clampInt(value, min, max) {
  return Math.max(min, Math.min(max, finiteInt(value, min)));
}

function finiteNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, finiteNumber(value, min)));
}

function isValidSkillId(skill) {
  return Number.isFinite(skill) && skill > 0 && skill !== NULL_ID;
}

function normalizeSkillSlot(entry, fallbackSkill = NULL_ID) {
  let skill = fallbackSkill;
  let level = 0;
  if (typeof entry === "number") {
    skill = entry;
  } else if (entry && typeof entry === "object") {
    skill = entry.skill ?? entry.dwSkill ?? entry.id ?? fallbackSkill;
    level = entry.level ?? entry.dwLevel ?? 0;
  }

  skill = finiteInt(skill, fallbackSkill);
  level = finiteInt(level, 0);
  if (!isValidSkillId(skill)) return { skill: NULL_ID, level: 0 };
  return { skill, level: clampInt(level, 0, MAX_SKILL_LEVEL) };
}

function characterSkillSlots(character) {
  const raw = Array.isArray(character?.skills) ? character.skills : [];
  const slots = [];
  let changed = !Array.isArray(character?.skills) || character.skills.length !== MAX_SKILL_JOB;

  for (let i = 0; i < MAX_SKILL_JOB; i += 1) {
    const fallbackSkill = i < MAX_JOB_SKILL ? DEFAULT_VAGRANT_SKILLS[i] : NULL_ID;
    const slot = normalizeSkillSlot(raw[i], fallbackSkill);
    if (i < MAX_JOB_SKILL && slot.skill === NULL_ID) slot.skill = DEFAULT_VAGRANT_SKILLS[i];
    slots.push(slot);
    const current = raw[i];
    if (!current || current.skill !== slot.skill || current.level !== slot.level) changed = true;
  }

  if (character && changed) character.skills = slots;
  return slots;
}

function buildFirstJobSkillSlots(job) {
  const option = FIRST_JOB_BY_ID.get(job);
  const slots = Array.from({ length: MAX_SKILL_JOB }, () => ({ skill: NULL_ID, level: 0 }));
  DEFAULT_VAGRANT_SKILLS.forEach((skill, index) => {
    if (index < MAX_JOB_SKILL) slots[index] = { skill, level: 0 };
  });

  if (!option) return slots;
  option.skills.slice(0, MAX_SKILL_JOB - MAX_JOB_SKILL).forEach((skill, index) => {
    slots[MAX_JOB_SKILL + index] = { skill, level: 0 };
  });
  return slots;
}

function totalCharacterSkillLevels(character) {
  return characterSkillSlots(character)
    .reduce((sum, slot) => sum + (isValidSkillId(slot.skill) ? clampInt(slot.level, 0, MAX_SKILL_LEVEL) : 0), 0);
}

function randomInt(min, max) {
  const low = Math.min(finiteInt(min, 0), finiteInt(max, 0));
  const high = Math.max(finiteInt(min, 0), finiteInt(max, 0));
  return low + Math.floor(Math.random() * (high - low + 1));
}

function readClientHeader(payload) {
  const reader = new PacketReader(payload);
  const dpid = reader.u32();
  const type = reader.u32();
  return { reader, dpid, type };
}

function statPointGainForLevel(level) {
  return clampInt(EXP_CHARACTER_GP[level] ?? 2, 0, 100);
}

function maxLevelForCharacter(character) {
  const job = clampInt(character?.job ?? JOB_VAGRANT, 0, MAX_JOB - 1);
  return job === JOB_VAGRANT ? MAX_VAGRANT_LEVEL : MAX_CHARACTER_LEVEL;
}

function totalStatPointsForLevel(level) {
  const maxLevel = clampInt(level, 1, MAX_CHARACTER_LEVEL);
  let total = 0;
  for (let i = 2; i <= maxLevel; i += 1) total += statPointGainForLevel(i);
  return total;
}

function statPointsSpent(character) {
  return Math.max(0, finiteInt(character.str, 15) - 15)
    + Math.max(0, finiteInt(character.sta, 15) - 15)
    + Math.max(0, finiteInt(character.dex, 15) - 15)
    + Math.max(0, finiteInt(character.int, 15) - 15);
}

function characterJobProp(character) {
  const job = clampInt(character?.job ?? JOB_VAGRANT, 0, MAX_JOB - 1);
  return JOB_PROPS.get(job) ?? JOB_PROPS.get(JOB_VAGRANT) ?? {
    factorMaxHp: 0.9,
    factorMaxMp: 0.3,
    factorMaxFp: 0.3
  };
}

function normalizeCharacterProgress(character) {
  if (!character) return false;
  let changed = false;
  if (normalizeCharacterSkills(character)) changed = true;
  for (const key of ["str", "sta", "dex", "int"]) {
    if (!Number.isFinite(character[key])) {
      character[key] = 15;
      changed = true;
    }
  }

  character.level = clampInt(character.level, 1, maxLevelForCharacter(character));
  const computedRemain = Math.max(0, totalStatPointsForLevel(character.level) - statPointsSpent(character));
  if (!Number.isFinite(character.remainGP)) {
    character.remainGP = computedRemain;
    changed = true;
  } else if (character.remainGP === 0 && computedRemain > 0 && statPointsSpent(character) === 0) {
    character.remainGP = computedRemain;
    changed = true;
  } else {
    const nextRemain = clampInt(character.remainGP, 0, 32767);
    if (nextRemain !== character.remainGP) {
      character.remainGP = nextRemain;
      changed = true;
    }
  }
  return changed;
}

function characterMaxPoints(character, bonus = null) {
  const level = clampInt(character.level, 1, maxLevelForCharacter(character));
  const str = clampInt(character.str + (bonus?.str ?? 0), 1, 32767);
  const sta = clampInt(character.sta + (bonus?.sta ?? 0), 1, 32767);
  const dex = clampInt(character.dex + (bonus?.dex ?? 0), 1, 32767);
  const intStat = clampInt(character.int + (bonus?.int ?? 0), 1, 32767);
  const jobProp = characterJobProp(character);
  const hpFactor = Number.isFinite(jobProp.factorMaxHp) ? jobProp.factorMaxHp : 0.9;
  const mpFactor = Number.isFinite(jobProp.factorMaxMp) ? jobProp.factorMaxMp : 0.3;
  const fpFactor = Number.isFinite(jobProp.factorMaxFp) ? jobProp.factorMaxFp : 0.3;
  const baseHp = Math.floor((((hpFactor * level) / 2) * ((level + 1) / 4) * (1 + sta / 50)) + sta * 10 + 80);
  const baseMp = Math.floor(((((level * 2) + (intStat * 8)) * mpFactor) + 22) + (intStat * mpFactor));
  const baseFp = Math.floor((((level * 2) + (sta * 6)) * fpFactor) + (sta * fpFactor));
  const hp = Math.floor(((baseHp + (bonus?.hp ?? 0)) * (100 + (bonus?.hpRate ?? 0))) / 100);
  const mp = Math.floor(((baseMp + (bonus?.mp ?? 0)) * (100 + (bonus?.mpRate ?? 0))) / 100);
  const fp = Math.floor(((baseFp + (bonus?.fp ?? 0)) * (100 + (bonus?.fpRate ?? 0))) / 100);
  return {
    hp: clampInt(hp, 1, 0x7fffffff),
    mp: clampInt(mp, 1, 0xffff),
    fp: clampInt(fp, 1, 0xffff),
    str,
    sta,
    dex,
    int: intStat,
    level
  };
}

function legacyCharacterMaxPoints(character, bonus = null) {
  const level = clampInt(character.level, 1, maxLevelForCharacter(character));
  const sta = clampInt(character.sta + (bonus?.sta ?? 0), 1, 32767);
  const intStat = clampInt(character.int + (bonus?.int ?? 0), 1, 32767);
  const baseHp = Math.floor((((0.9 * level) / 2) * ((level + 1) / 4) * (1 + sta / 50)) + sta * 10 + 80);
  const baseMp = Math.floor((((level * 2) + (intStat * 8)) * 0.3) + 22 + (intStat * 0.3));
  const baseFp = Math.floor((((level * 2) + (sta * 6)) * 0.3) + (sta * 0.3));
  return {
    hp: clampInt(Math.floor((baseHp * (100 + (bonus?.hpRate ?? 0))) / 100) + (bonus?.hp ?? 0), 1, 0x7fffffff),
    mp: clampInt(Math.floor((baseMp * (100 + (bonus?.mpRate ?? 0))) / 100) + (bonus?.mp ?? 0), 1, 0xffff),
    fp: clampInt(Math.floor((baseFp * (100 + (bonus?.fpRate ?? 0))) / 100) + (bonus?.fp ?? 0), 1, 0xffff)
  };
}

function cleanupRuntimeBuffs(client) {
  if (!client?.runtimeBuffs) return;
  const now = Date.now();
  for (const [skillId, buff] of client.runtimeBuffs.entries()) {
    if ((buff.expireAt ?? 0) <= now) client.runtimeBuffs.delete(skillId);
  }
}

function emptyCharacterBonuses() {
  return {
    str: 0,
    sta: 0,
    dex: 0,
    int: 0,
    hp: 0,
    mp: 0,
    fp: 0,
    hpRate: 0,
    mpRate: 0,
    fpRate: 0,
    bowDmg: 0,
    yoyoDmg: 0,
    physicalDmg: 0,
    attackPower: 0,
    attackPowerRate: 0,
    attackSpeed: 0,
    attackSpeedRate: 0,
    criticalChance: 0,
    criticalBonus: 0,
    adjDef: 0,
    speed: 0,
    blockRange: 0,
    blockMelee: 0,
    hitRate: 0,
    resistMagic: 0,
    resistMagicRate: 0,
    chanceStun: 0,
    hawkeyeRate: 0,
    mpDecRate: 0,
    fpDecRate: 0
  };
}

function addBonusEffect(total, dst, value) {
  const amount = finiteInt(value, 0);
  if (amount === 0) return;
  if (dst === DST_STR) total.str += amount;
  else if (dst === DST_STA) total.sta += amount;
  else if (dst === DST_DEX) total.dex += amount;
  else if (dst === DST_INT) total.int += amount;
  else if (dst === DST_STAT_ALLUP) {
    total.str += amount;
    total.sta += amount;
    total.dex += amount;
    total.int += amount;
  } else if (dst === DST_HP_MAX) total.hp += amount;
  else if (dst === DST_MP_MAX) total.mp += amount;
  else if (dst === DST_FP_MAX) total.fp += amount;
  else if (dst === DST_HP_MAX_RATE) total.hpRate += amount;
  else if (dst === DST_MP_MAX_RATE) total.mpRate += amount;
  else if (dst === DST_FP_MAX_RATE) total.fpRate += amount;
  else if (dst === DST_BOW_DMG || dst === DST_BOWMASTER_DMG) total.bowDmg += amount;
  else if (dst === DST_YOY_DMG || dst === DST_YOYOMASTER_DMG) total.yoyoDmg += amount;
  else if (dst === DST_CHR_DMG) total.physicalDmg += amount;
  else if (dst === DST_ATKPOWER) total.attackPower += amount;
  else if (dst === DST_ATKPOWER_RATE) total.attackPowerRate += amount;
  else if (dst === DST_ATTACKSPEED) total.attackSpeed += amount;
  else if (dst === DST_ATTACKSPEED_RATE) total.attackSpeedRate += amount;
  else if (dst === DST_CHR_CHANCECRITICAL) total.criticalChance += amount;
  else if (dst === DST_CRITICAL_BONUS) total.criticalBonus += amount;
  else if (dst === DST_ADJDEF) total.adjDef += amount;
  else if (dst === DST_SPEED || dst === DST_LOCOMOTION) total.speed += amount;
  else if (dst === DST_BLOCK_RANGE) total.blockRange += amount;
  else if (dst === DST_BLOCK_MELEE) total.blockMelee += amount;
  else if (dst === DST_ADJ_HITRATE) total.hitRate += amount;
  else if (dst === DST_RESIST_MAGIC) total.resistMagic += amount;
  else if (dst === DST_RESIST_MAGIC_RATE) total.resistMagicRate += amount;
  else if (dst === DST_CHR_CHANCESTUN) total.chanceStun += amount;
  else if (dst === DST_HAWKEYE_RATE) total.hawkeyeRate += amount;
  else if (dst === DST_MP_DEC_RATE) total.mpDecRate += amount;
  else if (dst === DST_FP_DEC_RATE) total.fpDecRate += amount;
}

function mergeCharacterBonuses(...bonuses) {
  const total = emptyCharacterBonuses();
  for (const bonus of bonuses) {
    if (!bonus) continue;
    for (const key of Object.keys(total)) total[key] += finiteInt(bonus[key], 0);
  }
  return total;
}

function cloneCharacterBonuses(bonus = null) {
  return mergeCharacterBonuses(bonus ?? emptyCharacterBonuses());
}

function bonusDestParamEntries(bonus = null) {
  const safeBonus = bonus ?? emptyCharacterBonuses();
  return [
    [DST_STR, safeBonus.str],
    [DST_STA, safeBonus.sta],
    [DST_DEX, safeBonus.dex],
    [DST_INT, safeBonus.int],
    [DST_HP_MAX, safeBonus.hp],
    [DST_MP_MAX, safeBonus.mp],
    [DST_FP_MAX, safeBonus.fp],
    [DST_HP_MAX_RATE, safeBonus.hpRate],
    [DST_MP_MAX_RATE, safeBonus.mpRate],
    [DST_FP_MAX_RATE, safeBonus.fpRate],
    [DST_BOW_DMG, safeBonus.bowDmg],
    [DST_YOY_DMG, safeBonus.yoyoDmg],
    [DST_CHR_DMG, safeBonus.physicalDmg],
    [DST_ATKPOWER, safeBonus.attackPower],
    [DST_ATKPOWER_RATE, safeBonus.attackPowerRate],
    [DST_ATTACKSPEED, safeBonus.attackSpeed],
    [DST_ATTACKSPEED_RATE, safeBonus.attackSpeedRate],
    [DST_CHR_CHANCECRITICAL, safeBonus.criticalChance],
    [DST_CRITICAL_BONUS, safeBonus.criticalBonus],
    [DST_ADJDEF, safeBonus.adjDef],
    [DST_SPEED, safeBonus.speed],
    [DST_BLOCK_RANGE, safeBonus.blockRange],
    [DST_BLOCK_MELEE, safeBonus.blockMelee],
    [DST_ADJ_HITRATE, safeBonus.hitRate],
    [DST_RESIST_MAGIC, safeBonus.resistMagic],
    [DST_RESIST_MAGIC_RATE, safeBonus.resistMagicRate],
    [DST_CHR_CHANCESTUN, safeBonus.chanceStun],
    [DST_HAWKEYE_RATE, safeBonus.hawkeyeRate],
    [DST_MP_DEC_RATE, safeBonus.mpDecRate],
    [DST_FP_DEC_RATE, safeBonus.fpDecRate]
  ].map(([dst, value]) => ({ dst, value: finiteInt(value, 0) }));
}

function bonusDestParamDeltas(previous = null, next = null) {
  const prevByDst = new Map(bonusDestParamEntries(previous).map((entry) => [entry.dst, entry.value]));
  return bonusDestParamEntries(next)
    .map((entry) => ({
      dst: entry.dst,
      value: entry.value - (prevByDst.get(entry.dst) ?? 0)
    }))
    .filter((entry) => entry.value !== 0);
}

function equipmentBonuses(character, records = null) {
  if (!character) return emptyCharacterBonuses();
  const total = emptyCharacterBonuses();
  const equipped = equippedItemRecords(character, records);

  for (const record of equipped) {
    for (const effect of ITEM_PROPS.get(record.itemId)?.effects ?? []) {
      if (effect.value !== null) addBonusEffect(total, effect.dst, effect.value);
    }
    const accessoryEffects = ACCESSORY_BONUSES
      .get(record.itemId)
      ?.get(clampInt(record.abilityOption ?? 0, 0, 20)) ?? [];
    for (const effect of accessoryEffects) addBonusEffect(total, effect.dst, effect.value);
  }

  for (const set of SET_ITEM_BONUSES) {
    let pieces = 0;
    for (const record of equipped) {
      if (set.items.has(record.itemId)) pieces += 1;
    }
    if (pieces <= 0) continue;
    for (const effect of set.effects) {
      if (pieces >= effect.requiredPieces) addBonusEffect(total, effect.dst, effect.value);
    }
  }

  addArmorSetUpgradeBonuses(total, equipped);

  return total;
}

function armorSetUpgradeLevel(equipped) {
  const parts = [PARTS.UPPER_BODY, PARTS.HAND, PARTS.FOOT, PARTS.CAP];
  let level = Number.POSITIVE_INFINITY;
  for (const part of parts) {
    const record = equipped.find((item) => item.part === part);
    if (!record) return 0;
    level = Math.min(level, clampInt(record.abilityOption ?? 0, 0, 20));
  }
  return Number.isFinite(level) ? level : 0;
}

function addArmorSetUpgradeBonuses(total, equipped) {
  const level = armorSetUpgradeLevel(equipped);
  if (level <= 0) return;
  const bonus = SET_UPGRADE_BONUSES.get(Math.min(level, 10));
  if (!bonus) return;
  if (bonus.hitRate) total.hitRate += bonus.hitRate;
  if (bonus.block) {
    total.blockRange += bonus.block;
    total.blockMelee += bonus.block;
  }
  if (bonus.hpRate) total.hpRate += bonus.hpRate;
  if (bonus.allStats) {
    total.str += bonus.allStats;
    total.sta += bonus.allStats;
    total.dex += bonus.allStats;
    total.int += bonus.allStats;
  }
}

function runtimeBuffBonuses(client) {
  cleanupRuntimeBuffs(client);
  const total = emptyCharacterBonuses();
  for (const buff of client?.runtimeBuffs?.values() ?? []) {
    const prop = skillAddPropFor(buff.skillId, buff.level);
    const effects = buff.effects?.length ? buff.effects : (prop?.effects ?? []);
    if (effects.length > 0) {
      for (const effect of effects) addBonusEffect(total, effect.dst, effect.value);
      continue;
    }

    const rule = NPC_BUFF_BONUSES.get(buff.skillId);
    if (!rule) continue;
    const level = clampInt(buff.level, 1, MAX_SKILL_LEVEL);
    total.str += (rule.str ?? 0) + ((rule.strPerLevel ?? 0) * level);
    total.sta += (rule.sta ?? 0) + ((rule.staPerLevel ?? 0) * level);
    total.dex += (rule.dex ?? 0) + ((rule.dexPerLevel ?? 0) * level);
    total.int += (rule.int ?? 0) + ((rule.intPerLevel ?? 0) * level);
    total.hp += (rule.hp ?? 0) + ((rule.hpPerLevel ?? 0) * level);
    total.mp += (rule.mp ?? 0) + ((rule.mpPerLevel ?? 0) * level);
    total.fp += (rule.fp ?? 0) + ((rule.fpPerLevel ?? 0) * level);
  }
  return total;
}

function totalCharacterBonuses(client) {
  return mergeCharacterBonuses(
    runtimeBuffBonuses(client),
    equipmentBonuses(client?.character, client?.itemRecords)
  );
}

function clientVitalBonuses(client, bonus = null) {
  return mergeCharacterBonuses(
    bonus ?? totalCharacterBonuses(client),
    equipmentBonuses(client?.character, client?.itemRecords)
  );
}

function clientMaxVitalPoints(client, bonus = null) {
  return characterMaxPoints(client.character, clientVitalBonuses(client, bonus));
}

function findCharacter(state, account, playerId, slot) {
  const entry = state.getAccount(account);
  return entry.characters.find((character) => character.id === playerId)
    ?? entry.characters.find((character) => character.slot === slot)
    ?? null;
}

function ensureCharacterItems(character) {
  if (!Array.isArray(character.inventory)) character.inventory = [];
  if (!Array.isArray(character.equipment)) character.equipment = [];
}

function stackMaxForItem(itemId) {
  return STACK_MAX_BY_ITEM.get(itemId) ?? clampInt(ITEM_PROPS.get(itemId)?.packMax ?? 1, 1, 32767);
}

function normalizeInventoryEntry(entry) {
  if (typeof entry === "number") {
    return { itemId: entry, count: 1, abilityOption: 0 };
  }
  if (entry && typeof entry === "object") {
    const itemId = finiteInt(entry.itemId ?? entry.id, 0);
    if (itemId > 0) {
      return {
        itemId,
        count: clampInt(entry.count ?? entry.num ?? 1, 1, 32767),
        abilityOption: clampInt(entry.abilityOption ?? entry.upgrade ?? 0, 0, 20)
      };
    }
  }
  return null;
}

function normalizeEquipmentEntry(entry) {
  if (typeof entry === "number") {
    return { itemId: entry, count: 1, part: null, abilityOption: 0 };
  }
  if (entry && typeof entry === "object") {
    const itemId = finiteInt(entry.itemId ?? entry.id, 0);
    if (itemId > 0) {
      const part = finiteInt(entry.part, -1);
      return {
        itemId,
        count: clampInt(entry.count ?? entry.num ?? 1, 1, stackMaxForItem(itemId)),
        part: part >= 0 && part < MAX_HUMAN_PARTS ? part : null,
        abilityOption: clampInt(entry.abilityOption ?? entry.upgrade ?? 0, 0, 20)
      };
    }
  }
  return null;
}

function pushPackedInventoryEntry(entries, itemId, count, abilityOption = 0) {
  let remaining = clampInt(count, 1, 32767);
  const stackMax = stackMaxForItem(itemId);
  const upgrade = clampInt(abilityOption, 0, 20);

  if (stackMax > 1) {
    for (const entry of entries) {
      if (remaining <= 0) break;
      if (entry.itemId !== itemId || entry.abilityOption !== upgrade || entry.count >= stackMax) continue;
      const take = Math.min(stackMax - entry.count, remaining);
      entry.count += take;
      remaining -= take;
    }
  }

  while (remaining > 0 && entries.length < MAX_INVENTORY) {
    const take = Math.min(stackMax, remaining);
    entries.push({ itemId, count: take, abilityOption: upgrade });
    remaining -= take;
  }
}

function packedInventoryEntries(inventory) {
  const entries = [];
  for (const rawEntry of inventory) {
    const entry = normalizeInventoryEntry(rawEntry);
    if (!entry) continue;
    pushPackedInventoryEntry(entries, entry.itemId, entry.count, entry.abilityOption);
    if (entries.length >= MAX_INVENTORY) break;
  }
  return entries;
}

function normalizeSkillQueueEntry(entry, index, character = null) {
  if (!entry || typeof entry !== "object") return null;
  const shortcut = clampInt(entry.shortcut ?? SHORTCUT_NONE, SHORTCUT_NONE, MAX_GOLD);
  if (shortcut === SHORTCUT_NONE) return null;

  const id = finiteInt(entry.id ?? entry.skillIndex ?? 0, 0);
  if (id < 0 || id >= MAX_SKILL_JOB) return null;

  return {
    index: clampInt(index, 0, MAX_SLOT_QUEUE - 1),
    shortcut,
    id,
    type: clampInt(entry.type ?? 0, 0, MAX_GOLD),
    shortcutIndex: clampInt(entry.shortcutIndex ?? entry.index ?? index, 0, MAX_GOLD),
    userId: clampInt(entry.userId ?? 0, 0, MAX_GOLD),
    data: clampInt(entry.data ?? 2, 0, MAX_GOLD)
  };
}

function sanitizeShortcutString(text) {
  return String(text ?? "")
    .replace(/\0/g, "")
    .slice(0, MAX_SHORTCUT_STRING - 1);
}

function normalizeTaskbarShortcutEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const shortcut = clampInt(entry.shortcut ?? SHORTCUT_NONE, SHORTCUT_NONE, MAX_GOLD);
  if (shortcut === SHORTCUT_NONE) return null;

  const normalized = {
    shortcut,
    id: clampInt(entry.id ?? 0, 0, MAX_GOLD),
    type: clampInt(entry.type ?? 0, 0, MAX_GOLD),
    shortcutIndex: clampInt(entry.shortcutIndex ?? entry.index ?? 0, 0, MAX_GOLD),
    userId: clampInt(entry.userId ?? 0, 0, MAX_GOLD),
    data: clampInt(entry.data ?? 0, 0, MAX_GOLD)
  };

  if (shortcut === SHORTCUT_CHAT) normalized.text = sanitizeShortcutString(entry.text ?? entry.string ?? "");
  return normalized;
}

function characterTaskbarAppletSlots(character) {
  const slots = Array.from({ length: MAX_SLOT_APPLET }, () => null);
  const raw = Array.isArray(character?.taskbarApplets) ? character.taskbarApplets : [];
  for (let i = 0; i < Math.min(raw.length, MAX_SLOT_APPLET); i += 1) {
    slots[i] = normalizeTaskbarShortcutEntry(raw[i]);
  }
  return slots;
}

function characterTaskbarItemSlots(character) {
  const slots = Array.from({ length: MAX_SLOT_ITEM_COUNT }, () =>
    Array.from({ length: MAX_SLOT_ITEM }, () => null)
  );
  const raw = Array.isArray(character?.taskbarItems) ? character.taskbarItems : [];
  for (let slotIndex = 0; slotIndex < Math.min(raw.length, MAX_SLOT_ITEM_COUNT); slotIndex += 1) {
    const row = Array.isArray(raw[slotIndex]) ? raw[slotIndex] : [];
    for (let index = 0; index < Math.min(row.length, MAX_SLOT_ITEM); index += 1) {
      slots[slotIndex][index] = normalizeTaskbarShortcutEntry(row[index]);
    }
  }
  return slots;
}

function characterSkillQueueSlots(character) {
  const queue = Array.from({ length: MAX_SLOT_QUEUE }, () => null);
  if (!Array.isArray(character?.skillQueue)) return queue;
  for (let i = 0; i < Math.min(character.skillQueue.length, MAX_SLOT_QUEUE); i += 1) {
    queue[i] = normalizeSkillQueueEntry(character.skillQueue[i], i, character);
  }
  return queue;
}

function normalizeCharacterSkills(character) {
  if (!character) return false;
  const before = JSON.stringify(Array.isArray(character.skills) ? character.skills : []);
  characterSkillSlots(character);
  return JSON.stringify(character.skills) !== before;
}

function createItemRecords(character) {
  ensureCharacterItems(character);

  const records = [];
  const usedParts = new Set();
  for (const entry of packedInventoryEntries(character.inventory)) {
    records.push({
      objId: records.length,
      itemId: entry.itemId,
      count: entry.count,
      slot: records.length,
      part: null,
      flag: 0,
      abilityOption: entry.abilityOption ?? 0
    });
  }

  for (const rawEntry of character.equipment) {
    const entry = normalizeEquipmentEntry(rawEntry);
    if (!entry) continue;
    const part = entry.part !== null && itemCanEquipPart(entry.itemId, entry.part)
      ? entry.part
      : itemEquipPart(entry.itemId);
    if (part === undefined || usedParts.has(part)) continue;
    usedParts.add(part);
    const count = part === PARTS.BULLET
      ? clampInt(entry.count ?? character.equippedBulletCount ?? stackMaxForItem(entry.itemId), 1, stackMaxForItem(entry.itemId))
      : entry.count;
    records.push({
      objId: records.length,
      itemId: entry.itemId,
      count,
      slot: MAX_INVENTORY + part,
      part,
      flag: 0,
      abilityOption: entry.abilityOption ?? 0
    });
  }

  return records;
}

function saveItemRecords(character, records, state) {
  character.inventory = records
    .filter((record) => record.slot >= 0 && record.slot < MAX_INVENTORY)
    .sort((a, b) => a.slot - b.slot)
    .map((record) => {
      const count = clampInt(record.count ?? 1, 1, stackMaxForItem(record.itemId));
      const abilityOption = clampInt(record.abilityOption ?? 0, 0, 20);
      if (count <= 1 && abilityOption <= 0) return record.itemId;
      const entry = { itemId: record.itemId };
      if (count > 1) entry.count = count;
      if (abilityOption > 0) entry.abilityOption = abilityOption;
      return entry;
    });
  let equippedBulletCount = null;
  character.equipment = records
    .filter((record) => record.part !== null)
    .sort((a, b) => a.part - b.part)
    .map((record) => {
      const count = clampInt(record.count ?? 1, 1, stackMaxForItem(record.itemId));
      if (record.part === PARTS.BULLET) equippedBulletCount = count;
      const entry = { itemId: record.itemId, part: record.part };
      if (count > 1) entry.count = count;
      const abilityOption = clampInt(record.abilityOption ?? 0, 0, 20);
      if (abilityOption > 0) entry.abilityOption = abilityOption;
      return entry;
    });
  if (equippedBulletCount !== null) character.equippedBulletCount = equippedBulletCount;
  else delete character.equippedBulletCount;
  state.save();
}

function findFirstEmptyInventorySlot(records) {
  const used = new Set(records
    .filter((record) => record.slot >= 0 && record.slot < MAX_INVENTORY)
    .map((record) => record.slot));
  for (let slot = 0; slot < MAX_INVENTORY; slot += 1) {
    if (!used.has(slot)) return slot;
  }
  return null;
}

function findFirstFreeItemObjId(records) {
  const used = new Set(records.map((record) => record.objId));
  for (let objId = 0; objId < MAX_INVENTORY + MAX_HUMAN_PARTS; objId += 1) {
    if (!used.has(objId)) return objId;
  }
  return null;
}

function addInventoryItem(client, itemId, count = 1) {
  if (!client?.itemRecords) return null;
  let remaining = clampInt(count, 1, 32767);
  const stackMax = stackMaxForItem(itemId);
  const touched = new Map();

  if (stackMax > 1) {
    const existingStacks = client.itemRecords
      .filter((record) => record.part === null && record.itemId === itemId && (record.count ?? 1) < stackMax)
      .sort((a, b) => a.slot - b.slot);
    for (const record of existingStacks) {
      if (remaining <= 0) break;
      const currentCount = clampInt(record.count ?? 1, 1, stackMax);
      const take = Math.min(stackMax - currentCount, remaining);
      record.count = currentCount + take;
      touched.set(record.objId, record);
      remaining -= take;
    }
  }

  while (remaining > 0) {
    const slot = findFirstEmptyInventorySlot(client.itemRecords);
    const objId = findFirstFreeItemObjId(client.itemRecords);
    if (slot === null || objId === null) break;
    const take = Math.min(stackMax, remaining);
    const record = {
      objId,
      itemId,
      count: take,
      slot,
      part: null,
      flag: 0
    };
    client.itemRecords.push(record);
    touched.set(record.objId, record);
    remaining -= take;
  }

  const added = clampInt(count, 1, 32767) - remaining;
  return added > 0 ? { added, records: [...touched.values()] } : null;
}

function findItemRecord(client, objId) {
  return client.itemRecords?.find((record) => record.objId === objId) ?? null;
}

function uniqueUseItemObjIds(dwData, targetObjId) {
  const ids = [];
  const highWord = (dwData >>> 16) & 0xffff;
  const lowWord = dwData & 0xffff;
  for (const objId of [highWord, lowWord, targetObjId]) {
    const id = finiteInt(objId, -1);
    if (id < 0 || id === NULL_ID || ids.includes(id)) continue;
    ids.push(id);
  }
  return ids;
}

function findUseItemRecord(client, dwData, targetObjId) {
  for (const objId of uniqueUseItemObjIds(dwData, targetObjId)) {
    const record = findItemRecord(client, objId);
    if (record) return record;
  }
  return null;
}

function isVitalRecoveryDst(dst) {
  return dst === DST_HP || dst === DST_MP || dst === DST_FP;
}

function itemRecoveryEffects(item) {
  const effects = (item?.effects ?? []).filter((effect) => isVitalRecoveryDst(effect.dst));
  if (effects.length > 0) return effects;

  if (item?.kind2 === IK2_FOOD) return [{ dst: DST_HP, value: item.abilityMin || null }];
  if (item?.kind2 === IK2_REFRESHER) return [{ dst: DST_MP, value: null }];
  if (item?.kind2 === IK2_POTION) return [{ dst: DST_FP, value: null }];
  return [];
}

function isBlinkWingItem(item) {
  return item?.kind2 === IK2_BLINKWING;
}

function nearestBlinkWingTownTarget(pos) {
  let best = BLINKWING_TOWN_TARGETS[0];
  let bestDistanceSq = Number.POSITIVE_INFINITY;
  for (const target of BLINKWING_TOWN_TARGETS) {
    const distance = horizontalDistanceSq(pos ?? WORLD_ORIGIN, target.pos);
    if (distance >= bestDistanceSq) continue;
    best = target;
    bestDistanceSq = distance;
  }
  return best;
}

function blinkWingTarget(client, item) {
  if (!isBlinkWingItem(item)) return null;
  if (item.kind3 === IK3_TOWNBLINKWING || item.id === ITEM_ESCAPE_BLINKWING) {
    return nearestBlinkWingTownTarget(client.pos);
  }
  if (item.kind3 !== IK3_BLINKWING) return null;

  const worldId = finiteInt(item.weaponType, 0);
  if (worldId <= 0 || worldId === NULL_ID) return null;
  return {
    key: item.symbol,
    worldId,
    pos: {
      x: finiteNumber(item.itemAtkOrder1, 0),
      y: finiteNumber(item.itemAtkOrder2, 0),
      z: finiteNumber(item.itemAtkOrder3, 0)
    },
    angle: finiteNumber(item.itemAtkOrder4, 0)
  };
}

function consumeUseItemRecord(client, record, state) {
  const oldCount = clampInt(record.count ?? 1, 1, stackMaxForItem(record.itemId));
  const newCount = oldCount - 1;
  if (newCount > 0) {
    record.count = newCount;
  } else {
    client.itemRecords = client.itemRecords.filter((itemRecord) => itemRecord !== record);
  }
  saveItemRecords(client.character, client.itemRecords, state);
  return { oldCount, newCount };
}

function consumeEquippedBullet(client, state, count = 1) {
  if (!client?.character || !client.playerId || !Array.isArray(client.itemRecords)) return false;

  const record = equippedBulletRecord(client);
  if (!record || count <= 0) return false;

  const oldCount = clampInt(record.count ?? 1, 1, stackMaxForItem(record.itemId));
  const newCount = Math.max(0, oldCount - count);
  let nextEquipEntry = null;

  if (newCount > 0) {
    record.count = newCount;
  } else {
    const itemId = record.itemId;
    client.itemRecords = client.itemRecords.filter((itemRecord) => itemRecord !== record);
    const nextRecord = client.itemRecords.find((itemRecord) => (
      itemRecord.part === null
      && itemRecord.slot >= 0
      && itemRecord.slot < MAX_INVENTORY
      && itemRecord.itemId === itemId
      && clampInt(itemRecord.count ?? 0, 0, stackMaxForItem(itemRecord.itemId)) > 0
    ));
    if (nextRecord) {
      nextRecord.slot = MAX_INVENTORY + PARTS.BULLET;
      nextRecord.part = PARTS.BULLET;
      nextEquipEntry = { record: nextRecord, equip: true, part: PARTS.BULLET };
    }
  }

  saveItemRecords(client.character, client.itemRecords, state);
  sendSnapshot(client, 1, (writer) => {
    writeUpdateItemCountEntry(writer, client.playerId, record.objId, newCount);
  });
  if (nextEquipEntry) sendDoEquipEntries(client, [nextEquipEntry]);

  console.log(
    `[Cache] BULLET_DOWN player=${client.character.name} obj=${record.objId} ` +
    `item=${record.itemId} count=${oldCount}->${newCount}`
  );
  return true;
}

function useBlinkWingItem(client, record, item, state) {
  if (!client.world || !client.playerId || !client.character) return true;

  const requiredLevel = finiteInt(item?.limitLevel1, 0);
  if (requiredLevel > 0 && finiteInt(client.character?.level, 1) < requiredLevel) {
    sendText(client, `You need level ${requiredLevel} to use this blinkwing.`);
    return true;
  }

  const target = blinkWingTarget(client, item);
  if (!target) {
    sendText(client, "This blinkwing has no destination.");
    return true;
  }
  if (target.worldId !== WORLD_MADRIGAL) {
    sendText(client, "This destination is not available yet.");
    console.log(
      `[Cache] BLINKWING unsupported-world player=${client.character.name} item=${record.itemId} ` +
      `world=${target.worldId} pos=${target.pos.x},${target.pos.y},${target.pos.z}`
    );
    return true;
  }

  stopAutoAttack(client);
  clearPendingPickup(client);

  const { oldCount, newCount } = consumeUseItemRecord(client, record, state);
  client.pos = { ...target.pos };
  client.character.pos = { ...target.pos };
  client.character.worldId = target.worldId;
  client.lastMoveAt = Date.now();
  client.lastPositionSaveAt = Date.now();
  state.save();

  const sfxObj = clampInt(item?.sfxObj ?? NULL_ID, 0, NULL_ID);
  const hasSfx = sfxObj > 0 && sfxObj !== NULL_ID;
  sendSnapshot(client, 2 + (hasSfx ? 1 : 0), (writer) => {
    if (hasSfx) writeCreateSfxObjEntry(writer, client.playerId, sfxObj, target.pos, false);
    writeUpdateItemCountEntry(writer, client.playerId, record.objId, newCount);
    writeSetPosEntry(writer, client.playerId, target.pos);
  });
  broadcastToWorld(client.world, client, 1, (writer) => {
    writeSetPosEntry(writer, client.playerId, target.pos);
  });
  refreshClientWorldVisibility(client);

  console.log(
    `[Cache] BLINKWING player=${client.character.name} obj=${record.objId} item=${record.itemId} ` +
    `target=${target.key}@${target.worldId}:${target.pos.x},${target.pos.y},${target.pos.z} ` +
    `count=${oldCount}->${newCount}`
  );
  return true;
}

function vitalKeyForDst(dst) {
  if (dst === DST_HP) return "hp";
  if (dst === DST_MP) return "mp";
  if (dst === DST_FP) return "fp";
  return null;
}

function ensureClientVitalPoints(client, points = null) {
  const maxPoints = points ?? clientMaxVitalPoints(client);
  if (!client.vitalPoints) {
    client.vitalPoints = { hp: maxPoints.hp, mp: maxPoints.mp, fp: maxPoints.fp };
  } else {
    client.vitalPoints.hp = clampInt(client.vitalPoints.hp ?? maxPoints.hp, 0, maxPoints.hp);
    client.vitalPoints.mp = clampInt(client.vitalPoints.mp ?? maxPoints.mp, 0, maxPoints.mp);
    client.vitalPoints.fp = clampInt(client.vitalPoints.fp ?? maxPoints.fp, 0, maxPoints.fp);
  }
  return client.vitalPoints;
}

function setClientVitalPointsToMax(client, bonus = null) {
  if (!client.character) return null;
  const points = clientMaxVitalPoints(client, bonus ?? totalCharacterBonuses(client));
  client.vitalPoints = { hp: points.hp, mp: points.mp, fp: points.fp };
  return points;
}

function initializeClientVitalPoints(client, bonus = null) {
  if (!client.character) return null;
  const syncedBonus = bonus ?? totalCharacterBonuses(client);
  const points = clientMaxVitalPoints(client, syncedBonus);
  const serverPoints = characterMaxPoints(client.character, syncedBonus);
  const legacyPoints = legacyCharacterMaxPoints(client.character, syncedBonus);
  const savedHp = client.character.hp;
  const savedMp = client.character.mp;
  const savedFp = client.character.fp;
  client.vitalPoints = {
    hp: clampInt((savedHp >= legacyPoints.hp || savedHp >= serverPoints.hp) && points.hp > savedHp ? points.hp : (savedHp ?? points.hp), 0, points.hp),
    mp: clampInt((savedMp >= legacyPoints.mp || savedMp >= serverPoints.mp) && points.mp > savedMp ? points.mp : (savedMp ?? points.mp), 0, points.mp),
    fp: clampInt((savedFp >= legacyPoints.fp || savedFp >= serverPoints.fp) && points.fp > savedFp ? points.fp : (savedFp ?? points.fp), 0, points.fp)
  };
  return points;
}

function persistClientVitalPoints(client) {
  if (!client.character || !client.vitalPoints) return;
  const points = clientMaxVitalPoints(client);
  client.character.hp = clampInt(client.vitalPoints.hp ?? points.hp, 0, points.hp);
  client.character.mp = clampInt(client.vitalPoints.mp ?? points.mp, 0, points.mp);
  client.character.fp = clampInt(client.vitalPoints.fp ?? points.fp, 0, points.fp);
}

function applyRecoveryEffect(client, effect, maxPoints) {
  const key = vitalKeyForDst(effect.dst);
  if (!key) return null;

  const current = ensureClientVitalPoints(client, maxPoints);
  const maxValue = maxPoints[key];
  const amount = effect.value === null ? maxValue : clampInt(effect.value, 0, MAX_GOLD);
  const nextValue = effect.value === null
    ? maxValue
    : clampInt(current[key] + amount, 0, maxValue);
  current[key] = nextValue;
  return { dst: effect.dst, value: nextValue };
}

function equippedItemRecords(character, records = null) {
  const itemRecords = records ?? createItemRecords(character);
  return itemRecords.filter((record) => record.part !== null);
}

function equippedWeaponRecord(client) {
  return client.itemRecords?.find((record) => record.part === PARTS.RWEAPON) ?? null;
}

function equippedRecordByPart(client, part) {
  return client.itemRecords?.find((record) => record.part === part) ?? null;
}

function equippedItemPropByPart(client, part) {
  return ITEM_PROPS.get(equippedRecordByPart(client, part)?.itemId) ?? null;
}

function weaponDamageRange(client) {
  const weapon = equippedWeaponRecord(client);
  const prop = ITEM_PROPS.get(weapon?.itemId);
  const min = clampInt(prop?.abilityMin ?? 3, 1, MAX_GOLD);
  const max = clampInt(prop?.abilityMax ?? min, min, MAX_GOLD);
  return { min, max, itemId: weapon?.itemId ?? 0 };
}

function equippedWeaponProp(client) {
  return ITEM_PROPS.get(equippedWeaponRecord(client)?.itemId) ?? null;
}

function equippedWeaponItemId(client) {
  return equippedWeaponRecord(client)?.itemId ?? 0;
}

function isBowEquipped(client) {
  return equippedWeaponProp(client)?.kind3 === IK3_BOW;
}

function isWandEquipped(client) {
  return equippedWeaponProp(client)?.kind3 === IK3_WAND;
}

function isArrowItem(itemId) {
  return ITEM_PROPS.get(itemId)?.kind3 === IK3_ARROW;
}

function equippedBulletRecord(client) {
  return equippedRecordByPart(client, PARTS.BULLET);
}

function linkedBulletKind2(prop) {
  const value = prop?.linkKindBullet ?? prop?.requiredBulletKind3 ?? -1;
  return clampInt(value, -1, NULL_ID);
}

function propNeedsEquippedBullet(prop) {
  const requiredKind2 = linkedBulletKind2(prop);
  return requiredKind2 >= 0 && requiredKind2 !== NULL_ID;
}

function bulletRequirementError(client, prop, label = "that skill") {
  const requiredKind2 = linkedBulletKind2(prop);
  if (requiredKind2 < 0 || requiredKind2 === NULL_ID) return "";

  const record = equippedBulletRecord(client);
  const bullet = ITEM_PROPS.get(record?.itemId);
  const count = clampInt(record?.count ?? 0, 0, stackMaxForItem(record?.itemId ?? 0));
  if (!record || count <= 0 || bullet?.kind2 !== requiredKind2) {
    return `Wrong ammunition for ${label}.`;
  }
  return "";
}

function isRangeAttackType(type) {
  return type === PACKET.RANGE_ATTACK;
}

function isMagicAttackType(type) {
  return type === PACKET.MAGIC_ATTACK;
}

function isProjectileAttackType(type) {
  return isRangeAttackType(type) || isMagicAttackType(type);
}

function attackTypeLabel(type) {
  if (type === PACKET.MELEE_ATTACK2) return "MELEE_ATTACK2";
  if (type === PACKET.MAGIC_ATTACK) return "MAGIC_ATTACK";
  if (type === PACKET.RANGE_ATTACK) return "RANGE_ATTACK";
  return "MELEE_ATTACK";
}

function attackRangeToReach(attackRange) {
  switch (attackRange) {
    case 1: return 2;
    case 2: return 3;
    case 3: return 4;
    case 4: return 10;
    case 5: return 15;
    case 6: return 6;
    case 7: return 18;
    default: return 0;
  }
}

function attackReachForType(client, type, source = "") {
  if (source === "skill") return SKILL_ATTACK_REACH;
  // Source CMover::CMD_SetMagicAttack always uses GetAttackRange(AR_WAND),
  // not the wand item's dwAttackRange field.
  if (isMagicAttackType(type)) return MAGIC_ATTACK_REACH;
  const weaponRange = attackRangeToReach(equippedWeaponProp(client)?.attackRange ?? 0);
  if (isRangeAttackType(type) || isBowEquipped(client)) {
    return weaponRange > 0 ? weaponRange : RANGE_ATTACK_REACH;
  }
  if (equippedWeaponProp(client)?.kind3 === IK3_YOYO && weaponRange > 0) return Math.max(weaponRange, MELEE_ATTACK_REACH);
  return MELEE_ATTACK_REACH;
}

const ATTACK_SPEED_PLUS_VALUES = [
  0.08, 0.16, 0.24, 0.32, 0.40,
  0.48, 0.56, 0.64, 0.72, 0.80,
  0.88, 0.96, 1.04, 1.12, 1.20,
  1.30, 1.38, 1.50
];

function attackSpeedPlusValue(score) {
  const index = clampInt(Math.trunc(score / 10), 0, ATTACK_SPEED_PLUS_VALUES.length - 1);
  return ATTACK_SPEED_PLUS_VALUES[index];
}

function characterJobAttackSpeed(character) {
  const job = clampInt(character?.job ?? JOB_VAGRANT, 0, MAX_JOB - 1);
  return JOB_PROPS.get(job)?.attackSpeed
    ?? JOB_PROPS.get(JOB_VAGRANT)?.attackSpeed
    ?? 75.0;
}

function sourceAttackSpeedFactor(client = null) {
  if (!client?.character) return 1.0;
  const bonus = totalCharacterBonuses(client);
  const points = characterMaxPoints(client.character, bonus);
  const weaponSpeed = equippedWeaponProp(client)?.attackSpeed;
  const itemSpeed = Number.isFinite(weaponSpeed) && weaponSpeed > 0 ? weaponSpeed : 1.0;
  let score = Math.trunc(
    characterJobAttackSpeed(client.character)
    + (itemSpeed * ((4.0 * points.dex) + (points.level / 8.0)))
    - 3.0
  );
  if (score >= 187.5) score = 187;

  let speed = ((50.0 / (200.0 - score)) / 2.0) + attackSpeedPlusValue(score);
  speed += (bonus.attackSpeed ?? 0) / 1000.0;
  if ((bonus.attackSpeedRate ?? 0) > 0) {
    speed += speed * bonus.attackSpeedRate / 100.0;
  }
  return clampNumber(speed, 0.1, 2.0);
}

function attackIntervalForType(type, client = null) {
  const speed = sourceAttackSpeedFactor(client);
  const base = Number.isFinite(AUTO_ATTACK_INTERVAL_MS) ? AUTO_ATTACK_INTERVAL_MS : ATTACK_ANIMATION_BASE_MS;
  const interval = Math.round(ATTACK_ANIMATION_BASE_MS / speed);
  return clampInt(interval, isProjectileAttackType(type) ? 520 : 560, base * 2);
}

function projectileDamageDelayForClient(client, type = PACKET.RANGE_ATTACK) {
  return clampInt(
    Math.round(attackIntervalForType(type, client) * 1.35),
    1500,
    RANGE_SFX_FALLBACK_DAMAGE_MS
  );
}

function attackTargetNeedsApproach(client, targetId, type, source = "") {
  const target = client.world?.objects?.get(targetId);
  if (!target || target.characterKey || !target.alive) return false;
  const reach = attackReachForType(client, type, source);
  return horizontalDistanceSq(client.pos, target.pos) > reach * reach;
}

function rangeTargetWithinReach(client, target, grace = RANGE_ATTACK_DISTANCE_GRACE) {
  const reach = attackReachForType(client, PACKET.RANGE_ATTACK, "manual") + grace;
  return horizontalDistanceSq(client.pos, target.pos) <= reach * reach;
}

function projectileTargetWithinReach(client, target, type = PACKET.RANGE_ATTACK, grace = RANGE_ATTACK_DISTANCE_GRACE) {
  const effectiveGrace = isMagicAttackType(type) ? MAGIC_ATTACK_DISTANCE_GRACE : grace;
  const reach = attackReachForType(client, type, "manual") + effectiveGrace;
  return horizontalDistanceSq(client.pos, target.pos) <= reach * reach;
}

function skillDamageModifier(skillId, level) {
  const rule = SKILL_DAMAGE_BONUSES.get(skillId);
  if (!rule) return { multiplier: 1, flat: 0 };
  const skillLevel = clampInt(level, 1, MAX_SKILL_LEVEL);
  return {
    multiplier: rule.multiplier ?? 1,
    flat: (rule.flat ?? 0) + ((rule.flatPerLevel ?? 0) * skillLevel)
  };
}

function calculatePhysicalAttackResult(client, target, skill = null, type = PACKET.MELEE_ATTACK) {
  if (!client.character) return { damage: MIN_PHYSICAL_DAMAGE, flags: AF_GENERIC };
  normalizeCharacterProgress(client.character);
  const bonus = totalCharacterBonuses(client);
  const points = characterMaxPoints(client.character, bonus);
  const weapon = weaponDamageRange(client);
  const weaponProp = ITEM_PROPS.get(weapon.itemId);
  const extraWeaponDamage = (weaponProp?.kind3 === IK3_BOW ? bonus.bowDmg : 0)
    + (weaponProp?.kind3 === IK3_YOYO ? bonus.yoyoDmg : 0);
  const weaponRoll = randomInt(weapon.min, weapon.max);
  const skillBonus = totalCharacterSkillLevels(client.character) * 3;
  const weaponStatPower = weaponProp?.kind3 === IK3_BOW
    ? (points.dex * 3.0) + (points.str * 0.4)
    : weaponProp?.kind3 === IK3_YOYO
    ? (points.str * 2.6) + (points.dex * 0.8)
    : (points.str * 2.8) + (Math.max(0, points.dex - 15) * 0.6);
  const flatAttackPower = (bonus.physicalDmg ?? 0) + (bonus.attackPower ?? 0);
  const baseBeforeRate = (weaponRoll * 2.5)
    + extraWeaponDamage
    + flatAttackPower
    + weaponStatPower
    + (points.level * 5)
    + skillBonus;
  const base = baseBeforeRate * (1 + Math.max(0, bonus.attackPowerRate ?? 0) / 100);
  const targetLevel = clampInt(target.level ?? moverProp(target.index)?.level ?? 1, 1, 255);
  const levelFactor = clampNumber(1 + ((points.level - targetLevel) * 0.025), 0.65, 1.25);
  const variance = 0.9 + Math.random() * 0.2;
  const skillMod = skill ? skillDamageModifier(skill.skillId, skill.level) : { multiplier: 1, flat: 0 };
  const missChance = clampNumber(0.05 + ((targetLevel - points.level) * 0.012) - (Math.max(0, points.dex - 15) * 0.00035), 0.02, 0.32);
  const flagsBase = isRangeAttackType(type) ? (AF_GENERIC | AF_RANGE) : AF_GENERIC;
  if (Math.random() < missChance) {
    return { damage: 0, flags: AF_MISS | (flagsBase & AF_RANGE), missed: true, critical: false };
  }

  const critChance = clampNumber(((bonus.criticalChance ?? 0) + Math.floor(points.dex / 10)) / 100, 0, 0.95);
  const critical = Math.random() < critChance;
  const criticalMultiplier = critical
    ? 1.4 + (Math.max(0, bonus.criticalBonus ?? 0) / 100)
    : 1;
  const damage = clampInt(
    Math.round(((base * skillMod.multiplier) + skillMod.flat) * levelFactor * variance * criticalMultiplier),
    MIN_PHYSICAL_DAMAGE,
    MAX_GOLD
  );
  return { damage, flags: flagsBase | (critical ? AF_CRITICAL : 0), missed: false, critical };
}

function calculateMagicAttackResult(client, target, magicPower = 0, skill = null) {
  if (!client.character) return { damage: MIN_PHYSICAL_DAMAGE, flags: AF_MAGIC };
  normalizeCharacterProgress(client.character);
  const bonus = totalCharacterBonuses(client);
  const points = characterMaxPoints(client.character, bonus);
  const weapon = weaponDamageRange(client);
  const weaponRoll = randomInt(weapon.min, weapon.max);
  const chargeLevel = clampInt(magicPower, 0, 4);
  const chargeMultiplier = 1 + (chargeLevel * 0.22);
  const skillBonus = totalCharacterSkillLevels(client.character) * 2;
  const baseBeforeRate = (weaponRoll * 2.25)
    + (points.int * 3.2)
    + (points.level * 4)
    + (bonus.attackPower ?? 0)
    + skillBonus;
  const base = baseBeforeRate * (1 + Math.max(0, bonus.attackPowerRate ?? 0) / 100);
  const targetLevel = clampInt(target.level ?? moverProp(target.index)?.level ?? 1, 1, 255);
  const levelFactor = clampNumber(1 + ((points.level - targetLevel) * 0.022), 0.7, 1.25);
  const variance = 0.92 + Math.random() * 0.16;
  const skillMod = skill ? skillDamageModifier(skill.skillId, skill.level) : { multiplier: 1, flat: 0 };
  const missChance = clampNumber(0.04 + ((targetLevel - points.level) * 0.01), 0.01, 0.25);
  if (Math.random() < missChance) {
    return { damage: 0, flags: AF_MISS | AF_MAGIC, missed: true, critical: false };
  }
  const damage = clampInt(
    Math.round(((base * skillMod.multiplier) + skillMod.flat) * chargeMultiplier * levelFactor * variance),
    MIN_PHYSICAL_DAMAGE,
    MAX_GOLD
  );
  return { damage, flags: AF_MAGIC, missed: false, critical: false };
}

function calculateAttackResult(client, target, skill = null, type = PACKET.MELEE_ATTACK, param2 = 0) {
  if (isMagicAttackType(type)) return calculateMagicAttackResult(client, target, param2, skill);
  return calculatePhysicalAttackResult(client, target, skill, type);
}

function calculatePhysicalDamage(client, target, skill = null) {
  return calculatePhysicalAttackResult(client, target, skill).damage;
}

function writeEmptyPiercing(writer) {
  writer.u32(0); // normal piercings
  writer.u32(0); // ultimate piercings
  writer.u32(0); // visual pet keep-times
}

function writeItemElem(writer, objId, itemId, count = 1, options = {}) {
  const abilityOption = clampInt(options.abilityOption ?? options.upgrade ?? 0, 0, 20);
  writer.u32(objId).u32(itemId).u32(0).string("");
  writer.i16(clampInt(count, 1, 32767)).u8(0).i32(-1).i32(0).u8(0).i32(abilityOption);
  writer.u32(0).u8(0).i32(0).i32(0);
  writeEmptyPiercing(writer);
  writer.i32(0).i64(0).u32(0).u8(0).i32(0);
}

function writeEmptyItemContainer(writer, itemMax, indexNum = itemMax) {
  for (let i = 0; i < itemMax; i += 1) {
    writer.u32(i < indexNum ? i : NULL_ID);
  }
  writer.u8(0);
  for (let i = 0; i < itemMax; i += 1) {
    writer.u32(i < indexNum ? i : NULL_ID);
  }
}

function writeVendorItemContainer(writer, items) {
  const realItems = items
    .filter((item) => item.slot >= 0 && item.slot < MAX_VENDOR_INVENTORY)
    .sort((a, b) => a.slot - b.slot);
  const apIndex = new Array(MAX_VENDOR_INVENTORY).fill(NULL_ID);
  const objIndex = new Array(MAX_VENDOR_INVENTORY).fill(NULL_ID);

  for (const item of realItems) {
    apIndex[item.slot] = item.slot;
    objIndex[item.slot] = item.slot;
  }

  for (const index of apIndex) writer.u32(index);
  writer.u8(realItems.length);
  for (const item of realItems) {
    writer.u8(item.slot);
    writeItemElem(writer, item.slot, item.itemId, item.count ?? 1);
  }
  for (const index of objIndex) writer.u32(index);
}

function writeInventoryWithEquipment(writer, character, itemRecords = null) {
  const itemMax = MAX_INVENTORY + MAX_HUMAN_PARTS;
  const records = itemRecords ?? createItemRecords(character);
  const realRecords = records
    .filter((record) => record.slot >= 0 && record.slot < itemMax)
    .sort((a, b) => a.objId - b.objId);
  const apIndex = new Array(itemMax).fill(NULL_ID);
  const objIndex = new Array(itemMax).fill(NULL_ID);
  const usedObjIds = new Set();

  for (const record of realRecords) {
    apIndex[record.slot] = record.objId;
    objIndex[record.objId] = record.slot;
    usedObjIds.add(record.objId);
  }

  let emptyObjId = realRecords.length;
  for (let slot = 0; slot < MAX_INVENTORY; slot += 1) {
    if (apIndex[slot] !== NULL_ID) continue;
    while (usedObjIds.has(emptyObjId)) emptyObjId += 1;
    apIndex[slot] = emptyObjId;
    objIndex[emptyObjId] = slot;
    usedObjIds.add(emptyObjId);
    emptyObjId += 1;
  }

  for (const index of apIndex) writer.u32(index);
  writer.u8(realRecords.length);
  for (const record of realRecords) {
    writer.u8(record.objId);
    writeItemElem(writer, record.objId, record.itemId, record.count ?? 1, record);
  }
  for (const index of objIndex) writer.u32(index);
}

function writeEmptyPocket(writer) {
  for (let i = 0; i < MAX_POCKET; i += 1) writer.u8(0);
}

function offsetPos(pos, x, z) {
  return { x: pos.x + x, y: pos.y, z: pos.z + z };
}

function distanceSq(a, b) {
  const dx = (a?.x ?? 0) - (b?.x ?? 0);
  const dy = (a?.y ?? 0) - (b?.y ?? 0);
  const dz = (a?.z ?? 0) - (b?.z ?? 0);
  return dx * dx + dy * dy + dz * dz;
}

function horizontalDistanceSq(a, b) {
  const dx = (a?.x ?? 0) - (b?.x ?? 0);
  const dz = (a?.z ?? 0) - (b?.z ?? 0);
  return dx * dx + dz * dz;
}

function initialMonsterWanderDelayMs(id, spawnIndex = 0) {
  const spread = Math.max(1, MONSTER_WANDER_MAX_DELAY_MS - MONSTER_WANDER_MIN_DELAY_MS);
  return MONSTER_WANDER_MIN_DELAY_MS + (((id * 1103515245 + spawnIndex * 1664525) >>> 0) % spread);
}

function nextMonsterWanderDelayMs() {
  const spread = MONSTER_WANDER_MAX_DELAY_MS - MONSTER_WANDER_MIN_DELAY_MS;
  return MONSTER_WANDER_MIN_DELAY_MS + Math.floor(Math.random() * Math.max(1, spread));
}

function normalizeSpawnRect(group) {
  const center = group?.pos ?? WORLD_ORIGIN;
  const left = finiteNumber(group?.left, center.x);
  const right = finiteNumber(group?.right, center.x);
  const top = finiteNumber(group?.top, center.z);
  const bottom = finiteNumber(group?.bottom, center.z);
  return {
    left: Math.min(left, right),
    top: Math.min(top, bottom),
    right: Math.max(left, right),
    bottom: Math.max(top, bottom)
  };
}

function makeWorldObject({
  id,
  index,
  pos,
  angle = 0,
  characterKey = "",
  dialog = "",
  name = "",
  role = "",
  spawnGroupId = 0,
  spawnIndex = 0,
  spawnRect = null,
  aiState = characterKey ? 8 : 2,
  patrolIndex = NULL_ID,
  patrolCycle = false,
  respawnMs = MONSTER_RESPAWN_MS,
  resourceRespawnMs = respawnMs
}) {
  const prop = moverProp(index);
  const maxHp = characterKey ? 100 : moverMaxHp(index);
  return {
    id,
    index,
    pos: { ...pos },
    spawnPos: { ...pos },
    angle,
    characterKey,
    dialog,
    name,
    role,
    spawnGroupId,
    spawnIndex,
    spawnRect,
    aiState,
    patrolIndex,
    patrolCycle,
    respawnMs,
    resourceRespawnMs,
    hp: maxHp,
    maxHp,
    level: prop?.level ?? 1,
    propSymbol: prop?.symbol ?? "",
    belligerence: moverBelligerence(index, characterKey),
    nextWanderAt: characterKey ? 0 : Date.now() + initialMonsterWanderDelayMs(id, spawnIndex),
    aggroTargetId: null,
    aggroAt: 0,
    nextAttackAt: 0,
    alive: true
  };
}

function spawnPointForGroup(group, index, total) {
  const cols = Math.max(1, Math.ceil(Math.sqrt(total)));
  const rows = Math.max(1, Math.ceil(total / cols));
  const col = index % cols;
  const row = Math.floor(index / cols);
  const width = Math.max(0, group.right - group.left);
  const height = Math.max(0, group.bottom - group.top);
  if (width <= 0 || height <= 0) return { ...group.pos };

  const jitterX = (((group.id * 1103515245 + index * 1664525) >>> 0) % 1000) / 1000 - 0.5;
  const jitterZ = (((group.id * 69069 + index * 362437) >>> 0) % 1000) / 1000 - 0.5;
  return {
    x: group.left + (width * (col + 0.5 + jitterX * 0.35)) / cols,
    y: group.pos.y,
    z: group.top + (height * (row + 0.5 + jitterZ * 0.35)) / rows
  };
}

function scaledMonsterSpawnCount(count) {
  const original = clampInt(count, 1, 128);
  return clampInt(Math.ceil(original * MONSTER_SPAWN_DENSITY), 1, MONSTER_SPAWN_GROUP_MAX);
}

function loadMadrigalMonsterObjects() {
  const text = readTextFileAuto(WDMADRIGAL_RGN_PATH);
  const objects = [];
  let nextObjectId = 2000001;
  let spawnGroupId = 1;

  for (const line of text.split(/\r?\n/)) {
    const stripped = line.replace(/\/\/.*$/, "").trim();
    if (!stripped.startsWith("respawn")) continue;
    const tokens = stripped.split(/\s+/);
    const type = Number.parseInt(tokens[1], 10);
    const index = Number.parseInt(tokens[2], 10);
    const prop = moverProp(index);
    if (type !== OT_MOVER || !prop?.isMonster) continue;

    const originalCount = clampInt(parseResourceNumber(tokens[6], 1), 1, 128);
    const count = scaledMonsterSpawnCount(originalCount);
    const respawnSeconds = Math.max(1, parseResourceNumber(tokens[7], MONSTER_RESPAWN_MS / 1000));
    const group = {
      id: spawnGroupId,
      pos: {
        x: parseResourceNumber(tokens[3], WORLD_ORIGIN.x),
        y: parseResourceNumber(tokens[4], WORLD_ORIGIN.y),
        z: parseResourceNumber(tokens[5], WORLD_ORIGIN.z)
      },
      left: parseResourceNumber(tokens[9], parseResourceNumber(tokens[3], WORLD_ORIGIN.x)),
      top: parseResourceNumber(tokens[10], parseResourceNumber(tokens[5], WORLD_ORIGIN.z)),
      right: parseResourceNumber(tokens[11], parseResourceNumber(tokens[3], WORLD_ORIGIN.x)),
      bottom: parseResourceNumber(tokens[12], parseResourceNumber(tokens[5], WORLD_ORIGIN.z))
    };
    const spawnRect = normalizeSpawnRect(group);
    const rawPatrolIndex = parseResourceNumber(tokens[21], -1);
    const patrolIndex = rawPatrolIndex < 0 ? NULL_ID : clampInt(rawPatrolIndex, 0, NULL_ID);

    for (let i = 0; i < count; i += 1) {
      objects.push(makeWorldObject({
        id: nextObjectId++,
        index,
        pos: spawnPointForGroup(group, i, count),
        aiState: clampInt(parseResourceNumber(tokens[19], 2), 0, MAX_GOLD),
        angle: parseResourceNumber(tokens[20], 0),
        patrolIndex,
        patrolCycle: parseResourceNumber(tokens[22], 0) !== 0,
        spawnGroupId,
        spawnIndex: i,
        spawnRect,
        resourceRespawnMs: respawnSeconds * 1000,
        respawnMs: MONSTER_RESPAWN_MS
      }));
    }
    spawnGroupId += 1;
  }
  return objects;
}

function characterKeyMoverDefine(characterKey) {
  const match = String(characterKey ?? "").match(/^([A-Za-z]+)_(.+)$/);
  if (!match) return 0;
  const prefix = match[1].toUpperCase();
  const suffix = match[2].toUpperCase();
  return DEFINE_OBJ_IDS.get(`MI_${prefix}_${suffix}`) ?? 0;
}

function characterImageMoverIndex(characterKey) {
  const imageId = CHARACTER_DEFINITIONS.get(characterKey)?.imageId;
  const image = CHARACTER_TEXT_BY_ID.get(imageId)?.toLowerCase() ?? "";
  if (!image) return 0;
  if (image.includes("char_bulrox")) return MI_MASA_BULROX;
  if (image.includes("char_tina")) return DEFINE_OBJ_IDS.get("MI_MASA_TINA") ?? 216;
  if (image.includes("char_karin")) return MI_MASA_KARIN;
  if (image.includes("char_martin")) return MI_MASA_MARTIN;
  if (image.includes("char_bill")) return DEFINE_OBJ_IDS.get("MI_MASA_BILL") ?? 219;
  if (image.includes("char_boboku")) return MI_MAFL_BOBOKU;
  if (image.includes("char_juria")) return DEFINE_OBJ_IDS.get("MI_MAFL_JURIA") ?? 212;
  if (image.includes("char_lui")) return DEFINE_OBJ_IDS.get("MI_MAFL_LUI") ?? 213;
  if (image.includes("char_marche")) return MI_MAFL_MARCHE;
  if (image.includes("char_haven")) return DEFINE_OBJ_IDS.get("MI_MADA_HAVEN") ?? MI_MADA_CHITLLER;
  if (image.includes("char_roocky")) return DEFINE_OBJ_IDS.get("MI_MADA_ROOCKY") ?? MI_MADA_CHITLLER;
  if (image.includes("char_achaben")) return DEFINE_OBJ_IDS.get("MI_MADA_ACHABEN") ?? MI_MADA_CHITLLER;
  if (image.includes("char_almani")) return DEFINE_OBJ_IDS.get("MI_MADA_ALMANI") ?? MI_MADA_CHITLLER;
  if (image.includes("char_mayor")) return DEFINE_OBJ_IDS.get("MI_MAFL_MAYOR") ?? MI_MAFL_MARCHE;
  if (image.includes("char_keakoon")) return DEFINE_OBJ_IDS.get("MI_KEAKOON5") ?? MI_MADA_CHITLLER;
  if (image.includes("char_agent")) return DEFINE_OBJ_IDS.get("MI_MADA_AGENT") ?? 233;
  if (image.includes("char_dwarpet")) return DEFINE_OBJ_IDS.get("MI_DWARPET") ?? MI_MADA_CHITLLER;
  return 0;
}

function hashString(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function fallbackCharacterMoverIndex(characterKey) {
  const key = String(characterKey ?? "");
  if (/^MaFl_/i.test(key)) {
    if (/Mayor/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MAFL_MAYOR") ?? MI_MAFL_MARCHE;
    if (/Guild/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MAFL_GUILDWAR02") ?? MI_MAFL_MARCHE;
    return MI_MAFL_BOBOKU;
  }
  if (/^MaSa_/i.test(key)) {
    const saintFallbacks = [
      MI_MASA_BULROX,
      DEFINE_OBJ_IDS.get("MI_MASA_TINA") ?? 216,
      MI_MASA_KARIN,
      MI_MASA_MARTIN,
      DEFINE_OBJ_IDS.get("MI_MASA_BILL") ?? 219,
      DEFINE_OBJ_IDS.get("MI_MADA_ACHABEN") ?? 229,
      DEFINE_OBJ_IDS.get("MI_MADA_AGENT") ?? 233
    ].filter(Boolean);
    return saintFallbacks[hashString(key) % saintFallbacks.length] ?? MI_MASA_KARIN;
  }
  if (/^MaDa_/i.test(key)) {
    if (/RedRobeGirl/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MADA_REDROBEGIRL") ?? MI_MADA_CHITLLER;
    if (/RedRobeMan/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MADA_REDROBEMAN") ?? MI_MADA_CHITLLER;
    return DEFINE_OBJ_IDS.get("MI_MADA_UNKNOWN") ?? MI_MADA_CHITLLER;
  }
  if (/^MaMa_/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MAMA_ANCIMYS") ?? MI_MADA_CHITLLER;
  if (/^MaHa_/i.test(key)) {
    if (/Vespu/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MAHA_VESPU") ?? MI_MADA_CHITLLER;
    if (/Lasa/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MAHA_LASA") ?? MI_MADA_CHITLLER;
    if (/Ryan/i.test(key)) return DEFINE_OBJ_IDS.get("MI_MAHA_RYAN") ?? MI_MADA_CHITLLER;
    return DEFINE_OBJ_IDS.get("MI_MAHA_JANO") ?? MI_MADA_CHITLLER;
  }
  return MI_MADA_CHITLLER;
}

function characterMoverIndex(characterKey, existingIndexByKey = new Map()) {
  return existingIndexByKey.get(characterKey)
    || characterKeyMoverDefine(characterKey)
    || characterImageMoverIndex(characterKey)
    || fallbackCharacterMoverIndex(characterKey);
}

function manualNpcPlacements() {
  return [
    {
      characterKey: "MaFl_Losha",
      index: MI_MAFL_LOSHA,
      pos: { x: 7172, y: WORLD_ORIGIN.y, z: 3212 }
    },
    {
      characterKey: "MaFl_Marche",
      index: MI_MAFL_MARCHE,
      pos: { x: 7169.31787109375, y: 100, z: 3271.25341796875 }
    },
    {
      characterKey: JOB_CHANGE_NPC_CHARACTER_KEY,
      index: MI_MADA_CHITLLER,
      name: "[Job Changer]",
      role: JOB_CHANGE_NPC_ROLE,
      force: true,
      pos: { x: 7356.31, y: 155.69, z: 3925.95 }
    },
    { characterKey: "MaSa_Bulrox", index: MI_MASA_BULROX, pos: { x: 8398, y: 100, z: 3596 } },
    { characterKey: "MaSa_Bozman", index: MI_MAFL_BOBOKU, pos: { x: 8417, y: 100, z: 3612 } },
    { characterKey: "MaSa_Bill", index: DEFINE_OBJ_IDS.get("MI_MASA_BILL") ?? 219, pos: { x: 8498, y: 100, z: 3588 } },
    { characterKey: "MaSa_Karin", index: MI_MASA_KARIN, pos: { x: 8514, y: 100, z: 3604 } },
    { characterKey: "MaSa_Martin", index: MI_MASA_MARTIN, pos: { x: 8480, y: 100, z: 3810 } },
    { characterKey: "MaSa_Tina", index: DEFINE_OBJ_IDS.get("MI_MASA_TINA") ?? 216, pos: { x: 8414, y: 100, z: 3974 } }
  ];
}

function addMissingCoreNpcObjects(npcs, firstId) {
  const existingKeys = new Set(npcs.map((object) => object.characterKey).filter(Boolean));
  const existingIndexByKey = new Map(npcs
    .filter((object) => object.characterKey)
    .map((object) => [object.characterKey, object.index]));
  const additions = [];
  const coreNpcs = [...manualNpcPlacements()];

  for (const [characterKey, hint] of QUEST_NPC_POSITION_HINTS.entries()) {
    if (existingKeys.has(characterKey) || coreNpcs.some((npc) => npc.characterKey === characterKey)) continue;
    coreNpcs.push({
      characterKey,
      index: characterMoverIndex(characterKey, existingIndexByKey),
      pos: { x: hint.x, y: hint.y, z: hint.z }
    });
  }

  let nextObjectId = firstId;
  for (const npc of coreNpcs) {
    if (!npc.force && existingKeys.has(npc.characterKey)) continue;
    const definition = CHARACTER_DEFINITIONS.get(npc.characterKey);
    additions.push(makeWorldObject({
      id: nextObjectId++,
      index: npc.index ?? characterMoverIndex(npc.characterKey, existingIndexByKey),
      pos: npc.pos,
      characterKey: npc.characterKey,
      dialog: definition?.dialog ?? "",
      name: npc.name ?? "",
      role: npc.role ?? "",
      spawnGroupId: 0,
      spawnIndex: npcs.length + additions.length,
      respawnMs: 0
    }));
    existingKeys.add(npc.characterKey);
  }
  return additions;
}

function loadMadrigalNpcObjects(firstId) {
  const buffer = fs.readFileSync(WDMADRIGAL_DYO_PATH);
  const objects = [];
  let nextObjectId = firstId;
  const seenStarts = new Set();

  for (let objectStart = 0; objectStart + 200 <= buffer.length; objectStart += 4) {
    const objectType = buffer.readUInt32LE(objectStart);
    if (objectType !== OT_MOVER) continue;

    const moverType = buffer.readUInt32LE(objectStart + 44);
    if (moverType !== OT_MOVER) continue;

    const characterKey = readCString(buffer, objectStart + 160, 32);
    if (!/^[A-Za-z][A-Za-z0-9_]{1,31}$/.test(characterKey)) continue;
    if (seenStarts.has(objectStart)) continue;
    seenStarts.add(objectStart);

    const angle = buffer.readFloatLE(objectStart + 4);
    const rawPos = {
      x: buffer.readFloatLE(objectStart + 20),
      y: buffer.readFloatLE(objectStart + 24),
      z: buffer.readFloatLE(objectStart + 28)
    };
    const pos = { x: rawPos.x * 4, y: rawPos.y, z: rawPos.z * 4 };
    if (!Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(pos.z)) continue;
    if (pos.x < -10000 || pos.x > 40000 || pos.z < -10000 || pos.z > 40000) continue;

    const index = buffer.readUInt32LE(objectStart + 48);
    if (index <= 0 || index > 10000) continue;
    const name = readCString(buffer, objectStart + 64, 64);
    const dialog = readCString(buffer, objectStart + 128, 32);
    const belligerence = buffer.readUInt32LE(objectStart + 192);

    objects.push(makeWorldObject({
      id: nextObjectId++,
      index,
      pos,
      angle,
      characterKey,
      dialog,
      name,
      spawnGroupId: 0,
      spawnIndex: objects.length,
      respawnMs: 0
    }));
    objects[objects.length - 1].belligerence = clampInt(belligerence, 0, 0xff);
  }
  return objects;
}

function buildFallbackWorldObjects(pos = WORLD_ORIGIN) {
  return [
    { id: 2000001, index: MI_AIBATT1, pos: offsetPos(pos, 6, 8) },
    { id: 2000002, index: MI_AIBATT2, pos: offsetPos(pos, 9, 12) },
    { id: 2000003, index: MI_MUSHPANG1, pos: offsetPos(pos, -8, 10) },
    { id: 2000004, index: MI_MUSHPANG2, pos: offsetPos(pos, -11, 14) },
    { id: 2000005, index: MI_BURUDENG1, pos: offsetPos(pos, 12, -8) },
    { id: 2000006, index: MI_BURUDENG2, pos: offsetPos(pos, -13, -8) },
    { id: STATIC_NPC_ID, index: MI_MAFL_BOBOKU, pos: offsetPos(pos, 4, -12), characterKey: STATIC_NPC_CHARACTER_KEY }
  ].map((object) => makeWorldObject(object));
}

function buildStaticWorldObjects() {
  try {
    const monsters = loadMadrigalMonsterObjects();
    const nextNpcId = Math.max(2000001, ...monsters.map((object) => object.id)) + 1;
    const npcs = loadMadrigalNpcObjects(nextNpcId);
    const extraNpcs = addMissingCoreNpcObjects(npcs, nextNpcId + npcs.length);
    console.log(
      `[Cache] WORLD_LOAD monsters=${monsters.length} npcs=${npcs.length + extraNpcs.length} ` +
      `extraNpcs=${extraNpcs.length} moverProps=${MOVER_PROPS.size}`
    );
    return [...monsters, ...npcs, ...extraNpcs];
  } catch (error) {
    console.warn(`[Cache] failed to load Madrigal resources, using fallback objects: ${error.message}`);
    return buildFallbackWorldObjects();
  }
}

function createSharedWorld() {
  const objects = buildStaticWorldObjects();
  const maxObjectId = objects.reduce((max, object) => Math.max(max, object.id), 0);
  return {
    objects: new Map(objects.map((object) => [object.id, { ...object }])),
    drops: new Map(),
    nextObjectId: Math.max(2100000, maxObjectId + 1),
    nextDropId: 3000000,
    clients: new Set(),
    players: new Map(),
    respawnTimers: new Map(),
    dropTimers: new Map(),
    monsterAiTimer: null
  };
}

const sharedWorld = createSharedWorld();

function writeNpcMover(writer, object) {
  const belligerence = object.belligerence ?? moverBelligerence(object.index, object.characterKey);
  const angle = clampInt(Math.round(object.angle ?? 0), -32768, 32767);
  const hitPoint = clampInt(object.hp ?? object.maxHp ?? 100, 0, 2147483647);

  writer.u32(object.id).u16(SNAPSHOTTYPE_ADD_OBJ).u8(OT_MOVER).u32(object.index);

  writer.u8(OT_MOVER).u32(object.index).u16(100).vector3(object.pos).i16(angle).u32(object.id);
  writer.u16(0).u8(0).i32(hitPoint).u32(0).u32(0).u8(belligerence).u32(NULL_ID);
  writer.u8(0).u32(0xffffffff).u8(0).string(object.characterKey ?? "");
  writer.u8(0);
  writer.u8(0).u8(0).u8(0).i32(0).f32(1.0);
  writer.u32(0);
}

function writeDropItem(writer, drop) {
  writer.u32(drop.id).u16(SNAPSHOTTYPE_ADD_OBJ).u8(OT_ITEM).u32(drop.itemId);
  writer
    .u8(OT_ITEM)
    .u32(drop.itemId)
    .u16(100)
    .vector3(drop.pos)
    .i16(drop.angle ?? 0)
    .u32(drop.id);
  writeItemElem(writer, drop.itemObjId ?? 0, drop.itemId, drop.count ?? 1);
}

function writeTaskbarShortcut(writer, entry) {
  writer
    .u32(entry.shortcut)
    .u32(entry.id)
    .u32(entry.type)
    .u32(entry.shortcutIndex)
    .u32(entry.userId)
    .u32(entry.data);
  if (entry.shortcut === SHORTCUT_CHAT) writer.string(entry.text ?? "");
}

function writeTaskBarEntry(writer, character) {
  const applets = characterTaskbarAppletSlots(character);
  const items = characterTaskbarItemSlots(character);
  const queue = characterSkillQueueSlots(character);
  const appletEntries = applets
    .map((entry, index) => entry ? { entry, index } : null)
    .filter(Boolean);
  const itemEntries = [];
  for (let slotIndex = 0; slotIndex < MAX_SLOT_ITEM_COUNT; slotIndex += 1) {
    for (let index = 0; index < MAX_SLOT_ITEM; index += 1) {
      const entry = items[slotIndex][index];
      if (entry) itemEntries.push({ entry, slotIndex, index });
    }
  }
  const queueEntries = queue.filter(Boolean);
  const actionPoint = clampInt(character?.actionPoint ?? ACTION_POINT_MAX, 0, ACTION_POINT_MAX);

  writer.u32(character.id).u16(SNAPSHOTTYPE_TASKBAR);
  writer.i32(appletEntries.length);
  for (const { entry, index } of appletEntries) {
    writer.i32(index);
    writeTaskbarShortcut(writer, entry);
  }
  writer.i32(itemEntries.length);
  for (const { entry, slotIndex, index } of itemEntries) {
    writer.i32(slotIndex).i32(index);
    writeTaskbarShortcut(writer, entry);
  }
  writer.i32(queueEntries.length);
  for (const entry of queueEntries) {
    writer
      .i32(entry.index)
      .u32(entry.shortcut)
      .u32(entry.id)
      .u32(entry.type)
      .u32(entry.shortcutIndex)
      .u32(entry.userId)
      .u32(entry.data);
  }
  writer.i32(actionPoint);
}

function writeActiveMover(writer, character, { full = true, itemRecords = null, vitalPoints = null, maxPoints = null } = {}) {
  const pos = character.pos ?? { x: 6971.984, y: 99.8, z: 3336.884 };
  const records = itemRecords ?? createItemRecords(character);
  normalizeCharacterProgress(character);
  const basePoints = characterMaxPoints(character);
  const points = maxPoints ?? characterMaxPoints(character, equipmentBonuses(character, records));
  const currentVital = vitalPoints
    ? {
        hp: clampInt(vitalPoints.hp ?? points.hp, 0, points.hp),
        mp: clampInt(vitalPoints.mp ?? points.mp, 0, points.mp),
        fp: clampInt(vitalPoints.fp ?? points.fp, 0, points.fp)
      }
    : points;
  const level = clampInt(basePoints.level, 1, 255);
  const remainGP = clampInt(character.remainGP, 0, 0x7fff);
  const equipParts = new Array(MAX_HUMAN_PARTS).fill(NULL_ID);
  for (const record of equippedItemRecords(character, records)) {
    equipParts[record.part] = full ? record.objId : record.itemId;
  }

  writer.u32(character.id).u16(SNAPSHOTTYPE_ADD_OBJ).u8(OT_MOVER).u32(character.index);

  writer.u8(OT_MOVER).u32(character.index).u16(100).vector3(pos).i16(0).u32(character.id);
  writer.u16(0).u8(1).i32(currentVital.hp).u32(0).u32(0).u8(0).u32(NULL_ID);
  writer.string(character.name);
  writer.u8(character.sex).u8(character.skinSet).u8(character.hairMesh).u32(character.hairColor);
  writer.u8(character.headMesh).u32(character.id).u8(character.job);
  writer.u16(basePoints.str).u16(basePoints.sta).u16(basePoints.dex).u16(basePoints.int).u16(level);
  writer.i32(-1).i32(0);
  writer.u8(0).u32(character.guildId);
  writer.u8(0);
  writer.u8(0x46).u32(character.mode).u32(0).u32(0);
  writer.u32(0).i32(0).u32(0).u32(0);
  writer.i32(0).u8(0).i32(0);

  for (let i = 0; i < MAX_HUMAN_PARTS; i += 1) writer.i32(0);
  writer.i32(0);
  for (let i = 0; i < SM_MAX; i += 1) writer.u32(0);

  if (!full) {
    writer.string("");
    const equipped = equippedItemRecords(character, records);
    writer.u8(equipped.length);
    for (const record of equipped) {
      writer.u8(record.part).u16(record.itemId).u8(record.flag ?? 0);
    }
    writer.u32(NULL_ID).string("");
    writer.u32(0);
    return;
  }

  writer.u16(currentVital.mp).u16(currentVital.fp).i32(0).i32(0).u32(clampInt(character.gold, 0, MAX_GOLD));
  writer
    .i64(clampInt(character.exp, 0, Number.MAX_SAFE_INTEGER))
    .i32(clampInt(character.skillLevel, 0, MAX_GOLD))
    .i32(clampInt(character.skillPoint, 0, MAX_GOLD))
    .i64(finiteInt(character.deathExp, 0))
    .i32(finiteInt(character.deathLevel, 1));
  for (let i = 0; i < MAX_JOB; i += 1) writer.u32(0);
  writer.u32(WORLD_MADRIGAL).vector3(pos);
  writer.u8(0).u8(0).u8(0);
  writer.u32(NULL_ID).i16(remainGP).i16(0);
  for (const itemId of equipParts) writer.u32(itemId);
  for (const slot of characterSkillSlots(character)) writer.u32(slot.skill).u32(slot.level);
  writer.u8(0).u32(0);
  writer.u8(character.slot);
  for (let i = 0; i < 3; i += 1) writer.u32(0);
  for (let i = 0; i < 3; i += 1) writer.u32(0);
  writer.i32(0).u8(0xff).u8(0xff).u8(0xff);
  writer.i64(0).i32(0);
  writeInventoryWithEquipment(writer, character, records);
  for (let i = 0; i < 3; i += 1) writeEmptyItemContainer(writer, MAX_BANK);
  writer.u32(NULL_ID);
  writeEmptyPocket(writer);
  writer.u32(0);
  for (let i = 0; i < MAX_HONOR_TITLE; i += 1) writer.i32(0);
  writer.u32(0).i32(0);
  writer.u32(0);
}

function writeWorldReadInfo(writer, character) {
  const pos = character.pos ?? WORLD_ORIGIN;
  writer
    .u32(character.id)
    .u16(SNAPSHOTTYPE_WORLD_READINFO)
    .u32(character.worldId || WORLD_MADRIGAL)
    .vector3(pos);
}

function liveWorldObjects(world) {
  return [...world.objects.values()].filter((object) => object.alive || object.characterKey);
}

function liveWorldDrops(world) {
  return [...world.drops.values()];
}

function objectVisibleToClient(client, object) {
  if (!client?.pos || !object || (!object.alive && !object.characterKey)) return false;
  const rangeSq = object.characterKey ? WORLD_NPC_VISIBILITY_RANGE_SQ : WORLD_OBJECT_VISIBILITY_RANGE_SQ;
  return distanceSq(client.pos, object.pos) <= rangeSq;
}

function dropVisibleToClient(client, drop) {
  if (!client?.pos || !drop) return false;
  return distanceSq(client.pos, drop.pos) <= WORLD_DROP_VISIBILITY_RANGE_SQ;
}

function visibleWorldObjects(world, client) {
  return liveWorldObjects(world).filter((object) => objectVisibleToClient(client, object));
}

function visibleWorldDrops(world, client) {
  return liveWorldDrops(world).filter((drop) => dropVisibleToClient(client, drop));
}

function onlinePlayerClients(world, exceptClient = null) {
  return [...world.clients].filter((online) => online !== exceptClient && online.character);
}

function sendAddPlayer(client, character) {
  sendSnapshot(client, 1, (writer) => {
    writeActiveMover(writer, character, { full: false });
  });
}

function sendRemoveObject(client, objid) {
  sendSnapshot(client, 1, (writer) => {
    writer.u32(objid).u16(SNAPSHOTTYPE_DEL_OBJ);
  });
}

function broadcastToWorld(world, exceptClient, count, writeEntries) {
  for (const online of world.clients) {
    if (online === exceptClient) continue;
    sendSnapshot(online, count, writeEntries);
  }
}

function ensureVisibilitySets(client) {
  if (!client.visibleObjectIds) client.visibleObjectIds = new Set();
  if (!client.visibleDropIds) client.visibleDropIds = new Set();
}

function sendSnapshotChunks(client, entries, writeEntry) {
  for (let start = 0; start < entries.length; start += SNAPSHOT_OBJECT_CHUNK_SIZE) {
    const chunk = entries.slice(start, start + SNAPSHOT_OBJECT_CHUNK_SIZE);
    sendSnapshot(client, chunk.length, (writer) => {
      for (const entry of chunk) writeEntry(writer, entry);
    });
  }
}

function sendAddWorldObjects(client, objects) {
  if (objects.length === 0) return;
  sendSnapshotChunks(client, objects, writeNpcMover);
}

function sendAddWorldDrops(client, drops) {
  if (drops.length === 0) return;
  sendSnapshotChunks(client, drops, writeDropItem);
}

function sendRemoveWorldObjects(client, objids) {
  if (objids.length === 0) return;
  sendSnapshotChunks(client, objids, (writer, objid) => {
    writer.u32(objid).u16(SNAPSHOTTYPE_DEL_OBJ);
  });
}

function refreshClientWorldVisibility(client) {
  if (!client.world || !client.character || !client.playerId || !client.pos) return;
  ensureVisibilitySets(client);

  const visibleObjects = visibleWorldObjects(client.world, client);
  const nextObjectIds = new Set(visibleObjects.map((object) => object.id));
  const removeObjectIds = [...client.visibleObjectIds].filter((id) => !nextObjectIds.has(id));
  const addObjects = visibleObjects.filter((object) => !client.visibleObjectIds.has(object.id));

  const visibleDrops = visibleWorldDrops(client.world, client);
  const nextDropIds = new Set(visibleDrops.map((drop) => drop.id));
  const removeDropIds = [...client.visibleDropIds].filter((id) => !nextDropIds.has(id));
  const addDrops = visibleDrops.filter((drop) => !client.visibleDropIds.has(drop.id));

  sendRemoveWorldObjects(client, [...removeObjectIds, ...removeDropIds]);
  sendAddWorldObjects(client, addObjects);
  sendAddWorldDrops(client, addDrops);

  client.visibleObjectIds = nextObjectIds;
  client.visibleDropIds = nextDropIds;
}

function broadcastAddWorldObject(world, object) {
  for (const online of world.clients) {
    if (!objectVisibleToClient(online, object)) continue;
    ensureVisibilitySets(online);
    if (online.visibleObjectIds.has(object.id)) continue;
    online.visibleObjectIds.add(object.id);
    sendSnapshot(online, 1, (writer) => {
      writeNpcMover(writer, object);
    });
  }
}

function broadcastAddWorldDrop(world, drop) {
  for (const online of world.clients) {
    if (!dropVisibleToClient(online, drop)) continue;
    ensureVisibilitySets(online);
    if (online.visibleDropIds.has(drop.id)) continue;
    online.visibleDropIds.add(drop.id);
    sendSnapshot(online, 1, (writer) => {
      writeDropItem(writer, drop);
    });
  }
}

function writeSetDestPosEntry(writer, objid, pos, fForward = 1, iaObj = NULL_ID) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_DESTPOS)
    .vector3(pos)
    .u8(fForward)
    .u32(iaObj);
}

function broadcastWorldObjectDestPos(world, object, pos) {
  for (const online of world.clients) {
    ensureVisibilitySets(online);
    if (!online.visibleObjectIds.has(object.id)) continue;
    sendSnapshot(online, 1, (writer) => {
      writeSetDestPosEntry(writer, object.id, pos);
    });
  }
}

function broadcastWorldObjectSetDestObj(world, object, targetId, range = 0) {
  for (const online of world.clients) {
    ensureVisibilitySets(online);
    if (!online.visibleObjectIds.has(object.id)) continue;
    sendSnapshot(online, 1, (writer) => {
      writeMoverSetDestObjEntry(writer, object.id, targetId, range);
    });
  }
}

function monsterWanderRadius(object) {
  if (isAmbientNpcMover(object)) return NPC_GUARD_WANDER_RADIUS;
  const rect = object.spawnRect;
  if (!rect) return MONSTER_WANDER_RADIUS;

  const width = Math.max(0, rect.right - rect.left);
  const height = Math.max(0, rect.bottom - rect.top);
  const rectRadius = Math.min(width, height) / 2;
  if (rectRadius <= 0) return MONSTER_WANDER_MIN_RADIUS;
  return clampNumber(rectRadius, MONSTER_WANDER_MIN_RADIUS, MONSTER_WANDER_RADIUS);
}

function hasUsableWanderRect(rect) {
  if (!rect) return false;
  return rect.right - rect.left >= MONSTER_WANDER_MIN_RADIUS * 2
    && rect.bottom - rect.top >= MONSTER_WANDER_MIN_RADIUS * 2;
}

function randomMonsterWanderPos(object) {
  const origin = object.spawnPos ?? object.pos ?? WORLD_ORIGIN;
  const radius = monsterWanderRadius(object);
  const distance = MONSTER_WANDER_MIN_RADIUS + Math.random() * Math.max(0, radius - MONSTER_WANDER_MIN_RADIUS);
  const angle = Math.random() * Math.PI * 2;
  const rect = object.spawnRect;
  let x = origin.x + Math.cos(angle) * distance;
  let z = origin.z + Math.sin(angle) * distance;

  if (hasUsableWanderRect(rect)) {
    x = clampNumber(x, rect.left, rect.right);
    z = clampNumber(z, rect.top, rect.bottom);
  }

  return { x, y: origin.y, z };
}

function isMonsterMover(object) {
  return !!object && !object.characterKey && moverProp(object.index)?.isMonster;
}

function isAmbientNpcMover(object) {
  if (!object?.characterKey) return false;
  if (!object.alive) return false;
  if (npcShopItems(object).length > 0) return false;
  const key = object.characterKey ?? "";
  const symbol = moverProp(object.index)?.symbol ?? object.propSymbol ?? "";
  return /(^|_)Guard($|[0-9_])|Patrol/i.test(key) || /PATROL/i.test(symbol);
}

function isMonsterClaimActive(world, object, now) {
  if (!object.claimedBy) return false;
  const ownerClient = world.players?.get(object.claimedBy);
  const expired = !ownerClient || now - (object.claimedAt ?? 0) > MONSTER_CLAIM_TIMEOUT_MS;
  if (!expired) return true;

  object.claimedBy = null;
  object.claimedPartyId = 0;
  object.claimedAt = 0;
  return false;
}

function canMonsterWander(world, object, now) {
  if (!object || !object.alive) return false;
  if (isAmbientNpcMover(object)) return now >= (object.nextWanderAt ?? 0);
  if (!isMonsterMover(object)) return false;
  if (object.aiState === 8 || object.aiState === 9) return false;
  if (object.patrolIndex !== undefined && object.patrolIndex !== NULL_ID) return false;
  if (world.respawnTimers.has(object.id)) return false;
  if (object.aggroTargetId) return false;
  if (isMonsterClaimActive(world, object, now)) return false;
  return now >= (object.nextWanderAt ?? 0);
}

function clearMonsterAggro(object) {
  if (!object) return;
  object.aggroTargetId = null;
  object.aggroAt = 0;
  object.aiDestTargetId = null;
  object.aiDestTargetSentAt = 0;
}

function markMonsterAggro(target, client) {
  if (!target || target.characterKey || !client?.playerId || !target.alive) return;
  const now = Date.now();
  const changedTarget = target.aggroTargetId !== client.playerId;
  target.aggroTargetId = client.playerId;
  target.aggroAt = now;
  target.nextWanderAt = now + MONSTER_WANDER_MAX_DELAY_MS;
  if (changedTarget) {
    target.aiDestTargetId = null;
    target.aiDestTargetSentAt = 0;
    target.nextAttackAt = Math.max(target.nextAttackAt ?? 0, now + MONSTER_AGGRO_FIRST_ATTACK_DELAY_MS);
  }
}

function moveWorldObjectToward(world, object, targetPos, step, stopDistance = 0, options = {}) {
  if (!world || !object?.pos || !targetPos) return false;
  const dx = finiteNumber(targetPos.x, object.pos.x) - object.pos.x;
  const dz = finiteNumber(targetPos.z, object.pos.z) - object.pos.z;
  const dist = Math.sqrt((dx * dx) + (dz * dz));
  if (!Number.isFinite(dist) || dist <= stopDistance + 0.1) return false;

  const move = Math.min(Math.max(0.1, step), Math.max(0, dist - stopDistance));
  if (move <= 0.05) return false;
  const ratio = move / dist;
  const dest = {
    x: object.pos.x + dx * ratio,
    y: finiteNumber(targetPos.y, object.pos.y),
    z: object.pos.z + dz * ratio
  };
  object.angle = Math.atan2(dx, dz) * 180 / Math.PI;
  object.pos = dest;
  if (options.broadcast !== false) broadcastWorldObjectDestPos(world, object, dest);
  return true;
}

function returnMonsterToSpawn(world, object, now) {
  clearMonsterAggro(object);
  const origin = object.spawnPos ?? object.pos;
  if (!origin) return false;
  const moved = moveWorldObjectToward(world, object, origin, MONSTER_RETURN_STEP, 0.4);
  object.nextWanderAt = now + nextMonsterWanderDelayMs();
  return moved;
}

function monsterDamageForPlayer(monster, targetClient) {
  const prop = moverProp(monster.index);
  const min = Math.max(1, finiteInt(prop?.attackMin, monster.level ?? 1));
  const max = Math.max(min, finiteInt(prop?.attackMax, min));
  const raw = randomInt(min, max);
  const bonus = totalCharacterBonuses(targetClient);
  const points = characterMaxPoints(targetClient.character, bonus);
  const defense = Math.max(0, Math.floor((points.sta ?? 0) * 0.35) + (bonus.adjDef ?? 0));
  const levelDelta = (monster.level ?? prop?.level ?? 1) - (targetClient.character?.level ?? 1);
  const scaled = Math.round((raw - defense * 0.25) * clampNumber(1 + levelDelta * 0.035, 0.55, 1.7));
  return Math.max(1, scaled);
}

function applyMonsterAttack(world, monster, targetClient, state, now) {
  if (!world || !monster?.alive || !targetClient?.character || targetClient.socket.destroyed) return false;
  if (now < (monster.nextAttackAt ?? 0)) return true;

  const prop = moverProp(monster.index);
  const interval = clampInt(prop?.reAttackDelayMs ?? MONSTER_ATTACK_INTERVAL_MS, 900, 6000);
  monster.nextAttackAt = now + interval;

  const current = initializeClientVitalPoints(targetClient);
  const damage = Math.min(monsterDamageForPlayer(monster, targetClient), Math.max(0, current.hp - 1));
  if (damage <= 0) return true;
  current.hp = Math.max(1, current.hp - damage);
  persistClientVitalPoints(targetClient);
  state?.save?.();

  for (const online of world.clients) {
    ensureVisibilitySets(online);
    if (online !== targetClient && !online.visibleObjectIds.has(monster.id)) continue;
    const entryCount = online === targetClient ? 3 : 2;
    sendSnapshot(online, entryCount, (writer) => {
      writeMoverAttackEntry(writer, monster.id, targetClient.playerId, OBJMSG_ATK1, PACKET.MELEE_ATTACK, 0, 0);
      writer
        .u32(targetClient.playerId)
        .u16(SNAPSHOTTYPE_DAMAGE)
        .u32(monster.id)
        .u32(damage)
        .u32(AF_GENERIC);
      if (online === targetClient) writeSetPointParamEntry(writer, targetClient.playerId, DST_HP, current.hp);
    });
  }
  return true;
}

function processMonsterAggro(world, object, now) {
  if (!isMonsterMover(object) || !object.alive || !object.aggroTargetId) return false;
  const targetClient = world.players?.get(object.aggroTargetId);
  if (!targetClient?.character || targetClient.socket.destroyed) {
    return returnMonsterToSpawn(world, object, now);
  }

  const origin = object.spawnPos ?? object.pos;
  const targetPos = targetClient.pos ?? targetClient.character.pos;
  const leashSq = MONSTER_LEASH_RANGE * MONSTER_LEASH_RANGE;
  if (horizontalDistanceSq(origin, targetPos) > leashSq) {
    return returnMonsterToSpawn(world, object, now);
  }

  const attackReachSq = MONSTER_ATTACK_REACH * MONSTER_ATTACK_REACH;
  if (horizontalDistanceSq(object.pos, targetPos) <= attackReachSq) {
    if (object.aiDestTargetId) {
      object.aiDestTargetId = null;
      object.aiDestTargetSentAt = 0;
      broadcastWorldObjectDestPos(world, object, object.pos);
    }
    applyMonsterAttack(world, object, targetClient, world.state, now);
    return true;
  }

  const chaseStop = Math.min(MONSTER_ATTACK_REACH * 0.85, MONSTER_CHASE_RANGE);
  if (object.aiDestTargetId !== targetClient.playerId || now - (object.aiDestTargetSentAt ?? 0) > 3000) {
    object.aiDestTargetId = targetClient.playerId;
    object.aiDestTargetSentAt = now;
    broadcastWorldObjectSetDestObj(world, object, targetClient.playerId, 0);
  }
  moveWorldObjectToward(world, object, targetPos, MONSTER_CHASE_STEP, chaseStop, { broadcast: false });
  return true;
}

function runMonsterAiTick(world) {
  if (!world?.clients?.size) return;

  const visibleMonsterIds = new Set();
  for (const online of world.clients) {
    if (!online.character || !online.visibleObjectIds) continue;
    for (const objid of online.visibleObjectIds) visibleMonsterIds.add(objid);
  }

  const now = Date.now();
  for (const object of world.objects.values()) {
    if (!object.aggroTargetId) continue;
    visibleMonsterIds.add(object.id);
  }
  for (const objid of visibleMonsterIds) {
    const object = world.objects.get(objid);
    processMonsterAggro(world, object, now);
  }

  if (!MONSTER_WANDER_ENABLED || visibleMonsterIds.size === 0) return;

  const candidates = [];
  for (const objid of visibleMonsterIds) {
    const object = world.objects.get(objid);
    if (!canMonsterWander(world, object, now)) continue;
    candidates.push(object);
  }
  if (candidates.length === 0) return;

  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  const moveCount = Math.min(MONSTER_WANDER_MAX_PER_TICK, candidates.length);
  for (let i = 0; i < moveCount; i += 1) {
    const object = candidates[i];
    const dest = randomMonsterWanderPos(object);
    object.pos = dest;
    object.nextWanderAt = now + nextMonsterWanderDelayMs();
    broadcastWorldObjectDestPos(world, object, dest);
  }
}

function startMonsterAi(world, state = null) {
  if (!world || world.monsterAiTimer) return;
  world.state = state;
  world.monsterAiTimer = setInterval(() => runMonsterAiTick(world), MONSTER_AI_TICK_MS);
  world.monsterAiTimer.unref?.();
}

function maybePersistClientPosition(client, state) {
  if (!client?.character || !client.pos) return;
  const now = Date.now();
  if (now - (client.lastPositionSaveAt ?? 0) < POSITION_SAVE_INTERVAL_MS) return;
  client.character.pos = client.pos;
  client.lastPositionSaveAt = now;
  state.save();
}

function removeClientFromWorld(client, state) {
  const world = client.world;
  if (!world) return;

  stopAutoAttack(client);
  releasePlayerMonsterClaims(world, client.playerId);
  world.clients.delete(client);

  if (client.character && client.pos) {
    client.character.pos = client.pos;
    state.save();
  }

  if (client.playerId && world.players.get(client.playerId) === client) {
    world.players.delete(client.playerId);
    broadcastToWorld(world, null, 1, (writer) => {
      writer.u32(client.playerId).u16(SNAPSHOTTYPE_DEL_OBJ);
    });
    console.log(`[Cache] LEAVE player=${client.character?.name ?? client.playerId} id=${client.playerId}`);
  }

  client.world = null;
  client.worldObjects = null;
  client.visibleObjectIds = null;
  client.visibleDropIds = null;
  client.openShopItems = null;
  client.itemRecords = null;
  client.runtimeBuffs = null;
  client.skillCooldowns = null;
  client.pendingBlinkpool = null;
  client.setTargetId = null;
  client.vitalPoints = null;
  client.syncedBonuses = null;
  client.sfxHits = null;
  client.consumedSfxHits = null;
  client.pendingRangeDamages = null;
  client.recentRangeDamageByTarget = null;
  clearPendingPickup(client);
  client.lastPositionSaveAt = 0;
  client.playerId = null;
  client.character = null;
  client.pos = null;
  state.unregisterSession?.(client);
}

function sendJoinWithSnapshot(client, character, playerId, state) {
  const world = sharedWorld;
  const previousClient = character ? world.players.get(character.id) : null;
  if (previousClient && previousClient !== client) {
    removeClientFromWorld(previousClient, state);
    previousClient.socket.destroy();
  }

  stopAutoAttack(client);
  client.playerId = character?.id ?? playerId;
  client.character = character;
  if (normalizeCharacterProgress(character)) state.save();
  client.world = world;
  client.worldObjects = world.objects;
  client.lastDialogAt = new Map();
  client.lastDestLogAt = new Map();
  client.runtimeBuffs = new Map();
  client.skillCooldowns = new Map();
  client.pendingBlinkpool = null;
  client.skillQueueRunId = 0;
  client.setTargetId = null;
  client.syncedBonuses = emptyCharacterBonuses();
  client.sfxHits = new Map();
  client.consumedSfxHits = new Set();
  client.pendingRangeDamages = new Map();
  client.recentRangeDamageByTarget = new Map();
  client.pos = character?.pos ?? WORLD_ORIGIN;
  client.lastMoveAt = 0;
  client.lastPositionSaveAt = 0;
  client.itemRecords = character ? createItemRecords(character) : [];
  if (character) initializeClientActionPoint(client, state);
  const worldObjects = character ? visibleWorldObjects(world, client) : [];
  const worldDrops = character ? visibleWorldDrops(world, client) : [];
  const otherPlayers = character ? onlinePlayerClients(world, client) : [];
  client.visibleObjectIds = new Set(worldObjects.map((object) => object.id));
  client.visibleDropIds = new Set(worldDrops.map((drop) => drop.id));
  if (character) initializeClientVitalPoints(client);

  const payload = new PacketWriter()
    .u32(PACKET.JOIN)
    .u32(playerId)
    .i16(character ? 3 + worldObjects.length + worldDrops.length + otherPlayers.length : 0);
  if (character) {
    writeWorldReadInfo(payload, character);
    writeActiveMover(payload, character, {
      full: true,
      itemRecords: client.itemRecords,
      vitalPoints: client.vitalPoints,
      maxPoints: clientMaxVitalPoints(client)
    });
    writeTaskBarEntry(payload, character);
    for (const object of worldObjects) writeNpcMover(payload, object);
    for (const drop of worldDrops) writeDropItem(payload, drop);
    for (const online of otherPlayers) {
      writeActiveMover(payload, online.character, {
        full: false,
        itemRecords: online.itemRecords,
        vitalPoints: online.vitalPoints,
        maxPoints: clientMaxVitalPoints(online)
      });
    }
  }
  client.send(payload.build());

  if (character) {
    sendDerivedCharacterStats(client);
    world.clients.add(client);
    world.players.set(character.id, client);
    broadcastToWorld(world, client, 1, (writer) => {
      writeActiveMover(writer, character, {
        full: false,
        itemRecords: client.itemRecords,
        vitalPoints: client.vitalPoints,
        maxPoints: clientMaxVitalPoints(client)
      });
    });
    console.log(
      `[Cache] ENTER player=${character.name} id=${character.id} online=${world.clients.size} ` +
      `objects=${worldObjects.length} drops=${worldDrops.length}`
    );
  }
}

function sendSnapshot(client, count, writeEntries) {
  if (!client.playerId) return;
  const payload = new PacketWriter()
    .u32(PACKET.SNAPSHOT)
    .u32(client.playerId)
    .i16(count);
  writeEntries(payload);
  client.send(payload.build());
}

function sendText(client, text, mode = TEXT_GENERAL) {
  sendSnapshot(client, 1, (writer) => {
    writer.u32(NULL_ID).u16(SNAPSHOTTYPE_TEXT).u8(mode).string(text);
  });
}

function sanitizeChatText(text) {
  return String(text ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/\\n/g, " ")
    .replace(/[\x00-\x1f\x7f]/g, " ")
    .slice(0, 1023)
    .trim();
}

function writeChatEntry(writer, objid, text) {
  writer.u32(objid).u16(SNAPSHOTTYPE_CHAT).string(text);
}

function broadcastChat(client, text) {
  if (!client.world || !client.playerId || !client.character) return;
  const chat = sanitizeChatText(text);
  if (!chat) return;

  broadcastToWorld(client.world, null, 1, (writer) => {
    writeChatEntry(writer, client.playerId, chat);
  });
  console.log(`[Cache] CHAT player=${client.character.name} text=${JSON.stringify(chat)}`);
}

function isEquipmentTestBypassCharacter(character) {
  return character?.equipmentTestBypass === true;
}

function resolveGmItem(value, allowAnyKnownItem = false) {
  const token = String(value ?? "").trim().toLowerCase();
  if (!token) return 0;
  const numeric = Number.parseInt(token, 10);
  if (Number.isFinite(numeric) && SAFE_GM_ITEM_IDS.has(numeric)) return numeric;
  if (allowAnyKnownItem && Number.isFinite(numeric) && ITEM_PROPS.has(numeric)) return numeric;
  return GM_ITEM_ALIASES.get(token) ?? 0;
}

function resolveGmMonster(value) {
  const token = String(value ?? "").trim().toLowerCase();
  if (!token) return 0;
  const numeric = Number.parseInt(token, 10);
  if (Number.isFinite(numeric) && SAFE_GM_MONSTER_IDS.has(numeric)) return numeric;
  return GM_MONSTER_ALIASES.get(token) ?? 0;
}

function monsterMaxHp(index) {
  return moverMaxHp(index);
}

function sendGmHelp(client) {
  sendText(client, "GM: /item <id|name> [count], /gold <amount>, /exp <amount>, /level <level>");
  sendText(client, "GM: /spawn <id|aibatt|mushpang|burudeng> [count], /job <merc|acro|assist|mage>, /where, /respawn, /equiptest <on|off>");
}

function sendLevelUpState(client) {
  if (!client.character || !client.playerId) return;
  const bonus = totalCharacterBonuses(client);
  const points = setClientVitalPointsToMax(client, bonus);
  sendSnapshot(client, 6, (writer) => {
    writeSetLevelEntry(writer, client.playerId, client.character.level);
    writeSetGrowthLearningPointEntry(writer, client.playerId, client.character.remainGP);
    writeSetStateEntry(writer, client.playerId, client.character, bonus);
    writeVitalPointEntries(writer, client.playerId, client.character, bonus, client.vitalPoints, points);
  });

  if (client.world) {
    broadcastToWorld(client.world, client, 1, (writer) => {
      writeSetLevelEntry(writer, client.playerId, client.character.level);
    });
  }
}

function addGoldToCharacter(client, amount, state) {
  const delta = finiteInt(amount, 0);
  if (!client.character || !client.playerId || delta === 0) return false;
  client.character.gold = clampInt(clampInt(client.character.gold, 0, MAX_GOLD) + delta, 0, MAX_GOLD);
  state.save();
  sendSnapshot(client, 1, (writer) => {
    writeSetGoldEntry(writer, client.playerId, client.character.gold);
  });
  sendText(client, `GM gold: ${client.character.gold} Penya.`);
  return true;
}

function setCharacterLevel(client, level, state) {
  if (!client.character || !client.playerId) return false;
  const nextLevel = clampInt(level, 1, maxLevelForCharacter(client.character));
  client.character.level = nextLevel;
  client.character.deathLevel = nextLevel;
  client.character.exp = 0;
  client.character.remainGP = Math.max(0, totalStatPointsForLevel(nextLevel) - statPointsSpent(client.character));
  client.character.skillLevel = Math.max(0, finiteInt(client.character.skillLevel, 0));
  client.character.skillPoint = Math.max(0, finiteInt(client.character.skillPoint, 0));
  state.save();

  sendSnapshot(client, 1, (writer) => {
    writeSetExperienceEntry(writer, client.playerId, client.character);
  });
  sendLevelUpState(client);
  sendText(client, `GM level: ${nextLevel}.`);
  return true;
}

function addExpToCharacter(client, amount, state) {
  if (!client.character || !client.playerId) return false;
  const exp = Math.max(0, finiteInt(amount, 0));
  if (exp <= 0) return false;
  const progress = addCharacterExp(client.character, exp);
  state.save();

  sendSnapshot(client, 1, (writer) => {
    writeSetExperienceEntry(writer, client.playerId, client.character);
  });
  if (progress.levelUps > 0) sendLevelUpState(client);
  sendText(client, `GM exp +${exp}. Level ${progress.oldLevel}->${progress.level}.`);
  return true;
}

function spawnGmMonsters(client, index, count) {
  if (!client.world || !client.pos) return [];
  const total = clampInt(count, 1, 12);
  const spawned = [];

  for (let i = 0; i < total; i += 1) {
    const angle = (Math.PI * 2 * i) / total;
    const distance = 5 + Math.floor(i / 6) * 3;
    const pos = {
      x: client.pos.x + Math.cos(angle) * distance,
      y: client.pos.y,
      z: client.pos.z + Math.sin(angle) * distance
    };
    const object = makeWorldObject({
      id: client.world.nextObjectId++,
      index,
      pos,
      spawnIndex: i,
      spawnRect: { left: pos.x - 10, top: pos.z - 10, right: pos.x + 10, bottom: pos.z + 10 }
    });
    client.world.objects.set(object.id, object);
    spawned.push(object);
  }

  if (spawned.length > 0) {
    for (const object of spawned) broadcastAddWorldObject(client.world, object);
  }
  return spawned;
}

function respawnAllMonsters(client) {
  if (!client.world) return 0;
  const revived = [];

  for (const [id, timer] of client.world.respawnTimers.entries()) {
    clearTimeout(timer);
    client.world.respawnTimers.delete(id);
  }

  for (const object of client.world.objects.values()) {
    if (object.characterKey) continue;
    object.hp = object.maxHp ?? monsterMaxHp(object.index);
    object.maxHp = object.maxHp ?? object.hp;
    object.pos = { ...(object.spawnPos ?? object.pos) };
    object.alive = true;
    object.claimedBy = null;
    object.claimedPartyId = 0;
    object.claimedAt = 0;
    object.nextWanderAt = Date.now() + initialMonsterWanderDelayMs(object.id, object.spawnIndex);
    revived.push(object);
  }

  if (revived.length > 0) {
    for (const object of revived) {
      broadcastRemoveWorldObject(client.world, object.id);
      broadcastAddWorldObject(client.world, object);
    }
  }
  return revived.length;
}

function handleGmCommand(client, text, state) {
  const commandText = sanitizeChatText(text).slice(1).trim();
  if (!commandText) {
    sendGmHelp(client);
    return true;
  }

  const [commandRaw, ...args] = commandText.split(/\s+/);
  const command = commandRaw.toLowerCase();

  if (command === "help" || command === "?") {
    sendGmHelp(client);
    return true;
  }

  if (command === "where" || command === "pos") {
    const pos = client.pos ?? WORLD_ORIGIN;
    sendText(client, `GM pos: ${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)}.`);
    return true;
  }

  if (command === "item" || command === "give") {
    const itemId = resolveGmItem(args[0], isEquipmentTestBypassCharacter(client.character));
    const count = clampInt(Number.parseInt(args[1] ?? "1", 10), 1, 32767);
    if (!itemId) {
      sendText(client, "GM item usage: /item <id|lollipop|twinkle|sword|shield> [count].");
      if (!isEquipmentTestBypassCharacter(client.character)) {
        sendText(client, "Use /equiptest on with a test character to allow any known item id.");
      }
      return true;
    }
    const result = addInventoryItem(client, itemId, count);
    if (!result) {
      sendText(client, "GM item failed: inventory full.");
      return true;
    }
    saveItemRecords(client.character, client.itemRecords, state);
    for (const record of result.records) sendCreateInventoryItem(client, record);
    sendText(client, `GM item: ${itemId} x${result.added}.`);
    return true;
  }

  if (command === "gold" || command === "penya") {
    if (!addGoldToCharacter(client, Number.parseInt(args[0] ?? "0", 10), state)) {
      sendText(client, "GM gold usage: /gold <amount>.");
    }
    return true;
  }

  if (command === "exp") {
    if (!addExpToCharacter(client, Number.parseInt(args[0] ?? "0", 10), state)) {
      sendText(client, "GM exp usage: /exp <amount>.");
    }
    return true;
  }

  if (command === "level" || command === "lvl") {
    if (!setCharacterLevel(client, Number.parseInt(args[0] ?? "0", 10), state)) {
      sendText(client, "GM level usage: /level <1-15>.");
    }
    return true;
  }

  if (command === "job" || command === "changejob") {
    const option = FIRST_JOB_BY_ALIAS.get(String(args[0] ?? "").toLowerCase());
    if (!option || !applyFirstJobChange(client, option, state)) {
      sendText(client, "GM job usage: /job <merc|acro|assist|mage>.");
    }
    return true;
  }

  if (command === "equiptest") {
    const mode = String(args[0] ?? "").toLowerCase();
    if (!["on", "off", "1", "0", "true", "false"].includes(mode)) {
      sendText(client, `GM equiptest: ${isEquipmentTestBypassCharacter(client.character) ? "on" : "off"}. Usage: /equiptest <on|off>.`);
      return true;
    }
    client.character.equipmentTestBypass = mode === "on" || mode === "1" || mode === "true";
    state.save();
    sendText(client, `GM equiptest: ${client.character.equipmentTestBypass ? "on" : "off"}.`);
    return true;
  }

  if (command === "spawn") {
    const index = resolveGmMonster(args[0]);
    const count = clampInt(Number.parseInt(args[1] ?? "1", 10), 1, 12);
    if (!index) {
      sendText(client, "GM spawn usage: /spawn <id|aibatt|mushpang|burudeng> [count].");
      return true;
    }
    const spawned = spawnGmMonsters(client, index, count);
    sendText(client, `GM spawn: ${spawned.length} monster(s), index ${index}.`);
    return true;
  }

  if (command === "respawn") {
    const count = respawnAllMonsters(client);
    sendText(client, `GM respawn: ${count} monster(s).`);
    return true;
  }

  sendText(client, `Unknown GM command: /${command}. Try /help.`);
  return true;
}

function writeRunScriptRemoveAllKeys(writer, objid) {
  writer.u32(objid).u16(SNAPSHOTTYPE_RUNSCRIPTFUNC).u16(FUNCTYPE_REMOVEALLKEY);
}

function writeRunScriptSay(writer, objid, text, questId = 0) {
  writer.u32(objid).u16(SNAPSHOTTYPE_RUNSCRIPTFUNC).u16(FUNCTYPE_SAY).string(text).u32(questId);
}

function writeRunScriptAddKey(writer, objid, label, key, param = 0, questId = 0, funcType = FUNCTYPE_ADDKEY) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_RUNSCRIPTFUNC)
    .u16(funcType)
    .string(label)
    .string(key)
    .u32(param)
    .u32(questId);
}

function writeRunScriptExit(writer, objid) {
  writer.u32(objid).u16(SNAPSHOTTYPE_RUNSCRIPTFUNC).u16(FUNCTYPE_EXIT);
}

function ensureCharacterQuests(character) {
  if (!character) return {};
  if (!character.quests || typeof character.quests !== "object" || Array.isArray(character.quests)) {
    character.quests = {};
  }
  return character.quests;
}

function getBabarioQuest(character) {
  const quest = ensureCharacterQuests(character)[BABARIO_QUEST_ID];
  if (!quest || typeof quest !== "object") return { status: "none", kills: 0 };
  return {
    status: quest.status ?? "none",
    kills: clampInt(quest.kills, 0, BABARIO_QUEST_TARGET)
  };
}

function setBabarioQuest(character, quest) {
  ensureCharacterQuests(character)[BABARIO_QUEST_ID] = {
    status: quest.status,
    kills: clampInt(quest.kills, 0, BABARIO_QUEST_TARGET),
    updatedAt: Date.now()
  };
}

function isAibatt(target) {
  return target?.index === MI_AIBATT1 || target?.index === MI_AIBATT2;
}

function isBobokuCharacterKey(characterKey) {
  return characterKey === STATIC_NPC_CHARACTER_KEY;
}

function isBabarioNpc(client, objid) {
  const object = client.worldObjects?.get(objid);
  return isBobokuCharacterKey(object?.characterKey);
}

function isJobChangeNpc(client, objid) {
  const object = client.worldObjects?.get(objid);
  return object?.role === JOB_CHANGE_NPC_ROLE;
}

function findNpcObject(client, objid) {
  const object = client.worldObjects?.get(objid);
  return object?.characterKey ? object : null;
}

function npcDefinition(object) {
  return CHARACTER_DEFINITIONS.get(object?.characterKey) ?? null;
}

function npcDisplayName(object) {
  if (!object) return "NPC";
  if (object.name && !/^[A-Za-z]+_[A-Za-z0-9_]+$/.test(object.name)) return object.name.replace(/^\[|\]$/g, "");
  const definitionName = npcDefinition(object)?.displayName;
  if (definitionName && !/^n\/a$/i.test(definitionName)) return definitionName;
  return String(object.characterKey ?? "NPC").replace(/^(MaFl|MaSa|MaDa|MaMa)_/, "").replace(/_/g, " ");
}

function npcHasMenu(object, menu, definition = npcDefinition(object)) {
  return (definition?.menus ?? []).includes(menu);
}

function npcSourceRoleText(object, definition = npcDefinition(object)) {
  if (!definition) return "Dialog data is pending.";
  if (definition.hasTeleporter) return "I can teleport you to registered locations.";
  if (definition.hasNpcBuff) return "I can share helpful buffs with you.";
  if (npcHasMenu(object, "MMI_BANKING", definition)) return "I provide bank services.";
  if (npcHasMenu(object, "MMI_GUILDBANKING", definition)) return "I provide guild bank services.";
  if (npcHasMenu(object, "MMI_MARKING", definition)) return "I can save your lodelight position.";
  if (definition.hasTrade) {
    if (definition.structure === "SRT_WEAPON") return "I sell weapons and combat equipment.";
    if (definition.structure === "SRT_SHIELD") return "I sell armor and defensive equipment.";
    if (definition.structure === "SRT_MAGIC") return "I sell magic equipment and blinkwings.";
    if (definition.structure === "SRT_GENERAL") return "I sell general supplies.";
    if (definition.structure === "SRT_STATION") return "I sell travel and flying supplies.";
    if (definition.structure === "SRT_FOOD") return "I sell food and recovery supplies.";
    return "I can trade with you.";
  }
  if (definition.hasDialog) return "How can I help you?";
  return "There is no available service yet.";
}

function npcDialogButtons(object, definition = npcDefinition(object)) {
  const buttons = [];
  if (CHARACTER_NPC_BUFFS.has(object?.characterKey) || definition?.hasNpcBuff) {
    buttons.push({ label: "Get Buffed", key: "buff" });
  }
  for (const target of definition?.teleports ?? []) {
    const label = TELEPORT_DESTINATION_LABELS[target.index] ?? `Teleport ${target.index + 1}`;
    buttons.push({ label, key: `teleport_${target.index}` });
  }
  if (npcHasMenu(object, "MMI_BANKING", definition)) buttons.push({ label: "Bank", key: "bank" });
  if (npcHasMenu(object, "MMI_GUILDBANKING", definition)) buttons.push({ label: "Guild Bank", key: "guild_bank" });
  if (npcHasMenu(object, "MMI_MARKING", definition)) buttons.push({ label: "Set Lodelight", key: "lodelight" });
  if (npcShopItems(object).length > 0 && (definition?.hasTrade || CHARACTER_VENDOR_SHOPS.has(object?.characterKey))) {
    buttons.push({ label: "Trade", key: "shop" });
  }
  buttons.push({ label: "Close", key: "exit" });
  return buttons;
}

function babarioDialog(client, key) {
  const quest = getBabarioQuest(client.character);
  const buttons = [{ label: "Shop", key: "shop", type: FUNCTYPE_ADDKEY }];
  let text = "Welcome to Flaris. I can sell simple supplies, and I have a small cleanup task.";

  if (quest.status === "completed") {
    text = "Thanks again. Flaris is a little safer now.";
    buttons.push({ label: "Cleanup Done", key: "quest_done", type: FUNCTYPE_ADDKEY });
  } else if (quest.status === "active") {
    if (quest.kills >= BABARIO_QUEST_TARGET) {
      text = "Good work. You finished the Aibatt cleanup. Take your reward.";
      buttons.push({ label: "Claim Reward", key: "quest_complete", type: FUNCTYPE_ADDKEY });
    } else {
      text = `Aibatt cleanup: ${quest.kills}/${BABARIO_QUEST_TARGET}. Come back after you defeat enough Aibatts.`;
      buttons.push({ label: `Progress ${quest.kills}/${BABARIO_QUEST_TARGET}`, key: "quest_status", type: FUNCTYPE_ADDKEY });
    }
  } else {
    text = "Could you defeat 3 Aibatts near town? I will pay you for the help.";
    buttons.push({ label: "Aibatt Cleanup", key: "quest_start", type: FUNCTYPE_ADDKEY });
  }

  buttons.push({ label: "Close", key: "exit", type: FUNCTYPE_ADDKEY });
  return { text, buttons };
}

function jobChangeDialog(client) {
  const level = clampInt(client.character?.level, 1, MAX_VAGRANT_LEVEL);
  const currentJob = clampInt(client.character?.job, 0, MAX_JOB - 1);
  const current = currentJob === JOB_VAGRANT
    ? "Vagrant"
    : (FIRST_JOB_BY_ID.get(currentJob)?.label ?? `Job ${currentJob}`);
  const buttons = [];
  let text = `Job Changer\nCurrent job: ${current}.\nChoose a first job and I will change it instantly.`;

  if (level < MAX_VAGRANT_LEVEL) {
    text = `Job Changer\nYou need level ${MAX_VAGRANT_LEVEL} for first job change.`;
  } else {
    for (const option of FIRST_JOB_OPTIONS) {
      buttons.push({ label: option.label, key: option.key, type: FUNCTYPE_ADDKEY });
    }
  }

  buttons.push({ label: "Close", key: "exit", type: FUNCTYPE_ADDKEY });
  return { text, buttons };
}

function applyFirstJobChange(client, option, state) {
  if (!client.character || !client.playerId || !option) return false;
  normalizeCharacterProgress(client.character);
  if (clampInt(client.character.level, 1, MAX_VAGRANT_LEVEL) < MAX_VAGRANT_LEVEL) {
    sendText(client, `You need level ${MAX_VAGRANT_LEVEL} to change job.`);
    return false;
  }

  client.character.job = option.job;
  client.character.str = 15;
  client.character.sta = 15;
  client.character.dex = 15;
  client.character.int = 15;
  client.character.remainGP = totalStatPointsForLevel(client.character.level);
  client.character.skills = buildFirstJobSkillSlots(option.job);
  client.character.skillPoint = Math.max(0, finiteInt(client.character.skillPoint, 0));
  client.character.skillLevel = Math.max(0, finiteInt(client.character.skillLevel, 0));
  setClientVitalPointsToMax(client);
  persistClientVitalPoints(client);
  state.save();

  sendSnapshot(client, 7, (writer) => {
    writeSetJobSkillEntry(writer, client.playerId, client.character);
    writeSetGrowthLearningPointEntry(writer, client.playerId, client.character.remainGP);
    writeSetStateEntry(writer, client.playerId, client.character);
    writeVitalPointEntries(writer, client.playerId, client.character, null, client.vitalPoints, clientMaxVitalPoints(client));
    writeSetExperienceEntry(writer, client.playerId, client.character);
  });

  if (client.world) {
    broadcastToWorld(client.world, client, 1, (writer) => {
      writeSetJobSkillEntry(writer, client.playerId, client.character);
    });
  }

  sendText(client, `Changed job to ${option.label}.`);
  console.log(`[Cache] CHANGE_JOB player=${client.character.name} job=${option.job} label=${option.label}`);
  return true;
}

function sendNpcDialogScript(client, objid, key = "") {
  const object = findNpcObject(client, objid);
  if (!object) return false;

  if (isJobChangeNpc(client, objid)) {
    const dialog = jobChangeDialog(client);
    sendSnapshot(client, 2 + dialog.buttons.length, (writer) => {
      writeRunScriptRemoveAllKeys(writer, client.playerId);
      writeRunScriptSay(writer, client.playerId, dialog.text);
      for (const button of dialog.buttons) {
        writeRunScriptAddKey(writer, client.playerId, button.label, button.key, 0, 0, button.type);
      }
    });
    return true;
  }

  if (!isBabarioNpc(client, objid)) {
    const definition = npcDefinition(object);
    const name = npcDisplayName(object);
    const sourceDialog = definition?.dialog || object.dialog || "";
    const text = sourceDialog
      ? `${name}\n${npcSourceRoleText(object, definition)}\nSource dialog: ${sourceDialog}`
      : `${name}\n${npcSourceRoleText(object, definition)}`;
    const buttons = npcDialogButtons(object, definition);
    sendSnapshot(client, 2 + buttons.length, (writer) => {
      writeRunScriptRemoveAllKeys(writer, client.playerId);
      writeRunScriptSay(writer, client.playerId, text);
      for (const button of buttons) {
        writeRunScriptAddKey(writer, client.playerId, button.label, button.key, 0, 0, FUNCTYPE_ADDKEY);
      }
    });
    return true;
  }

  const dialog = babarioDialog(client, key);
  sendSnapshot(client, 2 + dialog.buttons.length, (writer) => {
    writeRunScriptRemoveAllKeys(writer, client.playerId);
    writeRunScriptSay(writer, client.playerId, dialog.text);
    for (const button of dialog.buttons) {
      writeRunScriptAddKey(writer, client.playerId, button.label, button.key, 0, 0, button.type);
    }
  });
  return true;
}

function sendNpcDialogExit(client) {
  sendSnapshot(client, 1, (writer) => {
    writeRunScriptExit(writer, client.playerId);
  });
}

function sendOpenShopWnd(client, objid) {
  const object = findNpcObject(client, objid);
  const shopItems = npcShopItems(object);
  if (!object || shopItems.length === 0) return false;

  client.shopNpcId = objid;
  client.openShopItems = shopItems;
  sendSnapshot(client, 1, (writer) => {
    writer.u32(objid).u16(SNAPSHOTTYPE_OPENSHOPWND);
    for (let tab = 0; tab < MAX_VENDOR_INVENTORY_TAB; tab += 1) {
      writeVendorItemContainer(writer, shopItems.filter((item) => item.tab === tab));
    }
  });
  console.log(
    `[Cache] OPEN_SHOP player=${client.character?.name ?? client.playerId} npc=${objid} ` +
    `character=${object.characterKey} items=${shopItems.length}`
  );
  return true;
}

function findShopItem(client, tab, slot, itemId) {
  const openItems = client.openShopItems ?? [];
  const item = openItems.find((entry) => entry.tab === tab && entry.slot === slot);
  if (item?.itemId === itemId) return item;
  return openItems.find((entry) => entry.tab === tab && entry.itemId === itemId) ?? null;
}

function handleNpcScriptDialog(client, objid, key, state) {
  const object = findNpcObject(client, objid);
  if (!object) return false;
  if (isJobChangeNpc(client, objid)) {
    const scriptKey = key && key !== "#init" ? key : "";
    if (scriptKey === "exit") {
      sendNpcDialogExit(client);
      return true;
    }
    const option = FIRST_JOB_BY_KEY.get(scriptKey);
    if (option) {
      sendNpcDialogExit(client);
      applyFirstJobChange(client, option, state);
      return true;
    }
    sendNpcDialogScript(client, objid, scriptKey);
    return true;
  }

  if (!isBabarioNpc(client, objid)) {
    if (key === "exit") sendNpcDialogExit(client);
    else if (key === "buff") {
      sendNpcDialogExit(client);
      applyNpcBuff(client, object, state);
    }
    else if (key === "shop") {
      sendNpcDialogExit(client);
      sendOpenShopWnd(client, objid);
    }
    else if (key === "bank") {
      sendNpcDialogExit(client);
      openBankWindow(client);
    }
    else if (key === "guild_bank") {
      sendNpcDialogExit(client);
      sendText(client, "Guild bank services need guild data and are not available yet.");
    }
    else if (key === "lodelight") {
      sendNpcDialogExit(client);
      handleSetLodelight(client, state);
    }
    else if (/^teleport_\d+$/.test(key)) {
      const index = Number.parseInt(key.slice("teleport_".length), 10);
      const target = teleporterTargetFor(object.characterKey, index);
      sendNpcDialogExit(client);
      if (target) teleportCharacter(client, target, state, "teleporter-dialog");
      else sendText(client, "That teleport destination is not available.");
    }
    else sendNpcDialogScript(client, objid, key);
    return true;
  }
  const scriptKey = key && key !== "#init" ? key : "";

  if (scriptKey === "exit") {
    sendNpcDialogExit(client);
    return true;
  }

  if (scriptKey === "shop") {
    sendNpcDialogExit(client);
    sendOpenShopWnd(client, objid);
    return true;
  }

  if (scriptKey === "quest_start") {
    const quest = getBabarioQuest(client.character);
    if (quest.status !== "completed") {
      setBabarioQuest(client.character, { status: "active", kills: quest.kills });
      state.save();
      sendText(client, `Aibatt Cleanup started: 0/${BABARIO_QUEST_TARGET}`);
    }
    sendNpcDialogScript(client, objid, "quest_status");
    return true;
  }

  if (scriptKey === "quest_complete") {
    const quest = getBabarioQuest(client.character);
    if (quest.status === "active" && quest.kills >= BABARIO_QUEST_TARGET) {
      setBabarioQuest(client.character, { status: "completed", kills: BABARIO_QUEST_TARGET });
      grantBabarioQuestReward(client, state);
      sendNpcDialogScript(client, objid, "quest_done");
      return true;
    }
    sendNpcDialogScript(client, objid, "quest_status");
    return true;
  }

  sendNpcDialogScript(client, objid, scriptKey);
  return true;
}

function handleOpenShopRequest(client, reader) {
  if (reader.remaining < 4) return false;
  const objid = reader.u32();
  return sendOpenShopWnd(client, objid);
}

function isFourDigitPass(value) {
  return /^\d{4}$/.test(String(value ?? ""));
}

function characterBankPass(character) {
  return isFourDigitPass(character?.bankPass) ? String(character.bankPass) : "0000";
}

function isNearNpcMenu(client, menu, range = NPC_BUFF_RANGE) {
  if (!client?.worldObjects || !client.pos) return false;
  const rangeSq = range * range;
  for (const object of client.worldObjects.values()) {
    if (!object?.characterKey) continue;
    if (!npcHasMenu(object, menu)) continue;
    if (horizontalDistanceSq(client.pos, object.pos) <= rangeSq) return true;
  }
  return false;
}

function sendBankWindow(client, mode, dwId = NULL_ID, itemId = 0) {
  sendSnapshot(client, 1, (writer) => {
    writer.u32(client.playerId).u16(SNAPSHOTTYPE_BANKWINDOW).i32(mode).u32(dwId).u32(itemId);
  });
}

function sendChangeBankPass(client, mode, dwId = NULL_ID, itemId = 0) {
  sendSnapshot(client, 1, (writer) => {
    writer.u32(client.playerId).u16(SNAPSHOTTYPE_CHANGEBANKPASS).i32(mode).u32(dwId).u32(itemId);
  });
}

function sendConfirmBankPass(client, mode, dwId = NULL_ID, itemId = 0) {
  sendSnapshot(client, 1, (writer) => {
    writer.u32(client.playerId).u16(SNAPSHOTTYPE_CONFIRMBANKPASS).i32(mode).u32(dwId).u32(itemId);
  });
}

function openBankWindow(client, dwId = NULL_ID, itemId = 0) {
  if (!client.character || !client.playerId) return false;
  const pass = characterBankPass(client.character);
  client.bankWindowOpen = true;
  sendBankWindow(client, pass === "0000" ? 0 : 1, dwId, itemId);
  console.log(`[Cache] BANK_WINDOW player=${client.character.name} mode=${pass === "0000" ? 0 : 1}`);
  return true;
}

function handleOpenBankWindow(client, reader) {
  if (!client.character || reader.remaining < 8) return false;
  const dwId = reader.u32();
  const itemId = reader.u32();
  if (dwId === NULL_ID && !isNearNpcMenu(client, "MMI_BANKING")) {
    sendText(client, "You need to be near a bank NPC.");
    return false;
  }
  return openBankWindow(client, dwId, itemId);
}

function handleChangeBankPass(client, reader, state) {
  if (!client.character) return false;
  if (reader.remaining < 4) return false;
  const lastPass = reader.string(10);
  if (reader.remaining < 4) return false;
  const newPass = reader.string(10);
  if (reader.remaining < 8) return false;
  const dwId = reader.u32();
  const itemId = reader.u32();
  const ok = lastPass === characterBankPass(client.character) && isFourDigitPass(newPass);
  if (ok) {
    client.character.bankPass = newPass;
    state.save();
  }
  sendChangeBankPass(client, ok ? 1 : 0, dwId, itemId);
  console.log(`[Cache] BANK_CHANGE_PASS player=${client.character.name} ok=${ok ? 1 : 0}`);
  return ok;
}

function handleConfirmBank(client, reader) {
  if (!client.character) return false;
  if (reader.remaining < 4) return false;
  const pass = reader.string(10);
  if (reader.remaining < 8) return false;
  const dwId = reader.u32();
  const itemId = reader.u32();
  const ok = pass === characterBankPass(client.character);
  client.bankOpen = ok;
  sendConfirmBankPass(client, ok ? 1 : 0, dwId, itemId);
  console.log(`[Cache] BANK_CONFIRM player=${client.character.name} ok=${ok ? 1 : 0}`);
  return ok;
}

function handleSetLodelight(client, state) {
  if (!client.character || !client.pos) return false;
  if (!isNearNpcMenu(client, "MMI_MARKING")) {
    sendText(client, "You need to be near a lodelight NPC.");
    return false;
  }
  client.character.markingWorldId = client.character.worldId ?? WORLD_MADRIGAL;
  client.character.markingPos = { ...client.pos };
  state.save();
  sendText(client, "Lodelight position saved.");
  console.log(
    `[Cache] LODELIGHT player=${client.character.name} ` +
    `pos=${client.pos.x},${client.pos.y},${client.pos.z}`
  );
  return true;
}

function teleportCharacter(client, target, state, source = "teleport") {
  if (!client.world || !client.character || !client.playerId || !target?.pos) return false;
  if ((target.worldId ?? WORLD_MADRIGAL) !== WORLD_MADRIGAL) {
    sendText(client, "This destination is not available yet.");
    return false;
  }

  stopAutoAttack(client);
  clearPendingPickup(client);

  client.pos = { ...target.pos };
  client.character.pos = { ...target.pos };
  client.character.worldId = target.worldId ?? WORLD_MADRIGAL;
  client.lastMoveAt = Date.now();
  client.lastPositionSaveAt = Date.now();
  state.save();

  sendSnapshot(client, 1, (writer) => {
    writeSetPosEntry(writer, client.playerId, target.pos);
  });
  broadcastToWorld(client.world, client, 1, (writer) => {
    writeSetPosEntry(writer, client.playerId, target.pos);
  });
  refreshClientWorldVisibility(client);

  console.log(
    `[Cache] ${source.toUpperCase()} player=${client.character.name} ` +
    `target=${target.pos.x},${target.pos.y},${target.pos.z}`
  );
  return true;
}

function normalizeClientVector(pos) {
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !Number.isFinite(pos.z)) return null;
  return {
    x: finiteNumber(pos.x, 0),
    y: finiteNumber(pos.y, 0),
    z: finiteNumber(pos.z, 0)
  };
}

function handleTeleSkill(client, reader, state) {
  if (!client.world || !client.character || !client.playerId || reader.remaining < 12) return;
  const pos = normalizeClientVector(reader.vector3());
  if (!pos) return;

  const pending = client.pendingBlinkpool;
  client.pendingBlinkpool = null;
  if (!pending || (pending.expiresAt ?? 0) < Date.now()) {
    console.log(`[Cache] TELESKILL rejected player=${client.character.name} reason=no-pending-blinkpool`);
    return;
  }

  const details = useSkillSlotForRequestDetails(client.character, SKILL_BLINKPOOL);
  const level = clampInt(details?.slot?.level ?? 0, 0, MAX_SKILL_LEVEL);
  if (!details || level <= 0) {
    console.log(`[Cache] TELESKILL rejected player=${client.character.name} reason=no-blinkpool-skill`);
    return;
  }

  teleportCharacter(client, { worldId: client.character.worldId ?? WORLD_MADRIGAL, pos }, state, "blinkpool");
}

function teleporterTargetFor(characterKey, index) {
  const definition = CHARACTER_DEFINITIONS.get(characterKey);
  const target = definition?.teleports?.[index];
  return target ? { ...target, pos: { ...target.pos } } : null;
}

function handleTeleporterRequest(client, reader, state) {
  if (!client.character || reader.remaining < 8) return false;
  const characterKey = reader.string(64);
  const index = reader.i32();
  const target = teleporterTargetFor(characterKey, index);
  if (!target) {
    sendText(client, "That teleport destination is not available.");
    console.log(`[Cache] TELEPORTER rejected player=${client.character.name} key=${characterKey} index=${index}`);
    return false;
  }
  return teleportCharacter(client, target, state, "teleporter");
}

function handleBuyItem(client, reader, state) {
  if (!client.character || !client.itemRecords || reader.remaining < 8) return;

  const tab = reader.u8();
  const slot = reader.u8();
  const requestedCount = reader.i16();
  const itemId = reader.u32();
  const shopItem = findShopItem(client, tab, slot, itemId);

  if (!shopItem || !findNpcObject(client, client.shopNpcId ?? NULL_ID)) {
    sendText(client, "That shop item is not available.");
    return;
  }

  const price = Math.max(1, finiteInt(shopItem.price, 1));
  const available = Math.max(1, finiteInt(shopItem.count, 1));
  const wanted = clampInt(requestedCount, 1, available);
  const currentGold = clampInt(client.character.gold, 0, MAX_GOLD);
  let count = Math.min(wanted, Math.floor(currentGold / price));
  if (isArrowItem(shopItem.itemId)) {
    count = Math.min(
      Math.max(count, stackMaxForItem(shopItem.itemId)),
      available,
      Math.floor(currentGold / price)
    );
  }

  if (count <= 0) {
    sendText(client, "You do not have enough Penya.");
    return;
  }

  const result = addInventoryItem(client, shopItem.itemId, count);
  if (!result) {
    sendText(client, "Your inventory is full.");
    return;
  }

  count = result.added;
  const total = price * count;
  client.character.gold = clampInt(currentGold - total, 0, MAX_GOLD);
  saveItemRecords(client.character, client.itemRecords, state);

  for (const record of result.records) {
    sendCreateInventoryItem(client, record);
  }
  sendSnapshot(client, 1, (writer) => {
    writeSetGoldEntry(writer, client.playerId, client.character.gold);
  });
  sendText(client, `Bought ${shopItem.name} x${count} for ${total} Penya.`);
  console.log(
    `[Cache] BUY_ITEM player=${client.character.name} tab=${tab} slot=${slot} item=${shopItem.itemId} ` +
    `count=${count} total=${total} gold=${client.character.gold}`
  );
}

function sellPriceForItem(itemId) {
  const item = ITEM_PROPS.get(itemId);
  return Math.max(1, Math.floor((item?.cost ?? SHOP_PRICE_BY_ITEM.get(itemId) ?? 4) / 4));
}

function handleSellItem(client, reader, state) {
  if (!client.character || !client.itemRecords || reader.remaining < 3) return;

  const objId = reader.u8();
  const requestedCount = reader.i16();
  const record = findItemRecord(client, objId);
  if (!record) return;

  if (record.part !== null) {
    sendText(client, "Unequip the item before selling it.");
    return;
  }

  const oldCount = clampInt(record.count ?? 1, 1, stackMaxForItem(record.itemId));
  const count = clampInt(requestedCount, 1, oldCount);
  const newCount = oldCount - count;
  const price = sellPriceForItem(record.itemId) * count;
  client.character.gold = clampInt(clampInt(client.character.gold, 0, MAX_GOLD) + price, 0, MAX_GOLD);
  if (newCount > 0) {
    record.count = newCount;
  } else {
    client.itemRecords = client.itemRecords.filter((item) => item !== record);
  }
  saveItemRecords(client.character, client.itemRecords, state);

  sendSnapshot(client, 2, (writer) => {
    writeUpdateItemCountEntry(writer, client.playerId, objId, newCount);
    writeSetGoldEntry(writer, client.playerId, client.character.gold);
  });
  sendText(client, `Sold item ${record.itemId} for ${price} Penya.`);
  console.log(
    `[Cache] SELL_ITEM player=${client.character.name} obj=${objId} item=${record.itemId} ` +
    `price=${price} gold=${client.character.gold}`
  );
}

function handleDoUseItem(client, reader, state) {
  if (!client.character || !client.itemRecords || !client.playerId || reader.remaining < 12) return;

  const dwData = reader.u32();
  const targetObjId = reader.u32();
  const part = reader.i32();
  const record = findUseItemRecord(client, dwData, targetObjId);
  if (!record) {
    console.log(
      `[Cache] DOUSEITEM missing player=${client.character.name} data=${hex32(dwData)} ` +
      `target=${targetObjId} part=${part}`
    );
    return;
  }

  const itemPart = itemEquipPart(record.itemId);
  if (record.part !== null || itemPart !== undefined) {
    toggleEquipRecord(client, record, part, state, "DOUSEITEM");
    return;
  }

  const item = ITEM_PROPS.get(record.itemId);
  if (isBlinkWingItem(item)) {
    useBlinkWingItem(client, record, item, state);
    return;
  }

  const effects = itemRecoveryEffects(item);
  if (effects.length === 0) {
    sendText(client, "This item cannot be used yet.");
    console.log(
      `[Cache] DOUSEITEM unsupported player=${client.character.name} obj=${record.objId} ` +
      `item=${record.itemId} symbol=${item?.symbol ?? "?"}`
    );
    return;
  }

  const maxPoints = clientMaxVitalPoints(client);
  const pointUpdates = effects
    .map((effect) => applyRecoveryEffect(client, effect, maxPoints))
    .filter(Boolean);
  if (pointUpdates.length === 0) return;

  const { oldCount, newCount } = consumeUseItemRecord(client, record, state);
  persistClientVitalPoints(client);
  state.save();

  const useSfxObj = clampInt(item?.sfxObj3 ?? NULL_ID, 0, NULL_ID);
  const hasUseSfx = useSfxObj > 0 && useSfxObj !== NULL_ID;
  sendSnapshot(client, pointUpdates.length + 1 + (hasUseSfx ? 1 : 0), (writer) => {
    if (hasUseSfx) writeCreateSfxObjEntry(writer, client.playerId, useSfxObj, client.pos, false);
    for (const update of pointUpdates) {
      writeSetPointParamEntry(writer, client.playerId, update.dst, update.value);
    }
    writeUpdateItemCountEntry(writer, client.playerId, record.objId, newCount);
  });
  const recoveryLabels = new Map([[DST_HP, "HP"], [DST_MP, "MP"], [DST_FP, "FP"]]);
  const recoveryText = pointUpdates
    .map((update) => `${recoveryLabels.get(update.dst) ?? update.dst} ${update.value}`)
    .join(", ");
  sendText(client, `Used ${item?.symbol ?? record.itemId}: ${recoveryText}.`);

  console.log(
    `[Cache] DOUSEITEM player=${client.character.name} obj=${record.objId} item=${record.itemId} ` +
    `effects=${pointUpdates.map((update) => `${update.dst}:${update.value}`).join(",")} ` +
    `sfx=${hasUseSfx ? useSfxObj : "none"} count=${oldCount}->${newCount}`
  );
}

function isItemJobAllowed(character, item) {
  if (!item || item.job < 0 || item.jobToken === "=" || item.jobToken === "JOB_ALL") return true;
  if (item.job === JOB_VAGRANT) return true;
  return item.job === clampInt(character.job, 0, MAX_JOB - 1);
}

function equipRequirementError(client, record, part) {
  const item = ITEM_PROPS.get(record.itemId);
  if (!item && itemEquipPart(record.itemId) === undefined) return "That item cannot be equipped.";
  if (part === undefined || part === null || part < 0 || part >= MAX_HUMAN_PARTS) return "That item cannot be equipped.";
  if (!itemCanEquipPart(record.itemId, part)) return "That item cannot be equipped there.";
  if (isEquipmentTestBypassCharacter(client.character)) return "";
  if (item && item.requiredSex !== null && item.requiredSex !== client.character.sex) {
    return "Wrong sex for that equipment.";
  }
  const requiredLevel = clampInt(item?.itemLevel ?? 0, 0, MAX_GOLD);
  if (requiredLevel > clampInt(client.character.level, 1, maxLevelForCharacter(client.character))) {
    return `Need level ${requiredLevel} to equip that.`;
  }
  if (!isItemJobAllowed(client.character, item)) return "Wrong job for that equipment.";
  return "";
}

function toggleEquipRecord(client, record, requestedPart, state, source = "DOEQUIP") {
  if (!client.character || !client.itemRecords || !record) return false;

  const currentlyEquipped = record.part !== null;
  const part = currentlyEquipped ? record.part : preferredEquipPart(client, record.itemId, requestedPart);
  if (part === undefined || part === null || part < 0 || part >= MAX_HUMAN_PARTS) {
    sendText(client, "That item cannot be equipped.");
    return false;
  }

  const entries = [];
  if (currentlyEquipped) {
    const dstSlot = findFirstEmptyInventorySlot(client.itemRecords);
    if (dstSlot === null) {
      sendText(client, "Your inventory is full.");
      return false;
    }

    record.slot = dstSlot;
    record.part = null;
    entries.push({ record, equip: false, part });
  } else {
    const requirementError = equipRequirementError(client, record, part);
    if (requirementError) {
      sendText(client, requirementError);
      console.log(
        `[Cache] ${source}_BLOCKED player=${client.character.name} obj=${record.objId} ` +
        `item=${record.itemId} part=${part} reason=${requirementError}`
      );
      return false;
    }

    const oldRecord = client.itemRecords.find((item) => item.part === part);
    if (oldRecord && oldRecord !== record) {
      oldRecord.slot = record.slot;
      oldRecord.part = null;
      entries.push({ record: oldRecord, equip: false, part });
    }

    if (part === PARTS.BULLET && isArrowItem(record.itemId)) {
      record.count = Math.max(clampInt(record.count ?? 1, 1, stackMaxForItem(record.itemId)), stackMaxForItem(record.itemId));
    }
    record.slot = MAX_INVENTORY + part;
    record.part = part;
    entries.push({ record, equip: true, part });
  }

  saveItemRecords(client.character, client.itemRecords, state);
  sendDoEquipEntries(client, entries);
  sendDerivedCharacterStats(client);
  console.log(
    `[Cache] ${source} player=${client.character.name} obj=${record.objId} item=${record.itemId} ` +
    `part=${part} equip=${currentlyEquipped ? 0 : 1}`
  );
  return true;
}

function writeMoverSetDestObjEntry(writer, actorId, objid, range) {
  writer
    .u32(actorId)
    .u16(SNAPSHOTTYPE_MOVERSETDESTOBJ)
    .u32(objid)
    .f32(range);
}

function writeSetTargetEntry(writer, targetId) {
  writer
    .u32(NULL_ID)
    .u16(SNAPSHOTTYPE_SETTARGET)
    .u32(targetId || NULL_ID);
}

function sendMoverSetDestObj(client, actorId, objid, range) {
  sendSnapshot(client, 1, (writer) => {
    writeMoverSetDestObjEntry(writer, actorId, objid, range);
  });
}

function sendSetTarget(client, targetId) {
  if (!client?.playerId || client.socket.destroyed) return;
  client.setTargetId = targetId && targetId !== NULL_ID ? targetId : null;
  sendSnapshot(client, 1, (writer) => {
    writeSetTargetEntry(writer, targetId);
  });
}

function writeEquipInfo(writer, record) {
  writer
    .u32(record.itemId)
    .i32(0)
    .u8(record.flag ?? 0)
    .u8(0)
    .u8(0)
    .u8(0);
}

function writeDoEquipEntry(writer, actorId, entry) {
  writer
    .u32(actorId)
    .u16(SNAPSHOTTYPE_DOEQUIP)
    .u8(entry.record.objId)
    .u32(0)
    .u8(entry.equip ? 1 : 0);
  writeEquipInfo(writer, entry.record);
  writer.i32(entry.part);
}

function sendDoEquipEntries(client, entries) {
  if (!client.world || entries.length === 0) return;
  for (const online of client.world.clients) {
    sendSnapshot(online, entries.length, (writer) => {
      for (const entry of entries) {
        writeDoEquipEntry(writer, client.playerId, entry);
      }
    });
  }
}

function sendDerivedCharacterStats(client, { fillVitals = false } = {}) {
  if (!client.character || !client.playerId) return;
  const previousPoints = clientMaxVitalPoints(client, client.syncedBonuses);
  const previousVitals = client.vitalPoints ? { ...client.vitalPoints } : null;
  const bonus = totalCharacterBonuses(client);
  const points = clientMaxVitalPoints(client, bonus);
  if (fillVitals) {
    setClientVitalPointsToMax(client, bonus);
  } else {
    ensureClientVitalPoints(client, points);
    if (previousVitals && previousVitals.hp >= previousPoints.hp && points.hp > previousPoints.hp) {
      client.vitalPoints.hp = points.hp;
    }
    if (previousVitals && previousVitals.mp >= previousPoints.mp && points.mp > previousPoints.mp) {
      client.vitalPoints.mp = points.mp;
    }
    if (previousVitals && previousVitals.fp >= previousPoints.fp && points.fp > previousPoints.fp) {
      client.vitalPoints.fp = points.fp;
    }
  }

  const deltas = bonusDestParamDeltas(client.syncedBonuses, bonus);
  client.syncedBonuses = cloneCharacterBonuses(bonus);
  sendSnapshot(client, deltas.length + 4, (writer) => {
    for (const delta of deltas) {
      writeSetDestParamEntry(writer, client.playerId, delta.dst, delta.value);
    }
    writeSetStateEntry(writer, client.playerId, client.character, bonus);
    writeVitalPointEntries(writer, client.playerId, client.character, bonus, client.vitalPoints, points);
  });
}

function sendCreateInventoryItem(client, record, count = null) {
  const finalCount = clampInt(count ?? record.count ?? 1, 1, 32767);
  sendSnapshot(client, 1, (writer) => {
    writer
      .u32(client.playerId)
      .u16(SNAPSHOTTYPE_CREATEITEM)
      .u8(0);
    writeItemElem(writer, record.objId, record.itemId, finalCount, record);
    writer
      .u8(1)
      .u8(record.objId)
      .i16(finalCount);
  });
}

function expForNextLevel(level) {
  const value = EXP_CHARACTER[level + 1];
  return Number.isFinite(value) && value > 0 ? value : Number.POSITIVE_INFINITY;
}

function skillPointGainForLevel(level) {
  return Math.floor((level - 1) / 20) + 2;
}

function addCharacterExp(character, amount) {
  normalizeCharacterProgress(character);
  const levelCap = maxLevelForCharacter(character);
  const oldLevel = clampInt(character.level, 1, levelCap);
  let level = oldLevel;
  let exp = Math.max(0, finiteInt(character.exp, 0)) + Math.max(0, finiteInt(amount, 0));
  let skillPoint = Math.max(0, finiteInt(character.skillPoint, 0));
  let remainGP = Math.max(0, finiteInt(character.remainGP, 0));

  while (level < levelCap) {
    const required = expForNextLevel(level);
    if (!Number.isFinite(required) || exp < required) break;
    exp -= required;
    level += 1;
    skillPoint += skillPointGainForLevel(level);
    remainGP += statPointGainForLevel(level);
  }

  if (level >= levelCap) exp = 0;

  character.level = level;
  character.exp = exp;
  character.skillPoint = skillPoint;
  character.remainGP = remainGP;
  character.skillLevel = Math.max(0, finiteInt(character.skillLevel, 0));
  return { oldLevel, level, levelUps: level - oldLevel };
}

function monsterReward(target) {
  const reward = moverReward(target.index);
  return { ...reward, level: Math.max(1, finiteInt(target.level, reward.level)) };
}

function writeSetExperienceEntry(writer, objid, character) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SETEXPERIENCE)
    .i64(clampInt(character.exp, 0, Number.MAX_SAFE_INTEGER))
    .u16(clampInt(character.level, 1, 0xffff))
    .i32(clampInt(character.skillLevel, 0, MAX_GOLD))
    .i32(clampInt(character.skillPoint, 0, MAX_GOLD))
    .i64(-1)
    .u16(0xffff);
}

function writeSetLevelEntry(writer, objid, level) {
  writer.u32(objid).u16(SNAPSHOTTYPE_SETLEVEL).u16(clampInt(level, 1, 0xffff));
}

function writeSetGrowthLearningPointEntry(writer, objid, remainGP) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SET_GROWTH_LEARNING_POINT)
    .i32(clampInt(remainGP, 0, MAX_GOLD))
    .i32(0);
}

function writeSetJobSkillEntry(writer, objid, character) {
  const slots = characterSkillSlots(character);
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SET_JOB_SKILL)
    .i32(clampInt(character.job, 0, MAX_JOB - 1));
  for (let i = 0; i < MAX_SKILL_JOB; i += 1) {
    const slot = slots[i] ?? { skill: NULL_ID, level: 0 };
    writer.u32(clampInt(slot.skill, 0, NULL_ID)).u32(clampInt(slot.level, 0, MAX_SKILL_LEVEL));
  }
  for (let i = 0; i < MAX_JOB; i += 1) writer.u32(0);
}

function writeSetStateEntry(writer, objid, character, bonus = null) {
  const points = characterMaxPoints(character);
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SETSTATE)
    .i32(points.str)
    .i32(points.sta)
    .i32(points.dex)
    .i32(points.int)
    .i32(0)
    .i32(clampInt(character.remainGP, 0, MAX_GOLD));
}

function writeSetStatLevelEntry(writer, objid, chId, value, remainGP) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SET_STAT_LEVEL)
    .u8(chId)
    .i32(value)
    .i32(clampInt(remainGP, 0, MAX_GOLD));
}

function writeSetPointParamEntry(writer, objid, dst, value) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SETPOINTPARAM)
    .i32(dst)
    .i32(clampInt(value, 0, MAX_GOLD));
}

function writeSetDestParamEntry(writer, objid, dst, value, changeValue = NULL_CHGPARAM) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SETDESTPARAM)
    .i32(dst)
    .i32(clampInt(value, -MAX_GOLD, MAX_GOLD))
    .i32(changeValue);
}

function writeSetPosEntry(writer, objid, pos) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SETPOS)
    .vector3(pos);
}

function writeCreateSfxObjEntry(writer, objid, sfxObj, pos = null, follow = false) {
  const effectPos = pos ?? { x: 0, y: 0, z: 0 };
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_CREATESFXOBJ)
    .u32(clampInt(sfxObj, 0, NULL_ID))
    .f32(finiteNumber(effectPos.x, 0))
    .f32(finiteNumber(effectPos.y, 0))
    .f32(finiteNumber(effectPos.z, 0))
    .i32(follow ? 1 : 0);
}

function writeVitalPointEntries(writer, objid, character, bonus = null, currentPoints = null, maxPoints = null) {
  const points = maxPoints ?? characterMaxPoints(character, bonus);
  const current = currentPoints
    ? {
        hp: clampInt(currentPoints.hp ?? points.hp, 0, points.hp),
        mp: clampInt(currentPoints.mp ?? points.mp, 0, points.mp),
        fp: clampInt(currentPoints.fp ?? points.fp, 0, points.fp)
      }
    : points;
  writeSetPointParamEntry(writer, objid, DST_HP, current.hp);
  writeSetPointParamEntry(writer, objid, DST_MP, current.mp);
  writeSetPointParamEntry(writer, objid, DST_FP, current.fp);
}

function writeMaxVitalPointEntries(writer, objid, character, bonus = null) {
  const points = characterMaxPoints(character, bonus);
  writeSetPointParamEntry(writer, objid, DST_HP_MAX, points.hp);
  writeSetPointParamEntry(writer, objid, DST_MP_MAX, points.mp);
  writeSetPointParamEntry(writer, objid, DST_FP_MAX, points.fp);
}

function writeSetGoldEntry(writer, objid, gold) {
  writeSetPointParamEntry(writer, objid, DST_GOLD, gold);
}

function writeSetActionPointEntry(writer, objid, actionPoint) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SETACTIONPOINT)
    .i32(clampInt(actionPoint, 0, ACTION_POINT_MAX));
}

function writeUseSkillEntry(writer, objid, skillId, level, targetId, useType, castingTime = 0) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_USESKILL)
    .u32(skillId)
    .u32(clampInt(level, 1, MAX_SKILL_LEVEL))
    .u32(targetId)
    .i32(finiteInt(useType, 0))
    .i32(clampInt(castingTime, 0, MAX_GOLD));
}

function writeClearUseSkillEntry(writer, objid) {
  writer.u32(objid).u16(SNAPSHOTTYPE_CLEAR_USESKILL);
}

function writeDoApplyUseSkillEntry(writer, objid, targetId, skillId, level) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_DOAPPLYUSESKILL)
    .u32(targetId)
    .u32(skillId)
    .u32(clampInt(level, 1, MAX_SKILL_LEVEL));
}

function writeSetSkillStateEntry(writer, objid, targetId, buffType, skillId, level, timeMs) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_SETSKILLSTATE)
    .u32(targetId)
    .u16(buffType)
    .u16(skillId)
    .u32(clampInt(level, 1, MAX_SKILL_LEVEL))
    .u32(clampInt(timeMs, 0, MAX_GOLD));
}

function writeEndSkillQueueEntry(writer, objid) {
  writer.u32(objid).u16(SNAPSHOTTYPE_ENDSKILLQUEUE);
}

function writeUpdateItemCountEntry(writer, objid, itemObjId, count) {
  writer
    .u32(objid)
    .u16(SNAPSHOTTYPE_UPDATE_ITEM)
    .u8(0)
    .u8(itemObjId)
    .u8(UI_NUM)
    .u32(clampInt(count, 0, 0xffffffff))
    .u32(0);
}

function awardMonsterKill(client, target, state) {
  if (!client.character || !client.playerId) return;
  const reward = monsterReward(target);
  const oldGold = clampInt(client.character.gold, 0, MAX_GOLD);
  const newGold = clampInt(oldGold + reward.gold, 0, MAX_GOLD);
  client.character.gold = newGold;
  const progress = addCharacterExp(client.character, reward.exp);
  state.save();

  sendSnapshot(client, 2, (writer) => {
    writeSetExperienceEntry(writer, client.playerId, client.character);
    writeSetGoldEntry(writer, client.playerId, client.character.gold);
  });

  if (progress.levelUps > 0) sendLevelUpState(client);

  sendText(client, `EXP +${reward.exp}  Penya +${reward.gold}`);
  console.log(
    `[Cache] REWARD player=${client.character.name} monster=${target.id} ` +
    `exp=${reward.exp} gold=${reward.gold} level=${progress.oldLevel}->${progress.level}`
  );
}

function grantBabarioQuestReward(client, state) {
  if (!client.character || !client.playerId) return;

  client.character.gold = clampInt(
    clampInt(client.character.gold, 0, MAX_GOLD) + BABARIO_QUEST_REWARD.gold,
    0,
    MAX_GOLD
  );
  const progress = addCharacterExp(client.character, BABARIO_QUEST_REWARD.exp);

  const rewardResult = addInventoryItem(
    client,
    BABARIO_QUEST_REWARD.itemId,
    BABARIO_QUEST_REWARD.itemCount
  );

  if (rewardResult) {
    saveItemRecords(client.character, client.itemRecords, state);
  } else {
    state.save();
    sendText(client, "Quest reward item skipped because your inventory is full.");
  }

  sendSnapshot(client, 2, (writer) => {
    writeSetExperienceEntry(writer, client.playerId, client.character);
    writeSetGoldEntry(writer, client.playerId, client.character.gold);
  });

  for (const record of rewardResult?.records ?? []) {
    sendCreateInventoryItem(client, record);
  }

  if (progress.levelUps > 0) sendLevelUpState(client);

  sendText(
    client,
    `Quest complete: EXP +${BABARIO_QUEST_REWARD.exp}  Penya +${BABARIO_QUEST_REWARD.gold}`
  );
}

function updateBabarioQuestKill(client, target, state) {
  if (!client.character || !isAibatt(target)) return;
  const quests = ensureCharacterQuests(client.character);
  const quest = quests[BABARIO_QUEST_ID];
  if (!quest || quest.status !== "active") return;

  const oldKills = clampInt(quest.kills, 0, BABARIO_QUEST_TARGET);
  if (oldKills >= BABARIO_QUEST_TARGET) return;

  quest.kills = Math.min(BABARIO_QUEST_TARGET, oldKills + 1);
  quest.updatedAt = Date.now();
  state.save();

  if (quest.kills >= BABARIO_QUEST_TARGET) {
    sendText(client, "Aibatt Cleanup complete. Return to Boboku.");
  } else {
    sendText(client, `Aibatt Cleanup: ${quest.kills}/${BABARIO_QUEST_TARGET}`);
  }
}

function broadcastRemoveWorldObject(world, objid) {
  for (const online of world.clients) {
    ensureVisibilitySets(online);
    const knownObject = online.visibleObjectIds.delete(objid);
    const knownDrop = online.visibleDropIds.delete(objid);
    if (!knownObject && !knownDrop) continue;
    sendRemoveObject(online, objid);
  }
}

function removeDrop(world, dropId) {
  world.drops.delete(dropId);
  const timer = world.dropTimers.get(dropId);
  if (timer) clearTimeout(timer);
  world.dropTimers.delete(dropId);
}

function nearestPickupDrop(client, range = DROP_PICKUP_FALLBACK_RANGE) {
  if (!client?.world || !client.pos) return null;
  const limitSq = range * range;
  let best = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const drop of client.world.drops.values()) {
    const dist = distanceSq(client.pos, drop.pos);
    if (dist > limitSq || dist >= bestDist) continue;
    best = drop;
    bestDist = dist;
  }
  return best;
}

function clearPendingPickup(client) {
  if (!client) return;
  if (client.pendingPickupTimer) clearTimeout(client.pendingPickupTimer);
  client.pendingPickupTimer = null;
  client.pendingPickupId = null;
  client.pendingPickupAttempts = 0;
}

function pickupTrustAllowed(client, drop) {
  if (!client?.pos || !drop) return false;
  const range = Math.max(DROP_PICKUP_TRUST_RANGE, DROP_PICKUP_RANGE);
  return horizontalDistanceSq(client.pos, drop.pos) <= range * range;
}

function attemptPickupDrop(client, dropId, state, force = false) {
  if (!client.world || !client.character || !client.itemRecords) return false;

  const drop = client.world.drops.get(dropId);
  if (!drop) {
    if (client.pendingPickupId === dropId) clearPendingPickup(client);
    return false;
  }
  if (!force && horizontalDistanceSq(client.pos, drop.pos) > DROP_PICKUP_RANGE * DROP_PICKUP_RANGE) {
    client.pendingPickupId = dropId;
    return false;
  }

  const dropCount = clampInt(drop.count ?? 1, 1, 32767);
  const result = addInventoryItem(client, drop.itemId, dropCount);
  if (!result) {
    sendText(client, "Your inventory is full.");
    return false;
  }
  saveItemRecords(client.character, client.itemRecords, state);
  removeDrop(client.world, dropId);
  clearPendingPickup(client);

  for (const record of result.records) {
    sendCreateInventoryItem(client, record);
  }
  broadcastRemoveWorldObject(client.world, dropId);
  console.log(
    `[Cache] PICKUP player=${client.character.name} drop=${dropId} item=${drop.itemId} ` +
    `count=${result.added}`
  );
  return true;
}

function schedulePendingPickup(client, dropId, state) {
  if (!client?.world || !dropId) return false;
  const drop = client.world.drops.get(dropId);
  if (!drop) {
    clearPendingPickup(client);
    return false;
  }

  if (attemptPickupDrop(client, dropId, state)) return true;

  if (client.pendingPickupTimer) clearTimeout(client.pendingPickupTimer);
  client.pendingPickupId = dropId;
  client.pendingPickupAttempts = 0;
  const tick = () => {
    client.pendingPickupTimer = null;
    const currentDrop = client.world?.drops?.get(dropId);
    if (!currentDrop) {
      clearPendingPickup(client);
      return;
    }
    if (attemptPickupDrop(client, dropId, state)) return;

    client.pendingPickupAttempts = (client.pendingPickupAttempts ?? 0) + 1;
    if (client.pendingPickupAttempts >= DROP_PICKUP_MAX_RETRIES) {
      if (pickupTrustAllowed(client, currentDrop)) {
        attemptPickupDrop(client, dropId, state, true);
      } else {
        clearPendingPickup(client);
      }
      return;
    }
    client.pendingPickupTimer = setTimeout(tick, DROP_PICKUP_RETRY_MS);
    client.pendingPickupTimer.unref?.();
  };
  client.pendingPickupTimer = setTimeout(tick, DROP_PICKUP_RETRY_MS);
  client.pendingPickupTimer.unref?.();
  return false;
}

function attemptPendingPickup(client, state) {
  if (!client.pendingPickupId) return;
  const drop = client.world?.drops?.get(client.pendingPickupId);
  if (!drop) {
    clearPendingPickup(client);
    return;
  }
  if (attemptPickupDrop(client, client.pendingPickupId, state)) return;
  if (
    (client.pendingPickupAttempts ?? 0) >= Math.ceil(DROP_PICKUP_MAX_RETRIES / 2)
    && pickupTrustAllowed(client, drop)
  ) {
    attemptPickupDrop(client, client.pendingPickupId, state, true);
  }
}

function handleMoveItem(client, reader, state) {
  if (!client.character || !client.itemRecords) return;

  const itemType = reader.u8();
  const src = reader.u8();
  const dst = reader.u8();
  if (itemType !== 0 || src === dst || src >= MAX_INVENTORY || dst >= MAX_INVENTORY) return;

  const srcRecord = client.itemRecords.find((record) => record.slot === src);
  if (!srcRecord) return;

  const dstRecord = client.itemRecords.find((record) => record.slot === dst);
  srcRecord.slot = dst;
  if (dstRecord) dstRecord.slot = src;

  saveItemRecords(client.character, client.itemRecords, state);
  sendSnapshot(client, 1, (writer) => {
    writer
      .u32(client.playerId)
      .u16(SNAPSHOTTYPE_MOVEITEM)
      .u8(itemType)
      .u8(src)
      .u8(dst);
  });
  console.log(`[Cache] MOVEITEM player=${client.character.name} src=${src} dst=${dst}`);
}

function handleDoEquip(client, reader, state) {
  if (!client.character || !client.itemRecords) return;

  const objId = reader.u32();
  const requestedPart = reader.i32();
  const record = findItemRecord(client, objId);
  if (!record) {
    sendText(client, "That item is not in your inventory.");
    return;
  }

  toggleEquipRecord(client, record, requestedPart, state, "DOEQUIP");
}

function applyStatIncrease(client, counts, state, chId = 0) {
  if (!client.character || !client.playerId) return false;
  normalizeCharacterProgress(client.character);

  const inc = {
    str: clampInt(counts.str ?? 0, 0, 32767),
    sta: clampInt(counts.sta ?? 0, 0, 32767),
    dex: clampInt(counts.dex ?? 0, 0, 32767),
    int: clampInt(counts.int ?? 0, 0, 32767)
  };
  const total = inc.str + inc.sta + inc.dex + inc.int;
  if (total <= 0) return false;

  const remain = clampInt(client.character.remainGP, 0, 32767);
  if (remain < total) {
    sendText(client, "Not enough stat points.");
    return false;
  }

  client.character.str = clampInt(client.character.str + inc.str, 1, 32767);
  client.character.sta = clampInt(client.character.sta + inc.sta, 1, 32767);
  client.character.dex = clampInt(client.character.dex + inc.dex, 1, 32767);
  client.character.int = clampInt(client.character.int + inc.int, 1, 32767);
  client.character.remainGP = remain - total;
  state.save();
  const bonus = totalCharacterBonuses(client);
  const points = setClientVitalPointsToMax(client, bonus);

  if (chId) {
    const valueById = new Map([
      [100, client.character.str],
      [101, client.character.sta],
      [102, client.character.dex],
      [103, client.character.int]
    ]);
    sendSnapshot(client, 5, (writer) => {
      writeSetStatLevelEntry(writer, client.playerId, chId, valueById.get(chId), client.character.remainGP);
      writeSetStateEntry(writer, client.playerId, client.character, bonus);
      writeVitalPointEntries(writer, client.playerId, client.character, bonus, client.vitalPoints, points);
    });
  } else {
    sendSnapshot(client, 4, (writer) => {
      writeSetStateEntry(writer, client.playerId, client.character, bonus);
      writeVitalPointEntries(writer, client.playerId, client.character, bonus, client.vitalPoints, points);
    });
  }

  console.log(
    `[Cache] STAT_UP player=${client.character.name} str=${client.character.str} sta=${client.character.sta} ` +
    `dex=${client.character.dex} int=${client.character.int} remainGP=${client.character.remainGP}`
  );
  return true;
}

function handleIncStatLevel(client, reader, state) {
  if (reader.remaining < 1) return;
  const chId = reader.u8();
  const counts = {
    str: chId === 100 ? 1 : 0,
    sta: chId === 101 ? 1 : 0,
    dex: chId === 102 ? 1 : 0,
    int: chId === 103 ? 1 : 0
  };
  applyStatIncrease(client, counts, state, chId);
}

function handleModifyStatus(client, reader, state) {
  if (reader.remaining < 16) return;
  applyStatIncrease(client, {
    str: reader.i32(),
    sta: reader.i32(),
    dex: reader.i32(),
    int: reader.i32()
  }, state);
}

function writeDoUseSkillPointEntry(writer, objid, character) {
  writer.u32(objid).u16(SNAPSHOTTYPE_DOUSESKILLPOINT);
  for (const slot of characterSkillSlots(character)) {
    writer.u32(slot.skill).u32(slot.level);
  }
  writer.i32(clampInt(character.skillPoint, 0, MAX_GOLD));
}

function sendSkillPointState(client) {
  sendSnapshot(client, 1, (writer) => {
    writeDoUseSkillPointEntry(writer, client.playerId, client.character);
  });
}

function skillPointCostForLevelChange(oldLevel, newLevel) {
  return Math.max(0, clampInt(newLevel, 0, MAX_SKILL_LEVEL) - clampInt(oldLevel, 0, MAX_SKILL_LEVEL));
}

function handleDoUseSkillPoint(client, reader, state) {
  if (!client.character || !client.playerId || reader.remaining < MAX_SKILL_JOB * 8) return;

  const currentSlots = characterSkillSlots(client.character);
  const incomingSlots = [];
  for (let i = 0; i < MAX_SKILL_JOB; i += 1) {
    incomingSlots.push(normalizeSkillSlot({
      skill: reader.u32(),
      level: reader.u32()
    }));
  }

  let pointCost = 0;
  for (let i = 0; i < MAX_SKILL_JOB; i += 1) {
    const slot = incomingSlots[i];
    if (!isValidSkillId(slot.skill)) continue;

    const currentAtIndex = currentSlots[i];
    const currentBySkill = currentAtIndex.skill === slot.skill
      ? currentAtIndex
      : currentSlots.find((current) => current.skill === slot.skill);
    const oldLevel = currentBySkill?.level ?? 0;
    if (slot.level < oldLevel || slot.level > MAX_SKILL_LEVEL) {
      sendText(client, "Invalid skill level.");
      sendSkillPointState(client);
      return;
    }
    pointCost += skillPointCostForLevelChange(oldLevel, slot.level);
  }

  if (pointCost <= 0) {
    sendSkillPointState(client);
    return;
  }

  const available = clampInt(client.character.skillPoint, 0, MAX_GOLD);
  if (available < pointCost) {
    sendText(client, "Not enough skill points.");
    sendSkillPointState(client);
    return;
  }

  const nextSlots = currentSlots.map((slot) => ({ ...slot }));
  for (let i = 0; i < MAX_SKILL_JOB; i += 1) {
    if (isValidSkillId(incomingSlots[i].skill)) nextSlots[i] = incomingSlots[i];
  }

  client.character.skills = nextSlots;
  client.character.skillPoint = available - pointCost;
  state.save();
  sendSkillPointState(client);
  sendText(client, `Skill points: ${client.character.skillPoint}`);
  console.log(
    `[Cache] SKILL_UP player=${client.character.name} cost=${pointCost} ` +
    `remainSP=${client.character.skillPoint}`
  );
}

function useSkillSlotForRequest(character, skillIndexOrId) {
  return useSkillSlotForRequestDetails(character, skillIndexOrId)?.slot ?? null;
}

function useSkillSlotForRequestDetails(character, skillIndexOrId) {
  const slots = characterSkillSlots(character);
  const index = clampInt(skillIndexOrId, -1, MAX_SKILL_JOB);
  if (index >= 0 && index < MAX_SKILL_JOB && isValidSkillId(slots[index].skill)) {
    return { slot: slots[index], index };
  }
  const foundIndex = slots.findIndex((slot) => slot.skill === skillIndexOrId && isValidSkillId(slot.skill));
  if (foundIndex >= 0) return { slot: slots[foundIndex], index: foundIndex };
  return null;
}

function sendClearUseSkill(client) {
  if (!client.playerId) return;
  sendSnapshot(client, 1, (writer) => {
    writeClearUseSkillEntry(writer, client.playerId);
  });
}

function skillTargetClient(client, targetId) {
  if (!client?.world || !client.playerId) return null;
  if (targetId === client.playerId || targetId === 0 || targetId === NULL_ID) return client;
  return client.world.players.get(targetId) ?? null;
}

function applyRuntimeSkillBuff(targetClient, prop) {
  if (!targetClient.runtimeBuffs) targetClient.runtimeBuffs = new Map();
  const durationMs = clampInt(prop.durationMs, 0, MAX_GOLD);
  targetClient.runtimeBuffs.set(prop.skillId, {
    skillId: prop.skillId,
    level: prop.level,
    durationMs,
    expireAt: Date.now() + durationMs,
    effects: prop.effects ?? []
  });
}

function applyInstantSkillEffects(targetClient, prop) {
  const effects = (prop?.effects ?? []).filter((effect) => isVitalRecoveryDst(effect.dst));
  if (!targetClient?.character || !targetClient.playerId || effects.length === 0) return false;

  const maxPoints = clientMaxVitalPoints(targetClient);
  const updates = effects
    .map((effect) => applyRecoveryEffect(targetClient, effect, maxPoints))
    .filter(Boolean);
  if (updates.length === 0) return false;

  sendSnapshot(targetClient, updates.length, (writer) => {
    for (const update of updates) writeSetPointParamEntry(writer, targetClient.playerId, update.dst, update.value);
  });
  return true;
}

function handleSkillTaskBar(client, reader, state) {
  if (!client.character || reader.remaining < 4) return;

  const count = reader.i32();
  if (count < 0 || count > MAX_SLOT_QUEUE) return;
  const queue = Array.from({ length: MAX_SLOT_QUEUE }, () => null);

  for (let i = 0; i < count; i += 1) {
    if (reader.remaining < 25) break;
    const index = reader.u8();
    const shortcut = reader.u32();
    const id = reader.u32();
    const type = reader.u32();
    const shortcutIndex = reader.u32();
    const userId = reader.u32();
    const data = reader.u32();

    if (index >= MAX_SLOT_QUEUE) return;

    if (shortcut === SHORTCUT_NONE) {
      queue[index] = null;
      continue;
    }
    if (id >= MAX_SKILL_JOB) {
      queue[index] = null;
      continue;
    }

    queue[index] = {
      shortcut,
      id,
      type: clampInt(type, 0, MAX_GOLD),
      shortcutIndex: clampInt(shortcutIndex, 0, MAX_GOLD),
      userId: clampInt(userId, 0, MAX_GOLD),
      data: clampInt(data, 0, MAX_GOLD)
    };
  }

  client.character.skillQueue = queue;
  state.save();
  console.log(
    `[Cache] SKILLTASKBAR player=${client.character.name} ` +
    `queue=${queue.map((entry, index) => {
      if (!entry) return "-";
      return `${index}:${entry.id}/s${entry.shortcut}/t${entry.type}`;
    }).join(",")}`
  );
}

function readTaskbarShortcut(reader) {
  if (reader.remaining < 24) return null;
  const shortcut = reader.u32();
  const entry = {
    shortcut,
    id: reader.u32(),
    type: reader.u32(),
    shortcutIndex: reader.u32(),
    userId: reader.u32(),
    data: reader.u32()
  };
  if (shortcut === SHORTCUT_CHAT && reader.remaining >= 4) {
    entry.text = sanitizeShortcutString(reader.string(MAX_SHORTCUT_STRING));
  }
  return normalizeTaskbarShortcutEntry(entry);
}

function handleAddAppletTaskBar(client, reader, state) {
  if (!client.character || reader.remaining < 25) return;
  const index = reader.u8();
  if (index >= MAX_SLOT_APPLET) return;

  const entry = readTaskbarShortcut(reader);
  const slots = characterTaskbarAppletSlots(client.character);
  slots[index] = entry;
  client.character.taskbarApplets = slots;
  state.save();
  console.log(
    `[Cache] ADD_APPLET_TASKBAR player=${client.character.name} index=${index} ` +
    `shortcut=${entry?.shortcut ?? SHORTCUT_NONE} id=${entry?.id ?? 0}`
  );
}

function handleRemoveAppletTaskBar(client, reader, state) {
  if (!client.character || reader.remaining < 1) return;
  const index = reader.u8();
  if (index >= MAX_SLOT_APPLET) return;

  const slots = characterTaskbarAppletSlots(client.character);
  slots[index] = null;
  client.character.taskbarApplets = slots;
  state.save();
  console.log(`[Cache] REMOVE_APPLET_TASKBAR player=${client.character.name} index=${index}`);
}

function handleAddItemTaskBar(client, reader, state) {
  if (!client.character || reader.remaining < 26) return;
  const slotIndex = reader.u8();
  const index = reader.u8();
  if (slotIndex >= MAX_SLOT_ITEM_COUNT || index >= MAX_SLOT_ITEM) return;

  const entry = readTaskbarShortcut(reader);
  const slots = characterTaskbarItemSlots(client.character);
  if (entry?.shortcut === SHORTCUT_CHAT) {
    const chatCount = slots
      .flat()
      .filter((slot) => slot?.shortcut === SHORTCUT_CHAT)
      .length;
    if (chatCount > 9) {
      sendText(client, "You cannot add more chat shortcuts.");
      return;
    }
  }

  slots[slotIndex][index] = entry;
  client.character.taskbarItems = slots;
  state.save();
  console.log(
    `[Cache] ADD_ITEM_TASKBAR player=${client.character.name} slot=${slotIndex} index=${index} ` +
    `shortcut=${entry?.shortcut ?? SHORTCUT_NONE} id=${entry?.id ?? 0}`
  );
}

function handleRemoveItemTaskBar(client, reader, state) {
  if (!client.character || reader.remaining < 2) return;
  const slotIndex = reader.u8();
  const index = reader.u8();
  if (slotIndex >= MAX_SLOT_ITEM_COUNT || index >= MAX_SLOT_ITEM) return;

  const slots = characterTaskbarItemSlots(client.character);
  slots[slotIndex][index] = null;
  client.character.taskbarItems = slots;
  state.save();
  console.log(`[Cache] REMOVE_ITEM_TASKBAR player=${client.character.name} slot=${slotIndex} index=${index}`);
}

function handleActionPoint(client, reader, state) {
  if (!client.character || reader.remaining < 4) return;
  client.character.actionPoint = clampInt(reader.i32(), 0, ACTION_POINT_MAX);
  client.actionPointUpdatedAt = Date.now();
  state.save();
}

function normalizeCharacterActionPoint(character) {
  if (!character) return 0;
  const value = clampInt(character.actionPoint ?? ACTION_POINT_MAX, 0, ACTION_POINT_MAX);
  character.actionPoint = value;
  return value;
}

function initializeClientActionPoint(client, state) {
  if (!client.character) return;
  const before = client.character.actionPoint;
  normalizeCharacterActionPoint(client.character);
  client.actionPointUpdatedAt = Date.now();
  if (before !== client.character.actionPoint) state.save();
}

function refreshClientActionPoint(client, state) {
  if (!client.character) return 0;
  let value = normalizeCharacterActionPoint(client.character);
  const now = Date.now();
  const last = client.actionPointUpdatedAt ?? now;
  if (value < ACTION_POINT_MAX && now - last >= ACTION_POINT_REGEN_INTERVAL_MS) {
    const ticks = Math.floor((now - last) / ACTION_POINT_REGEN_INTERVAL_MS);
    value = clampInt(value + (ticks * ACTION_POINT_REGEN_AMOUNT), 0, ACTION_POINT_MAX);
    client.character.actionPoint = value;
    client.actionPointUpdatedAt = last + (ticks * ACTION_POINT_REGEN_INTERVAL_MS);
    state.save();
  } else {
    client.actionPointUpdatedAt = last;
  }
  return value;
}

function sendActionPoint(client) {
  if (!client.character || !client.playerId || client.socket.destroyed) return;
  sendSnapshot(client, 1, (writer) => {
    writeSetActionPointEntry(writer, client.playerId, client.character.actionPoint ?? ACTION_POINT_MAX);
  });
}

function addActionPoint(client, amount, state) {
  if (!client?.character || amount <= 0) return false;
  const current = refreshClientActionPoint(client, state);
  const next = clampInt(current + amount, 0, ACTION_POINT_MAX);
  if (next === current) return false;
  client.character.actionPoint = next;
  client.actionPointUpdatedAt = Date.now();
  state.save();
  sendActionPoint(client);
  return true;
}

function consumeActionPointForQueueIndex(client, queueIndex, state) {
  const cost = ACTION_SLOT_COSTS[queueIndex] ?? 0;
  if (cost <= 0) return true;
  const current = refreshClientActionPoint(client, state);
  if (current < cost) return false;
  client.character.actionPoint = clampInt(current - cost, 0, ACTION_POINT_MAX);
  client.actionPointUpdatedAt = Date.now();
  state.save();
  sendActionPoint(client);
  return true;
}

function sendEndSkillQueue(client) {
  if (!client.character || !client.playerId || client.socket.destroyed) return;
  client.skillQueueRunId = (client.skillQueueRunId ?? 0) + 1;
  sendSnapshot(client, 1, (writer) => {
    writeEndSkillQueueEntry(writer, client.playerId);
  });
}

function skillPropFor(skillId) {
  return SKILL_PROPS.get(skillId) ?? null;
}

function isBlinkpoolSkillProp(prop) {
  return prop?.id === SKILL_BLINKPOOL;
}

function isOffensiveSkillProp(prop) {
  if (isBlinkpoolSkillProp(prop)) return false;
  return [
    "EXT_MELEEATK",
    "EXT_MELEEATKSHOT",
    "EXT_MAGICATK",
    "EXT_MAGICATKSHOT",
    "EXT_MAGICSHOT",
    "EXT_MAGIC"
  ].includes(prop?.exeTargetToken);
}

function isSkillProjectileProp(prop) {
  // Source CCtrl::ShootSkill only treats these two as SFX projectiles.
  return [
    "EXT_MAGICATKSHOT",
    "EXT_MAGICSHOT"
  ].includes(prop?.exeTargetToken);
}

function skillDamagePacketType(prop) {
  return prop?.kindToken === "KT_MAGIC" ? PACKET.MAGIC_ATTACK : PACKET.MELEE_ATTACK;
}

function skillDamageFlags(prop) {
  return prop?.kindToken === "KT_MAGIC" ? AF_MAGICSKILL : AF_MELEESKILL;
}

function isSfxDamageFlags(flags) {
  return (flags & (AF_RANGE | AF_MAGIC | AF_MELEESKILL | AF_MAGICSKILL)) !== 0;
}

function skillImpactDelayMs(skillId, level, prop = skillPropFor(skillId)) {
  const addProp = skillAddPropFor(skillId, level);
  const casting = clampInt(addProp?.castingTimeMs ?? 0, 0, MAX_GOLD);
  const actionFrame = prop?.kindToken === "KT_MAGIC" ? 650 : 520;
  return clampInt(casting + actionFrame, 250, SFX_DAMAGE_EXPIRE_MS);
}

function isDualWeaponEquipped(client) {
  const right = equippedItemPropByPart(client, PARTS.RWEAPON);
  const left = equippedItemPropByPart(client, PARTS.LWEAPON);
  return !!right && !!left;
}

function skillRequirementItemProp(client, prop) {
  return prop?.requiredKind3 === IK3_SHIELD
    ? equippedItemPropByPart(client, PARTS.SHIELD)
    : equippedWeaponProp(client);
}

function skillRequirementError(client, prop) {
  if (!prop) return "Skill data is missing.";

  const requiredKind3 = clampInt(prop.requiredKind3 ?? -1, -1, MAX_GOLD);
  const itemProp = skillRequirementItemProp(client, prop);
  const itemKind3 = itemProp?.kind3 ?? -1;

  if (requiredKind3 === IK3_MAGICBOTH) {
    if (itemKind3 !== IK3_WAND && itemKind3 !== IK3_STAFF) return "Wrong weapon for that skill.";
  } else if (requiredKind3 === IK3_YOBO) {
    if (itemKind3 !== IK3_YOYO && itemKind3 !== IK3_BOW) return "Wrong weapon for that skill.";
  } else if (requiredKind3 >= 0 && requiredKind3 !== itemKind3) {
    return "Wrong weapon for that skill.";
  }

  const requiredHanded = clampInt(prop.requiredHanded ?? -1, -1, MAX_GOLD);
  if (requiredHanded >= 0) {
    if (!itemProp) return "Wrong weapon for that skill.";
    if (requiredHanded === HD_DUAL) {
      if (!isDualWeaponEquipped(client)) return "Wrong weapon for that skill.";
    } else if (itemProp.handed !== requiredHanded) {
      return "Wrong weapon for that skill.";
    }
  }

  const bulletError = bulletRequirementError(client, prop, "that skill");
  if (bulletError) return bulletError;

  return "";
}

function reducedSkillCost(value, reductionRate) {
  const cost = normalizeSkillCost(value);
  if (cost === SKILL_FULL_RESOURCE_REQUIREMENT) return cost;
  const rate = clampInt(reductionRate ?? 0, 0, 100);
  return clampInt(cost - Math.floor((cost * rate) / 100), 0, MAX_GOLD);
}

function skillResourcePlan(client, prop, addProp) {
  if (!prop || !addProp) {
    return {
      checkMp: 0,
      checkFp: 0,
      consumeMp: 0,
      consumeFp: 0,
      requireFullMpFp: false,
      consumeAllMpFp: false
    };
  }

  const bonus = totalCharacterBonuses(client);
  const reqMp = reducedSkillCost(addProp.reqMp ?? 0, bonus.mpDecRate);
  const reqFp = reducedSkillCost(addProp.reqFp ?? 0, bonus.fpDecRate);
  const plan = {
    checkMp: 0,
    checkFp: 0,
    consumeMp: 0,
    consumeFp: 0,
    requireFullMpFp: false,
    consumeAllMpFp: false
  };

  if (prop.kindToken === "KT_SKILL") {
    if (reqFp === SKILL_FULL_RESOURCE_REQUIREMENT) {
      plan.requireFullMpFp = true;
      plan.consumeAllMpFp = true;
    } else {
      plan.checkFp = reqFp;
      plan.consumeFp = reqFp;
      if (reqMp > 0) {
        plan.checkMp = reqMp;
        plan.consumeMp = reqMp;
      }
    }
    return plan;
  }

  if (prop.kindToken === "KT_MAGIC") {
    if (reqMp === SKILL_FULL_RESOURCE_REQUIREMENT) {
      plan.requireFullMpFp = true;
      plan.consumeAllMpFp = true;
    } else {
      plan.checkMp = reqMp;
      plan.consumeMp = reqMp;
      if (addProp.skillCount > 1 && plan.consumeMp > 0) {
        plan.consumeMp = Math.floor(plan.consumeMp / addProp.skillCount);
      }
      if (reqFp > 0) {
        plan.checkFp = reqFp;
        plan.consumeFp = reqFp;
      }
    }
  }

  return plan;
}

function skillResourceError(client, prop, addProp) {
  if (!client?.character || !prop || !addProp) return "";
  const points = clientMaxVitalPoints(client);
  const vitals = ensureClientVitalPoints(client, points);
  const plan = skillResourcePlan(client, prop, addProp);

  if (plan.requireFullMpFp) {
    if (vitals.mp !== points.mp) return "Not enough MP.";
    if (vitals.fp !== points.fp) return "Not enough FP.";
    return "";
  }

  if (plan.checkMp > 0 && vitals.mp < plan.checkMp) return "Not enough MP.";
  if (plan.checkFp > 0 && vitals.fp < plan.checkFp) return "Not enough FP.";
  return "";
}

function skillCooldownKey(skillIndex, prop = null) {
  return skillIndex >= 0 ? `idx:${skillIndex}` : `skill:${prop?.id ?? 0}`;
}

function skillCooldownRemainingMs(client, skillIndex, prop = null) {
  const cooldowns = client?.skillCooldowns;
  if (!cooldowns) return 0;
  const expiresAt = cooldowns.get(skillCooldownKey(skillIndex, prop)) ?? 0;
  if (!expiresAt) return 0;
  const remain = expiresAt - Date.now();
  if (remain <= 0) {
    cooldowns.delete(skillCooldownKey(skillIndex, prop));
    return 0;
  }
  return remain;
}

function skillCooldownError(client, skillIndex, prop) {
  const remain = skillCooldownRemainingMs(client, skillIndex, prop);
  return remain > 0 ? "Skill is not ready yet." : "";
}

function sendCurrentVitalPoints(client) {
  if (!client?.character || !client.playerId || client.socket.destroyed) return;
  const bonus = totalCharacterBonuses(client);
  const points = clientMaxVitalPoints(client, bonus);
  ensureClientVitalPoints(client, points);
  sendSnapshot(client, 3, (writer) => {
    writeVitalPointEntries(writer, client.playerId, client.character, bonus, client.vitalPoints, points);
  });
}

function consumeWandChargeMp(client, weaponProp, state) {
  if (!client?.character || !weaponProp) return false;
  const bonus = totalCharacterBonuses(client);
  const points = clientMaxVitalPoints(client, bonus);
  const vitals = ensureClientVitalPoints(client, points);
  const reqMp = reducedSkillCost(weaponProp.reqMp ?? 0, bonus.mpDecRate);
  if (reqMp <= 0) return false;

  vitals.mp = clampInt(vitals.mp - reqMp, 0, points.mp);
  persistClientVitalPoints(client);
  state.save();
  sendCurrentVitalPoints(client);
  return true;
}

function commitSkillResourceAndCooldown(client, skillIndex, prop, addProp, state) {
  if (!client?.character || !prop || !addProp) return;

  const points = clientMaxVitalPoints(client);
  const vitals = ensureClientVitalPoints(client, points);
  const before = { ...vitals };
  const plan = skillResourcePlan(client, prop, addProp);

  if (plan.consumeAllMpFp) {
    vitals.mp = 0;
    vitals.fp = 0;
  } else {
    if (plan.consumeMp > 0) vitals.mp = clampInt(vitals.mp - plan.consumeMp, 0, points.mp);
    if (plan.consumeFp > 0) vitals.fp = clampInt(vitals.fp - plan.consumeFp, 0, points.fp);
  }

  if (vitals.hp !== before.hp || vitals.mp !== before.mp || vitals.fp !== before.fp) {
    persistClientVitalPoints(client);
    state.save();
    sendCurrentVitalPoints(client);
  }

  if (propNeedsEquippedBullet(prop)) consumeEquippedBullet(client, state, 1);

  const cooldownMs = clampInt(addProp.cooldownMs ?? prop.skillReadyTimeMs ?? 0, 0, MAX_GOLD);
  if (cooldownMs > 0) {
    if (!client.skillCooldowns) client.skillCooldowns = new Map();
    client.skillCooldowns.set(skillCooldownKey(skillIndex, prop), Date.now() + cooldownMs);
  }
}

function armBlinkpoolTeleport(client, skillIndex, level) {
  if (!client?.character || !isValidSkillId(SKILL_BLINKPOOL)) return;
  client.pendingBlinkpool = {
    skillIndex,
    level: clampInt(level, 1, MAX_SKILL_LEVEL),
    expiresAt: Date.now() + BLINKPOOL_TELEPORT_WINDOW_MS
  };
}

function beginBlinkpoolSkill(client, skillIndex, level, prop, addProp, state) {
  commitSkillResourceAndCooldown(client, skillIndex, prop, addProp, state);
  armBlinkpoolTeleport(client, skillIndex, level);
}

function isAreaSkillProp(prop) {
  return prop?.spellRegionToken === "SRO_AROUND" || prop?.spellRegionToken === "SRO_REGION";
}

function isLineSkillProp(prop) {
  return prop?.spellRegionToken === "SRO_LINE";
}

function skillApplyTargetId(client, targetId, prop) {
  if ((isAreaSkillProp(prop) || prop?.useChanceToken === "WUI_NOW") && client?.playerId) return client.playerId;
  return targetId;
}

function skillUseTargetId(client, targetId, prop) {
  if (targetId && targetId !== NULL_ID) return targetId;
  if (prop?.useChanceToken === "WUI_NOW" && client?.playerId) return client.playerId;
  return targetId;
}

function queueCastingTimeForClient(client) {
  if (!client?.character) return 0;
  const queue = characterSkillQueueSlots(client.character);
  const slots = characterSkillSlots(client.character);
  let totalCastingMs = 0;

  for (const entry of queue) {
    if (!entry) continue;
    const slot = slots[entry.id];
    const level = clampInt(slot?.level ?? 0, 0, MAX_SKILL_LEVEL);
    if (!slot || !isValidSkillId(slot.skill) || level <= 0) continue;
    totalCastingMs += clampInt(skillAddPropFor(slot.skill, level)?.castingTimeMs ?? 0, 0, MAX_GOLD);
  }

  const worldFramesPerSecond = 15;
  return clampInt(Math.floor(((totalCastingMs * 0.7) / 1000) * worldFramesPerSecond), 0, MAX_GOLD);
}

function sourceCastingTimeForSkillUse(skillId, level, useType, client = null) {
  const prop = skillPropFor(skillId);
  if (!prop) return 0;

  // MoverSkill.cpp sets nCastingTime to 1 for KT_SKILL before broadcasting AddUseSkill.
  // With 0, Neuz offsets the first non-queued motion by +2 and the action slot starts wrong.
  if (prop.kindToken === "KT_SKILL") return 1;

  if (prop.kindToken !== "KT_MAGIC") return 0;
  if (useType === SUT_QUEUESTART) return queueCastingTimeForClient(client);
  if (useType === SUT_QUEUEING) return 0;

  const addProp = skillAddPropFor(skillId, level);
  const castingMs = addProp?.castingTimeMs ?? prop.skillReadyTimeMs ?? 0;
  const worldFramesPerSecond = 15;
  return clampInt(Math.floor((castingMs / 1000) * worldFramesPerSecond), 0, MAX_GOLD);
}

function skillRangeFor(skillId, level, fallback = 4) {
  const addProp = skillAddPropFor(skillId, level);
  const sourceRange = clampNumber(addProp?.range ?? fallback, 1, 64);
  return clampNumber(sourceRange * SKILL_RANGE_WORLD_SCALE, 1, 96);
}

function skillAreaTargetIds(client, targetId, prop, level) {
  if (!client?.world || !client.pos) return [];
  const target = client.world.objects?.get(targetId);
  const range = skillRangeFor(prop.id, level, isLineSkillProp(prop) ? 8 : 4);
  const ids = [];

  if (isAreaSkillProp(prop)) {
    const center = prop.useChanceToken === "WUI_NOW" ? client.pos : (target?.pos ?? client.pos);
    const limitSq = range * range;
    for (const object of client.world.objects.values()) {
      if (!isMonsterMover(object) || !object.alive) continue;
      if (horizontalDistanceSq(center, object.pos) > limitSq) continue;
      ids.push(object.id);
      if (ids.length >= 32) break;
    }
    return ids;
  }

  if (isLineSkillProp(prop)) {
    const directTarget = target && isMonsterMover(target) && target.alive ? target : null;
    const targetPos = directTarget?.pos ?? client.pos;
    const vx = targetPos.x - client.pos.x;
    const vz = targetPos.z - client.pos.z;
    const length = Math.max(1, Math.sqrt((vx * vx) + (vz * vz)));
    const nx = vx / length;
    const nz = vz / length;
    const width = 2.5;
    for (const object of client.world.objects.values()) {
      if (!isMonsterMover(object) || !object.alive) continue;
      const ox = object.pos.x - client.pos.x;
      const oz = object.pos.z - client.pos.z;
      const forward = (ox * nx) + (oz * nz);
      if (forward < 0 || forward > range) continue;
      const side = Math.abs((ox * nz) - (oz * nx));
      if (side > width) continue;
      ids.push(object.id);
      if (ids.length >= 32) break;
    }
    return ids;
  }

  if (target && isMonsterMover(target) && target.alive) return [target.id];
  return [];
}

function queueSkillProjectileDamage(client, targetId, slot, level, state) {
  const prop = skillPropFor(slot.skill);
  if (!client.world || !client.playerId || client.socket.destroyed || !prop) return false;
  const target = client.world.objects?.get(targetId);
  if (!target || target.characterKey || !target.alive) return false;
  if (!canAttackClaimedMonster(client, target, "skill")) return false;

  const attackType = skillDamagePacketType(prop);
  const key = pendingRangeDamageKey(0, targetId, `skill:${slot.skill}`);
  clearPendingRangeDamage(client, key);
  const timer = setTimeout(() => {
    expirePendingRangeDamage(client, key);
  }, SFX_DAMAGE_EXPIRE_MS);
  timer.unref?.();
  if (!client.pendingRangeDamages) client.pendingRangeDamages = new Map();
  client.pendingRangeDamages.set(key, {
    targetId,
    attackType,
    attackMsg: slot.skill,
    param2: isMagicAttackType(attackType) ? level : 0,
    itemId: 0,
    idSfxHit: 0,
    state,
    source: "skill-shot",
    skill: { skillId: slot.skill, level },
    damageFlags: skillDamageFlags(prop),
    createdAt: Date.now(),
    delayMs: SFX_DAMAGE_EXPIRE_MS,
    timer
  });
  return true;
}

function scheduleSkillMonsterDamage(client, targetId, slot, level, state, delayMs = null) {
  const prop = skillPropFor(slot.skill);
  if (!client.world || !prop) return false;
  const target = client.world.objects?.get(targetId);
  if (!target || target.characterKey || !target.alive) return false;
  const attackType = skillDamagePacketType(prop);
  const impactDelayMs = delayMs ?? skillImpactDelayMs(slot.skill, level, prop);
  const timer = setTimeout(() => {
    if (!client.world || !client.character || !client.playerId || client.socket.destroyed) return;
    const target = client.world.objects?.get(targetId);
    if (!target || target.characterKey || !target.alive) return;
    applyAttackDamage(
      client,
      targetId,
      slot.skill,
      attackType,
      "skill",
      state,
      isMagicAttackType(attackType) ? level : 0,
      0,
      { skillId: slot.skill, level },
      { damageFlags: skillDamageFlags(prop) }
    );
  }, Math.max(120, impactDelayMs));
  timer.unref?.();
  return true;
}

function scheduleOffensiveSkillDamage(client, targetId, slot, level, state, delayMs = null) {
  const prop = skillPropFor(slot.skill);
  if (!client.world || !prop) return false;
  if (isSkillProjectileProp(prop)) return queueSkillProjectileDamage(client, targetId, slot, level, state);
  if (!isAreaSkillProp(prop) && !isLineSkillProp(prop)) {
    const target = client.world.objects?.get(targetId);
    if (!target || target.characterKey || !target.alive) return false;
  }
  const attackType = skillDamagePacketType(prop);
  const impactDelayMs = delayMs ?? skillImpactDelayMs(slot.skill, level, prop);
  const timer = setTimeout(() => {
    if (!client.world || !client.character || !client.playerId || client.socket.destroyed) return;
    const targetIds = skillAreaTargetIds(client, targetId, prop, level);
    if (targetIds.length === 0) return;
    for (const monsterId of targetIds) {
      applyAttackDamage(
        client,
        monsterId,
        slot.skill,
        attackType,
        "skill",
        state,
        isMagicAttackType(attackType) ? level : 0,
        0,
        { skillId: slot.skill, level },
        { skipAttackMotion: true, damageFlags: skillDamageFlags(prop) }
      );
    }
  }, Math.max(120, impactDelayMs));
  timer.unref?.();
  return true;
}

function applyQueuedSkillResult(client, targetId, slot, level, state, skillIndex = -1) {
  if (!client.world || !client.character || !client.playerId || client.socket.destroyed) return false;

  const skillProp = skillPropFor(slot.skill);
  const requirementError = skillRequirementError(client, skillProp);
  if (requirementError) {
    sendClearUseSkill(client);
    sendText(client, requirementError);
    console.log(
      `[Cache] USESKILL blocked player=${client.character.name} skill=${slot.skill} lv=${level} ` +
      `target=${targetId} reason=${requirementError} reqKind=${skillProp?.requiredKind3Token ?? "="} ` +
      `reqHand=${skillProp?.requiredHandedToken ?? "="} reqBullet=${skillProp?.requiredBulletKind3Token ?? "="}`
    );
    return false;
  }
  const skillAddProp = skillAddPropFor(slot.skill, level);
  const cooldownError = skillCooldownError(client, skillIndex, skillProp);
  const resourceError = skillResourceError(client, skillProp, skillAddProp);
  if (cooldownError || resourceError) {
    const reason = cooldownError || resourceError;
    sendClearUseSkill(client);
    sendText(client, reason);
    console.log(
      `[Cache] USESKILL blocked player=${client.character.name} skill=${slot.skill} lv=${level} ` +
      `target=${targetId} reason=${reason}`
    );
    return false;
  }

  const packetTargetId = skillUseTargetId(client, targetId, skillProp);
  const castingTime = sourceCastingTimeForSkillUse(slot.skill, level, SUT_QUEUEING, client);
  broadcastToWorld(client.world, null, 1, (writer) => {
    writeUseSkillEntry(writer, client.playerId, slot.skill, level, packetTargetId, SUT_QUEUEING, castingTime);
  });

  if (isBlinkpoolSkillProp(skillProp)) {
    beginBlinkpoolSkill(client, skillIndex, level, skillProp, skillAddProp, state);
    return true;
  }

  if (isOffensiveSkillProp(skillProp)) {
    if (!scheduleOffensiveSkillDamage(client, targetId, slot, level, state)) {
      sendClearUseSkill(client);
      return false;
    }
    commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
    return true;
  }

  const targetClient = skillTargetClient(client, targetId);
  if (targetClient && skillAddProp) {
    const hasTimedBuff = skillAddProp.durationMs > 0;
    const hasInstantEffects = skillAddProp.effects.some((effect) => isVitalRecoveryDst(effect.dst));

    if (hasTimedBuff) {
      applyRuntimeSkillBuff(targetClient, skillAddProp);
      broadcastToWorld(client.world, null, 2, (writer) => {
        writeDoApplyUseSkillEntry(writer, client.playerId, targetClient.playerId, slot.skill, skillAddProp.level);
        writeSetSkillStateEntry(
          writer,
          client.playerId,
          targetClient.playerId,
          BUFF_SKILL,
          slot.skill,
          skillAddProp.level,
          skillAddProp.durationMs
        );
      });
      sendRuntimeBuffedStats(targetClient, { fillVitals: false });
    } else {
      broadcastToWorld(client.world, null, 1, (writer) => {
        writeDoApplyUseSkillEntry(writer, client.playerId, targetClient.playerId, slot.skill, skillAddProp.level);
      });
      if (hasInstantEffects && applyInstantSkillEffects(targetClient, skillAddProp)) {
        persistClientVitalPoints(targetClient);
        state.save();
      }
    }
    commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
    return true;
  }

  const target = client.world.objects.get(targetId);
  if (target && !target.characterKey) {
    if (scheduleSkillMonsterDamage(client, targetId, slot, level, state)) {
      commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
      return true;
    }
    sendClearUseSkill(client);
    return false;
  }

  if (targetId === client.playerId || client.world.players.has(targetId)) {
    broadcastToWorld(client.world, null, 1, (writer) => {
      writeDoApplyUseSkillEntry(writer, client.playerId, targetId, slot.skill, level);
    });
    commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
    return true;
  }

  return false;
}

function scheduleSkillQueueContinuation(client, targetId, state) {
  if (!client.character || !client.playerId) return;

  const queue = characterSkillQueueSlots(client.character);
  const slots = characterSkillSlots(client.character);
  const runId = (client.skillQueueRunId ?? 0) + 1;
  client.skillQueueRunId = runId;
  const queuedStepMs = (slot, level) => {
    const combo = skillAddPropFor(slot?.skill, level)?.comboSkillTimeMs ?? 0;
    return clampInt(combo > 0 ? combo : 600, 250, 3000);
  };
  const firstSlot = slots[queue[0]?.id ?? -1];
  const firstLevel = clampInt(firstSlot?.level ?? 0, 0, MAX_SKILL_LEVEL);
  let delayMs = firstSlot && isValidSkillId(firstSlot.skill) && firstLevel > 0
    ? queuedStepMs(firstSlot, firstLevel)
    : 600;
  const queueTargetId = () => {
    // Source UserTaskBar::SetNextSkill uses CUser::m_idSetTarget for each queued step.
    const current = client.setTargetId;
    return current && current !== NULL_ID ? current : targetId;
  };

  const scheduleNext = (index, waitMs) => {
    const entry = queue[index];
    if (!entry) {
      setTimeout(() => {
        if (client.skillQueueRunId === runId) sendEndSkillQueue(client);
      }, Math.max(0, waitMs));
      return;
    }

    const slot = slots[entry.id];
    const level = clampInt(slot?.level ?? 0, 0, MAX_SKILL_LEVEL);
    if (!slot || !isValidSkillId(slot.skill) || level <= 0) {
      setTimeout(() => {
        if (client.skillQueueRunId === runId) sendEndSkillQueue(client);
      }, Math.max(0, waitMs));
      return;
    }

    setTimeout(() => {
      if (client.skillQueueRunId !== runId) return;
      if (!consumeActionPointForQueueIndex(client, index, state)) {
        sendEndSkillQueue(client);
        return;
      }

      const success = applyQueuedSkillResult(client, queueTargetId(), slot, level, state, entry.id);
      if (!success) {
        scheduleNext(index + 1, 0);
        return;
      }
      scheduleNext(index + 1, queuedStepMs(slot, level));
    }, Math.max(0, waitMs));
  };

  scheduleNext(1, delayMs);
}

function handleUseSkill(client, reader, state) {
  if (!client.world || !client.character || !client.playerId || reader.remaining < 16) return;

  const wType = reader.u16();
  const wId = reader.u16();
  const targetId = reader.u32();
  const useType = reader.i32();
  const bControl = reader.remaining >= 4 ? reader.i32() : 0;
  const shouldContinueQueue = useType === SUT_QUEUESTART;
  const skillDetails = useSkillSlotForRequestDetails(client.character, wId);
  const slot = skillDetails?.slot ?? null;
  const skillIndex = skillDetails?.index ?? -1;
  const level = clampInt(slot?.level ?? 0, 0, MAX_SKILL_LEVEL);

  if (!slot || level <= 0) {
    sendClearUseSkill(client);
    if (shouldContinueQueue) sendEndSkillQueue(client);
    sendText(client, "Put skill points into that skill first.");
    console.log(`[Cache] USESKILL rejected player=${client.character.name} type=${wType} id=${wId} target=${targetId}`);
    return;
  }

  stopAutoAttackForNewIntent(client, targetId);
  const skillProp = skillPropFor(slot.skill);
  const requirementError = skillRequirementError(client, skillProp);
  if (requirementError) {
    sendClearUseSkill(client);
    if (shouldContinueQueue) sendEndSkillQueue(client);
    sendText(client, requirementError);
    console.log(
      `[Cache] USESKILL blocked player=${client.character.name} type=${wType} id=${wId} ` +
      `skill=${slot.skill} lv=${level} target=${targetId} reason=${requirementError} ` +
      `reqKind=${skillProp?.requiredKind3Token ?? "="} reqHand=${skillProp?.requiredHandedToken ?? "="} ` +
      `reqBullet=${skillProp?.requiredBulletKind3Token ?? "="}`
    );
    return;
  }
  const skillAddProp = skillAddPropFor(slot.skill, level);
  const cooldownError = skillCooldownError(client, skillIndex, skillProp);
  const resourceError = skillResourceError(client, skillProp, skillAddProp);
  if (cooldownError || resourceError) {
    const reason = cooldownError || resourceError;
    sendClearUseSkill(client);
    if (shouldContinueQueue) sendEndSkillQueue(client);
    sendText(client, reason);
    console.log(
      `[Cache] USESKILL blocked player=${client.character.name} type=${wType} id=${wId} ` +
      `skill=${slot.skill} lv=${level} target=${targetId} reason=${reason}`
    );
    return;
  }

  const packetTargetId = skillUseTargetId(client, targetId, skillProp);
  const castingTime = sourceCastingTimeForSkillUse(slot.skill, level, useType, client);
  broadcastToWorld(client.world, null, 1, (writer) => {
    writeUseSkillEntry(writer, client.playerId, slot.skill, level, packetTargetId, useType, castingTime);
  });

  if (isBlinkpoolSkillProp(skillProp)) {
    beginBlinkpoolSkill(client, skillIndex, level, skillProp, skillAddProp, state);
    console.log(
      `[Cache] USESKILL_BLINKPOOL player=${client.character.name} type=${wType} id=${wId} ` +
      `skill=${slot.skill} lv=${level} target=${targetId} useType=${useType} cast=${castingTime}`
    );
    if (shouldContinueQueue) scheduleSkillQueueContinuation(client, targetId, state);
    return;
  }

  if (isOffensiveSkillProp(skillProp)) {
    if (!scheduleOffensiveSkillDamage(client, targetId, slot, level, state)) {
      sendClearUseSkill(client);
      if (shouldContinueQueue) sendEndSkillQueue(client);
      console.log(
        `[Cache] USESKILL rejected-target player=${client.character.name} type=${wType} id=${wId} ` +
        `skill=${slot.skill} lv=${level} target=${targetId}`
      );
      return;
    }
    commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
    console.log(
      `[Cache] USESKILL player=${client.character.name} type=${wType} id=${wId} ` +
      `skill=${slot.skill} lv=${level} target=${targetId} packetTarget=${packetTargetId} ` +
      `region=${skillProp?.spellRegionToken ?? "?"} useType=${useType} cast=${castingTime} control=${bControl}`
    );
    if (shouldContinueQueue) scheduleSkillQueueContinuation(client, targetId, state);
    return;
  }

  const targetClient = skillTargetClient(client, targetId);
  if (targetClient && skillAddProp) {
    const resolvedTargetId = targetClient.playerId;
    const hasTimedBuff = skillAddProp.durationMs > 0;
    const hasInstantEffects = skillAddProp.effects.some((effect) => isVitalRecoveryDst(effect.dst));

    if (hasTimedBuff) {
      applyRuntimeSkillBuff(targetClient, skillAddProp);
      broadcastToWorld(client.world, null, 2, (writer) => {
        writeDoApplyUseSkillEntry(writer, client.playerId, resolvedTargetId, slot.skill, skillAddProp.level);
        writeSetSkillStateEntry(
          writer,
          client.playerId,
          resolvedTargetId,
          BUFF_SKILL,
          slot.skill,
          skillAddProp.level,
          skillAddProp.durationMs
        );
      });
      sendRuntimeBuffedStats(targetClient, { fillVitals: false });
    } else if (hasInstantEffects) {
      broadcastToWorld(client.world, null, 1, (writer) => {
        writeDoApplyUseSkillEntry(writer, client.playerId, resolvedTargetId, slot.skill, skillAddProp.level);
      });
      if (applyInstantSkillEffects(targetClient, skillAddProp)) {
        persistClientVitalPoints(targetClient);
        state.save();
      }
    } else {
      broadcastToWorld(client.world, null, 1, (writer) => {
        writeDoApplyUseSkillEntry(writer, client.playerId, resolvedTargetId, slot.skill, skillAddProp.level);
      });
    }

    commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
    console.log(
      `[Cache] USESKILL player=${client.character.name} type=${wType} id=${wId} ` +
      `skill=${slot.skill} lv=${level} target=${targetId} useType=${useType} control=${bControl} ` +
      `buff=${hasTimedBuff ? skillAddProp.durationMs : 0}`
    );
    if (shouldContinueQueue) scheduleSkillQueueContinuation(client, targetId, state);
    return;
  }

  const target = client.world.objects.get(targetId);
  if (target && !target.characterKey) {
    if (scheduleSkillMonsterDamage(client, targetId, slot, level, state)) {
      commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
    } else {
      sendClearUseSkill(client);
      if (shouldContinueQueue) sendEndSkillQueue(client);
      return;
    }
  } else if (targetId === client.playerId || client.world.players.has(targetId)) {
    broadcastToWorld(client.world, null, 1, (writer) => {
      writeDoApplyUseSkillEntry(writer, client.playerId, targetId, slot.skill, level);
    });
    commitSkillResourceAndCooldown(client, skillIndex, skillProp, skillAddProp, state);
  }

  console.log(
    `[Cache] USESKILL player=${client.character.name} type=${wType} id=${wId} ` +
    `skill=${slot.skill} lv=${level} target=${targetId} useType=${useType} control=${bControl}`
  );
  if (shouldContinueQueue) scheduleSkillQueueContinuation(client, targetId, state);
}

function findNpcBuffObject(client, key = "") {
  if (!client.worldObjects || !client.pos) return null;
  const exact = key
    ? [...client.worldObjects.values()].find((object) => object.characterKey === key && CHARACTER_NPC_BUFFS.has(object.characterKey))
    : null;
  const candidates = exact
    ? [exact]
    : [...client.worldObjects.values()].filter((object) => object.characterKey && CHARACTER_NPC_BUFFS.has(object.characterKey));

  let best = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const object of candidates) {
    const dist = distanceSq(client.pos, object.pos);
    if (dist < bestDist) {
      best = object;
      bestDist = dist;
    }
  }
  return best && bestDist <= NPC_BUFF_RANGE * NPC_BUFF_RANGE ? best : null;
}

function applyRuntimeNpcBuffs(client, buffs) {
  if (!client.runtimeBuffs) client.runtimeBuffs = new Map();
  const now = Date.now();
  for (const buff of buffs) {
    const prop = skillAddPropFor(buff.skillId, buff.level);
    client.runtimeBuffs.set(buff.skillId, {
      skillId: buff.skillId,
      level: buff.level,
      durationMs: buff.durationMs,
      expireAt: now + buff.durationMs,
      effects: prop?.effects ?? []
    });
  }
}

function sendRuntimeBuffedStats(client, { fillVitals = true } = {}) {
  if (!client.character || !client.playerId) return;
  sendDerivedCharacterStats(client, { fillVitals });
}

function applyNpcBuff(client, npcObject, state) {
  if (!client.world || !client.character || !client.playerId || !npcObject?.characterKey) return false;
  normalizeCharacterProgress(client.character);
  const level = clampInt(client.character.level, 1, 255);
  const buffs = (CHARACTER_NPC_BUFFS.get(npcObject.characterKey) ?? [])
    .filter((buff) => level >= buff.minLevel && level <= buff.maxLevel);

  if (buffs.length === 0) {
    sendText(client, "Buff Pang cannot buff your level yet.");
    return false;
  }

  applyRuntimeNpcBuffs(client, buffs);
  broadcastToWorld(client.world, null, buffs.length * 2, (writer) => {
    for (const buff of buffs) {
      writeDoApplyUseSkillEntry(writer, client.playerId, client.playerId, buff.skillId, buff.level);
      writeSetSkillStateEntry(
        writer,
        client.playerId,
        client.playerId,
        BUFF_SKILL,
        buff.skillId,
        buff.level,
        buff.durationMs
      );
    }
  });
  sendRuntimeBuffedStats(client);
  state.save();
  sendText(client, "Buff Pang buffs applied.");
  console.log(
    `[Cache] NPC_BUFF player=${client.character.name} npc=${npcObject.characterKey} ` +
    `buffs=${buffs.map((buff) => `${buff.skillId}:${buff.level}`).join(",")}`
  );
  return true;
}

function handleNpcBuff(client, reader, state) {
  const key = reader.remaining >= 4 ? reader.string(256) : "";
  const npcObject = findNpcBuffObject(client, key);
  if (!npcObject) {
    sendText(client, "Move closer to Buff Pang.");
    console.log(`[Cache] NPC_BUFF rejected player=${client.character?.name ?? client.playerId} key=${key || "#near"}`);
    return;
  }
  applyNpcBuff(client, npcObject, state);
}

function maybeSendNpcDialog(client, objid, key = "") {
  const object = findNpcObject(client, objid);
  if (!object) return false;

  const now = Date.now();
  const last = client.lastDialogAt?.get(objid) ?? 0;
  if (now - last < 800) return true;
  client.lastDialogAt?.set(objid, now);

  sendNpcDialogScript(client, objid, key);
  console.log(`[Cache] NPC_DIALOG obj=${objid} key=${key || "#init"} character=${object.characterKey}`);
  return true;
}

function logDestObj(client, objid, range) {
  const object = client.worldObjects?.get(objid);
  const drop = client.world?.drops?.get(objid);
  const now = Date.now();
  const last = client.lastDestLogAt?.get(objid) ?? 0;
  if (now - last < DESTOBJ_LOG_INTERVAL_MS) return;
  client.lastDestLogAt?.set(objid, now);

  const label = drop
    ? `drop:${drop.itemId}`
    : object
    ? (object.characterKey ? `npc:${object.characterKey}` : `monster:${object.index}`)
    : "unknown";
  console.log(`[Cache] DESTOBJ target=${objid} ${label} range=${range.toFixed(2)}`);
}

function stopAutoAttack(client) {
  if (!client.attackTimer && !client.attackTargetId) return;
  const targetId = client.attackTargetId;
  if (client.attackTimer) clearTimeout(client.attackTimer);
  client.attackTimer = null;
  client.attackTargetId = null;
  client.attackMsg = null;
  client.attackType = null;
  client.attackParam2 = null;
  client.attackParam3 = null;
  client.rangeQueuedAttack = null;
  client.rangeAttackBusyUntil = 0;
  client.attackWaitForRange = false;
  client.attackStartedAt = 0;
  client.lastAutoAttackAt = 0;
  client.pendingRangeTargetId = null;
  releasePlayerMonsterClaim(client.world, client.playerId, targetId);
}

function shouldKeepAutoAttackForMovement(client, pos = null, previousPos = null) {
  if (!client.attackTargetId || !pos || !previousPos) return false;
  const target = client.world?.objects?.get(client.attackTargetId);
  if (!target || target.characterKey || !target.alive) return false;

  const attackType = client.attackType ?? PACKET.MELEE_ATTACK;
  const reach = attackReachForType(client, attackType, isRangeAttackType(attackType) ? "auto" : "");
  const prevDistance = Math.sqrt(horizontalDistanceSq(previousPos, target.pos));
  const nextDistance = Math.sqrt(horizontalDistanceSq(pos, target.pos));
  const movedDistance = Math.sqrt(horizontalDistanceSq(previousPos, pos));

  if (client.attackWaitForRange && nextDistance <= prevDistance + 0.35) return true;
  return movedDistance <= 2.0 && prevDistance <= reach + 2.0 && nextDistance <= reach + 2.5;
}

function stopAutoAttackForNewIntent(client, objid = NULL_ID, pos = null, previousPos = null) {
  if (!client.attackTargetId) return;
  if (objid === client.attackTargetId) return;
  if ((objid === NULL_ID || objid === 0) && isProjectileAttackType(client.attackType)) {
    const movedFar = pos && previousPos ? horizontalDistanceSq(previousPos, pos) > 1.0 : false;
    if (!movedFar) return;
  }
  if ((objid === NULL_ID || objid === 0) && shouldKeepAutoAttackForMovement(client, pos, previousPos)) return;
  stopAutoAttack(client);
}

function releasePlayerMonsterClaims(world, playerId) {
  if (!world || !playerId) return;
  for (const object of world.objects.values()) {
    if (object.claimedBy === playerId) {
      object.claimedBy = null;
      object.claimedPartyId = 0;
      object.claimedAt = 0;
    }
  }
}

function releasePlayerMonsterClaim(world, playerId, targetId) {
  if (!world || !playerId || !targetId) return;
  const object = world.objects.get(targetId);
  if (!object || object.claimedBy !== playerId) return;
  object.claimedBy = null;
  object.claimedPartyId = 0;
  object.claimedAt = 0;
}

function writeMoverAttackEntry(writer, actorId, targetId, attackMsg, type, param2, param3, idSfxHit = 0) {
  const snapshotType = isMagicAttackType(type)
    ? SNAPSHOTTYPE_MAGIC_ATTACK
    : isRangeAttackType(type)
    ? SNAPSHOTTYPE_RANGE_ATTACK
    : type === PACKET.MELEE_ATTACK2
    ? SNAPSHOTTYPE_MELEE_ATTACK2
    : SNAPSHOTTYPE_MELEE_ATTACK;
  writer
    .u32(actorId)
    .u16(snapshotType)
    .u32(attackMsg)
    .u32(targetId);
  if (isMagicAttackType(type)) {
    writer.i32(0).i32(0).i32(param2).i32(idSfxHit);
  } else {
    writer
      .i32(param2)
      .i32(isRangeAttackType(type) ? 0 : param3);
  }
  if (isRangeAttackType(type)) writer.i32(idSfxHit);
}

function writeAttackEntry(writer, client, targetId, attackMsg, type, param2, param3, idSfxHit = 0) {
  writeMoverAttackEntry(writer, client.playerId, targetId, attackMsg, type, param2, param3, idSfxHit);
}

function canAttackClaimedMonster(client, target, source) {
  const now = Date.now();
  const partyId = client.partyId || client.character?.partyId || 0;
  const ownerClient = target.claimedBy ? client.world?.players?.get(target.claimedBy) : null;
  const claimExpired = !ownerClient || now - (target.claimedAt ?? 0) > MONSTER_CLAIM_TIMEOUT_MS;
  const samePlayer = target.claimedBy === client.playerId;
  const sameParty = partyId !== 0 && partyId === (target.claimedPartyId ?? 0);

  if (!target.claimedBy || samePlayer || sameParty || claimExpired) {
    target.claimedBy = client.playerId;
    target.claimedPartyId = partyId;
    target.claimedAt = now;
    return true;
  }

  if (source === "manual" || source === "skill") {
    sendText(client, "Another player is already fighting that monster.");
  }
  return false;
}

function chooseWeightedDrop(entries) {
  const usable = entries.filter((entry) => entry?.itemId && entry.weight > 0);
  if (usable.length === 0) return null;
  const total = usable.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * total;
  for (const entry of usable) {
    roll -= entry.weight;
    if (roll <= 0) return entry;
  }
  return usable[usable.length - 1];
}

function chooseDropKindItem(kind, target) {
  const targetLevel = clampInt(target.level ?? moverProp(target.index)?.level ?? 1, 1, 255);
  const minLevel = Math.max(1, targetLevel - 5);
  const maxLevel = Math.max(minLevel, targetLevel - 2);
  const candidates = [...ITEM_PROPS.values()].filter((item) => (
    item.kind3 === kind.kind3
    && item.itemLevel >= minLevel
    && item.itemLevel <= maxLevel
    && item.shopAble !== 0
  ));
  if (candidates.length === 0) return null;
  const item = candidates[Math.floor(Math.random() * candidates.length)];
  return { itemId: item.id, count: 1, weight: DROP_PROBABILITY_MAX / 10 };
}

function fallbackMonsterDrop(target) {
  const forform = DEFINE_ITEM_IDS.get("II_GEN_GEM_GEM_FORFORM");
  const popup = DEFINE_ITEM_IDS.get("II_GEN_GEM_GEM_POPORAM");
  const candidates = [ITEM_TWINKLESTONE, ITEM_LOLLIPOP, forform, popup].filter((itemId) => itemId && ITEM_PROPS.has(itemId));
  const itemId = candidates[target.id % candidates.length] ?? ITEM_TWINKLESTONE;
  return { itemId, count: 1 };
}

function chooseMonsterDrop(target) {
  const table = MOVER_DROPS.get(target.index);
  if (!table) return fallbackMonsterDrop(target);

  const entries = table.items.map((item) => ({
    itemId: item.itemId,
    count: item.count,
    weight: Math.max(item.probability * DROP_WEIGHT_MULTIPLIER, DROP_WEIGHT_FLOOR)
  }));

  for (const kind of table.kinds) {
    const item = chooseDropKindItem(kind, target);
    if (item) entries.push(item);
  }

  const selected = chooseWeightedDrop(entries);
  return selected ? { itemId: selected.itemId, count: selected.count ?? 1 } : fallbackMonsterDrop(target);
}

function monsterDropCount(target) {
  const tableMaxItems = MOVER_DROPS.get(target.index)?.maxItems ?? 1;
  const cap = Math.min(DROP_MAX_PER_MONSTER, Math.max(2, tableMaxItems));
  let count = 1;
  if (count < cap && Math.random() < DROP_SECOND_CHANCE) count += 1;
  if (count < cap && Math.random() < DROP_THIRD_CHANCE) count += 1;
  return count;
}

function scheduleDropDespawn(world, dropId) {
  const timer = setTimeout(() => {
    if (!world.drops.has(dropId)) return;
    removeDrop(world, dropId);
    broadcastRemoveWorldObject(world, dropId);
    console.log(`[Cache] DROP_DESPAWN drop=${dropId}`);
  }, DROP_DESPAWN_MS);
  timer.unref?.();
  world.dropTimers.set(dropId, timer);
}

function spawnMonsterDrop(world, target, ownerId, dropIndex = 0, totalDrops = 1) {
  const selectedDrop = chooseMonsterDrop(target);
  const angle = ((Math.PI * 2) * dropIndex) / Math.max(1, totalDrops) + (Math.random() * 0.5);
  const radius = 1.1 + (dropIndex * 0.35);
  const drop = {
    id: world.nextDropId++,
    itemObjId: 0,
    itemId: selectedDrop.itemId,
    count: selectedDrop.count ?? 1,
    ownerId,
    sourceId: target.id,
    pos: offsetPos(target.pos, Math.cos(angle) * radius, Math.sin(angle) * radius),
    angle: Math.floor(Math.random() * 3600)
  };
  world.drops.set(drop.id, drop);
  scheduleDropDespawn(world, drop.id);
  broadcastAddWorldDrop(world, drop);
  console.log(`[Cache] DROP_CREATE source=${target.id} drop=${drop.id} item=${drop.itemId}`);
}

function spawnMonsterDrops(world, target, ownerId) {
  const count = monsterDropCount(target);
  for (let i = 0; i < count; i += 1) {
    spawnMonsterDrop(world, target, ownerId, i, count);
  }
}

function scheduleMonsterRespawn(world, target) {
  if (target.characterKey || world.respawnTimers.has(target.id)) return;
  const timer = setTimeout(() => {
    world.respawnTimers.delete(target.id);
    target.hp = target.maxHp ?? moverMaxHp(target.index);
    target.alive = true;
    target.pos = { ...(target.spawnPos ?? target.pos) };
    target.claimedBy = null;
    target.claimedPartyId = 0;
    target.claimedAt = 0;
    clearMonsterAggro(target);
    target.nextAttackAt = 0;
    target.nextWanderAt = Date.now() + initialMonsterWanderDelayMs(target.id, target.spawnIndex);
    broadcastRemoveWorldObject(world, target.id);

    const addTimer = setTimeout(() => {
      broadcastAddWorldObject(world, target);
      console.log(`[Cache] RESPAWN monster=${target.id} index=${target.index} hp=${target.hp}`);
    }, MONSTER_RESPAWN_ADD_DELAY_MS);
    addTimer.unref?.();
  }, target.respawnMs ?? MONSTER_RESPAWN_MS);
  timer.unref?.();
  world.respawnTimers.set(target.id, timer);
}

function applyAttackDamage(
  client,
  targetId,
  attackMsg,
  type,
  source,
  state,
  param2 = 0,
  param3 = 0,
  skill = null,
  options = {}
) {
  if (client.socket.destroyed) return false;

  const target = client.world?.objects?.get(targetId);
  if (!target || target.characterKey) {
    if (source === "manual" || source === "skill") sendText(client, "That target cannot be attacked yet.");
    return false;
  }

  if (!target.alive) {
    if (source === "manual" || source === "skill") sendText(client, "The target is already down.");
    return false;
  }

  const reach = attackReachForType(client, type, source);
  if (source === "auto" && !isProjectileAttackType(type) && horizontalDistanceSq(client.pos, target.pos) > reach * reach) {
    return false;
  }

  if (!canAttackClaimedMonster(client, target, source)) {
    return false;
  }

  markMonsterAggro(target, client);
  processMonsterAggro(client.world, target, Date.now());

  const attackResult = calculateAttackResult(client, target, skill, type, param2);
  const damage = attackResult.missed ? 0 : Math.min(attackResult.damage, target.hp);
  const damageFlags = Number.isFinite(options.damageFlags)
    ? ((attackResult.missed ? AF_MISS : options.damageFlags) | (attackResult.critical ? AF_CRITICAL : 0))
    : attackResult.flags;
  client.lastAttackDamageAt = Date.now();
  if (
    source === "manual"
    || source === "skill"
    || ((source === "range-hit" || source === "magic-hit") && options.countAsManual !== false)
  ) {
    client.lastManualAttackAt = client.lastAttackDamageAt;
  }
  if (damage > 0) target.hp -= damage;
  const died = target.hp <= 0;
  if (died) {
    target.alive = false;
    target.claimedBy = null;
    target.claimedPartyId = 0;
    target.claimedAt = 0;
    clearMonsterAggro(target);
  }

  for (const online of client.world.clients) {
    ensureVisibilitySets(online);
    if (online !== client && !online.visibleObjectIds.has(targetId)) continue;
    const includeAttackMotion = options.skipAttackMotion ? false : (source === "skill" ? false : (online !== client || source === "auto"));
    const entryCount = (includeAttackMotion ? 1 : 0) + (died ? 2 : 1);
    sendSnapshot(online, entryCount, (writer) => {
      if (includeAttackMotion) {
        writeAttackEntry(writer, client, targetId, attackMsg, type, param2, param3, options.idSfxHit ?? 0);
      }

      writer
        .u32(targetId)
        .u16(SNAPSHOTTYPE_DAMAGE)
        .u32(client.playerId)
        .u32(damage)
        .u32(damageFlags);

      if (died) {
        writer
          .u32(targetId)
          .u16(SNAPSHOTTYPE_MOVERDEATH)
          .u32(client.playerId)
          .u32(attackMsg);
      }
    });
  }

  if (LOG_COMBAT_EVENTS) {
    console.log(
      `[Cache] ${attackTypeLabel(type)} ` +
      `${source} target=${targetId} damage=${damage} flags=${hex32(damageFlags)} hp=${target.hp}` +
      (skill ? ` skill=${skill.skillId} lv=${skill.level}` : "")
    );
  }
  if (died) {
    awardMonsterKill(client, target, state);
    updateBabarioQuestKill(client, target, state);
    spawnMonsterDrops(client.world, target, client.playerId);
    scheduleMonsterRespawn(client.world, target);
  }
  return !died;
}

function sendAttackMotion(client, targetId, attackMsg, type, param2 = 0, param3 = 0, idSfxHit = 0, includeSelf = false) {
  if (!client.world || !client.playerId) return;
  for (const online of client.world.clients) {
    if (!includeSelf && online === client) continue;
    ensureVisibilitySets(online);
    if (online !== client && !online.visibleObjectIds.has(targetId)) continue;
    sendSnapshot(online, 1, (writer) => {
      writeAttackEntry(writer, client, targetId, attackMsg, type, param2, param3, idSfxHit);
    });
  }
}

function pendingRangeDamageKey(idSfxHit, targetId, source) {
  return idSfxHit > 0 ? `sfx:${idSfxHit}` : `target:${targetId}:${source}:${Date.now()}:${Math.random()}`;
}

function clearPendingRangeDamage(client, key) {
  const pending = client.pendingRangeDamages?.get(key);
  if (!pending) return null;
  clearTimeout(pending.timer);
  client.pendingRangeDamages.delete(key);
  return pending;
}

function expirePendingRangeDamage(client, key) {
  const pending = clearPendingRangeDamage(client, key);
  if (!pending) return null;
  if (pending.idSfxHit > 0) client.sfxHits?.delete(pending.idSfxHit);
  if (LOG_COMBAT_EVENTS) {
    console.log(
      `[Cache] ${attackTypeLabel(pending.attackType ?? PACKET.RANGE_ATTACK)} ` +
      `sfx-expire target=${pending.targetId} sfx=${pending.idSfxHit ?? 0}`
    );
  }
  return pending;
}

function clearPendingRangeDamagesForTarget(client, targetId) {
  if (!client.pendingRangeDamages || !targetId) return;
  for (const [key, pending] of client.pendingRangeDamages.entries()) {
    if (pending.targetId === targetId) clearPendingRangeDamage(client, key);
  }
}

function findPendingRangeDamage(client, idSfxHit, targetId = null) {
  if (!client.pendingRangeDamages) return null;
  const exactKey = idSfxHit > 0 ? `sfx:${idSfxHit}` : "";
  if (exactKey && client.pendingRangeDamages.has(exactKey)) return { key: exactKey, pending: client.pendingRangeDamages.get(exactKey) };
  if (targetId === null || targetId === undefined) return null;
  for (const [key, pending] of client.pendingRangeDamages.entries()) {
    if (pending.targetId === targetId) return { key, pending };
  }
  return null;
}

function applyPendingRangeDamage(client, key) {
  const pending = clearPendingRangeDamage(client, key);
  if (!pending) return false;
  if (pending.idSfxHit > 0) {
    client.sfxHits?.delete(pending.idSfxHit);
    client.consumedSfxHits?.add(pending.idSfxHit);
  }
  const attackType = pending.attackType ?? PACKET.RANGE_ATTACK;
  const applied = applyAttackDamage(
    client,
    pending.targetId,
    pending.attackMsg,
    attackType,
    pending.skill ? "skill" : (isMagicAttackType(attackType) ? "magic-hit" : "range-hit"),
    pending.state,
    pending.param2 ?? pending.itemId ?? 0,
    0,
    pending.skill,
    {
      skipAttackMotion: true,
      idSfxHit: pending.idSfxHit,
      countAsManual: pending.source !== "auto",
      damageFlags: pending.damageFlags
    }
  );
  if (applied !== false) {
    if (!client.recentRangeDamageByTarget) client.recentRangeDamageByTarget = new Map();
    client.recentRangeDamageByTarget.set(pending.targetId, Date.now());
  }
  return applied;
}

function attachSfxIdToPendingRangeDamage(client, idSfxHit, targetId) {
  const found = findPendingRangeDamage(client, 0, targetId);
  if (!found) return;
  clearTimeout(found.pending.timer);
  client.pendingRangeDamages.delete(found.key);

  const newKey = `sfx:${idSfxHit}`;
  clearPendingRangeDamage(client, newKey);
  found.pending.idSfxHit = idSfxHit;
  found.pending.createdAt = Date.now();
  const waitForClientHit = isMagicAttackType(found.pending.attackType) || !!found.pending.skill;
  const delay = waitForClientHit ? SFX_DAMAGE_EXPIRE_MS : RANGE_SFX_FALLBACK_DAMAGE_MS;
  found.pending.delayMs = delay;
  found.pending.timer = setTimeout(() => {
    if (waitForClientHit) expirePendingRangeDamage(client, newKey);
    else applyPendingRangeDamage(client, newKey);
  }, delay);
  found.pending.timer.unref?.();
  client.pendingRangeDamages.set(newKey, found.pending);
}

function flushPendingRangeDamage(client, idSfxHit, state) {
  const sfx = client.sfxHits?.get(idSfxHit);
  const found = findPendingRangeDamage(client, idSfxHit, sfx?.targetId);
  if (!found) return false;
  client.sfxHits?.delete(idSfxHit);
  applyPendingRangeDamage(client, found.key, state);
  return true;
}

function queueRangeAttack(client, targetId, attackMsg, itemId, idSfxHit, source, state, options = {}) {
  if (!client.world || !client.playerId || client.socket.destroyed) return false;
  const target = client.world.objects?.get(targetId);
  if (!target || target.characterKey) {
    if (source === "manual") sendText(client, "That target cannot be attacked yet.");
    return false;
  }
  if (!target.alive) {
    if (source === "manual") sendText(client, "The target is already down.");
    return false;
  }
  if (!rangeTargetWithinReach(client, target)) {
    if (source === "manual") client.pendingRangeTargetId = targetId;
    return false;
  }
  const weaponProp = equippedWeaponProp(client);
  const bulletError = bulletRequirementError(client, weaponProp, "that attack");
  if (bulletError) {
    if (source === "manual") sendText(client, bulletError);
    return false;
  }
  if (!canAttackClaimedMonster(client, target, source)) return false;

  const now = Date.now();
  client.pendingRangeTargetId = null;
  const finalItemId = itemId > 0 ? itemId : equippedWeaponItemId(client);
  const motionSfxHit = finiteInt(idSfxHit, 0);
  const pendingSfxHit = options.bindSfxId === true ? motionSfxHit : 0;
  const includeSelf = source === "auto" && options.includeSelf !== false;
  sendAttackMotion(client, targetId, attackMsg, PACKET.RANGE_ATTACK, finalItemId, 0, motionSfxHit, includeSelf);
  if (source === "manual") client.lastManualAttackAt = now;
  client.rangeAttackBusyUntil = now + attackIntervalForType(PACKET.RANGE_ATTACK, client);
  if (propNeedsEquippedBullet(weaponProp)) consumeEquippedBullet(client, state, 1);

  const key = pendingRangeDamageKey(pendingSfxHit, targetId, source);
  clearPendingRangeDamage(client, key);
  const delayMs = projectileDamageDelayForClient(client, PACKET.RANGE_ATTACK);
  const timer = setTimeout(() => {
    applyPendingRangeDamage(client, key);
  }, delayMs);
  timer.unref?.();
  if (!client.pendingRangeDamages) client.pendingRangeDamages = new Map();
  client.pendingRangeDamages.set(key, {
    targetId,
    attackType: PACKET.RANGE_ATTACK,
    attackMsg,
    param2: finalItemId,
    itemId: finalItemId,
    idSfxHit: pendingSfxHit,
    state,
    source,
    skill: null,
    createdAt: now,
    delayMs,
    timer
  });
  return true;
}

function queueMagicAttack(client, targetId, attackMsg, magicPower, idSfxHit, source, state, options = {}) {
  if (!client.world || !client.playerId || client.socket.destroyed) return false;
  const weaponProp = equippedWeaponProp(client);
  if (weaponProp?.kind3 !== IK3_WAND) {
    if (source === "manual") sendText(client, "A wand is required for magic attacks.");
    return false;
  }
  const target = client.world.objects?.get(targetId);
  if (!target || target.characterKey) {
    if (source === "manual") sendText(client, "That target cannot be attacked yet.");
    return false;
  }
  if (!target.alive) {
    if (source === "manual") sendText(client, "The target is already down.");
    return false;
  }
  if (!projectileTargetWithinReach(client, target, PACKET.MAGIC_ATTACK)) {
    return false;
  }
  if (!canAttackClaimedMonster(client, target, source)) return false;

  const now = Date.now();
  const finalMagicPower = clampInt(magicPower, 0, 4);
  const motionSfxHit = finiteInt(idSfxHit, 0);
  const pendingSfxHit = options.bindSfxId === true ? motionSfxHit : 0;
  const includeSelf = source === "auto" && options.includeSelf !== false;
  sendAttackMotion(client, targetId, attackMsg, PACKET.MAGIC_ATTACK, finalMagicPower, 0, motionSfxHit, includeSelf);
  if (source === "manual") client.lastManualAttackAt = now;
  client.rangeAttackBusyUntil = now + attackIntervalForType(PACKET.MAGIC_ATTACK, client);
  if (finalMagicPower >= 1) addActionPoint(client, 1, state);
  if (finalMagicPower === 3) consumeWandChargeMp(client, weaponProp, state);

  const key = pendingRangeDamageKey(pendingSfxHit, targetId, source);
  clearPendingRangeDamage(client, key);
  const delayMs = SFX_DAMAGE_EXPIRE_MS;
  const timer = setTimeout(() => {
    expirePendingRangeDamage(client, key);
  }, delayMs);
  timer.unref?.();
  if (!client.pendingRangeDamages) client.pendingRangeDamages = new Map();
  client.pendingRangeDamages.set(key, {
    targetId,
    attackType: PACKET.MAGIC_ATTACK,
    attackMsg,
    param2: finalMagicPower,
    itemId: 0,
    idSfxHit: pendingSfxHit,
    state,
    source,
    skill: null,
    createdAt: now,
    delayMs,
    timer
  });
  return true;
}

function scheduleRangeAutoAttack(client, state, delayMs) {
  if (client.attackTimer) clearTimeout(client.attackTimer);
  client.attackTimer = setTimeout(() => {
    client.attackTimer = null;
    const queued = client.rangeQueuedAttack;
    client.rangeQueuedAttack = null;
    if (!queued) return;
    if (queued.targetId !== client.attackTargetId) return;
    fireRangeAutoAttack(client, queued.state ?? state, {
      type: queued.type,
      attackMsg: queued.attackMsg,
      itemId: queued.itemId,
      magicPower: queued.magicPower,
      idSfxHit: queued.idSfxHit,
      includeSelf: queued.includeSelf
    });
  }, Math.max(80, delayMs));
  client.attackTimer.unref?.();
}

function scheduleProjectileAutoRetry(client, targetId, attackType, state, delayMs) {
  if (!targetId || !isProjectileAttackType(attackType)) return false;
  client.rangeQueuedAttack = {
    type: attackType,
    targetId,
    attackMsg: client.attackMsg ?? (isMagicAttackType(attackType) ? OBJMSG_ATK_MAGIC1 : OBJMSG_ATK_RANGE1),
    itemId: client.attackParam2 ?? equippedWeaponItemId(client),
    magicPower: client.attackParam2 ?? 0,
    idSfxHit: 0,
    state,
    includeSelf: isMagicAttackType(attackType)
  };
  scheduleRangeAutoAttack(client, state, delayMs);
  return true;
}

function fireRangeAutoAttack(client, state, options = {}) {
  if (!client.world || !client.playerId || client.socket.destroyed) return false;
  const targetId = client.attackTargetId;
  const attackType = client.attackType ?? options.type ?? PACKET.RANGE_ATTACK;
  if (!targetId || !isProjectileAttackType(attackType)) return false;

  const target = client.world.objects?.get(targetId);
  if (!target || target.characterKey || !target.alive) {
    stopAutoAttack(client);
    return false;
  }
  if (!projectileTargetWithinReach(client, target, attackType)) {
    if (client.attackWaitForRange && Date.now() - (client.attackStartedAt ?? Date.now()) < ATTACK_APPROACH_GRACE_MS) {
      scheduleProjectileAutoRetry(client, targetId, attackType, state, 150);
      return true;
    }
    stopAutoAttack(client);
    return false;
  }
  if (client.attackWaitForRange && Date.now() - (client.lastMoveAt ?? 0) < RANGE_AUTO_MOVE_PAUSE_MS) {
    scheduleProjectileAutoRetry(client, targetId, attackType, state, RANGE_AUTO_MOVE_PAUSE_MS);
    return true;
  }

  const magic = isMagicAttackType(attackType);
  const attackMsg = options.attackMsg ?? client.attackMsg ?? (magic ? OBJMSG_ATK_MAGIC1 : OBJMSG_ATK_RANGE1);
  const itemId = options.itemId ?? client.attackParam2 ?? equippedWeaponItemId(client);
  const magicPower = options.magicPower ?? client.attackParam2 ?? 0;
  const idSfxHit = options.idSfxHit ?? 0;
  const includeSelf = options.includeSelf ?? false;
  const canContinue = magic
    ? queueMagicAttack(
        client,
        targetId,
        attackMsg,
        magicPower,
        idSfxHit,
        "auto",
        state,
        { includeSelf }
      )
    : queueRangeAttack(
        client,
        targetId,
        attackMsg,
        itemId,
        idSfxHit,
        "auto",
        state,
        { includeSelf }
      );
  if (!canContinue) {
    stopAutoAttack(client);
    return false;
  }

  const now = Date.now();
  const interval = attackIntervalForType(attackType, client);
  client.lastAutoAttackAt = now;
  client.rangeAttackBusyUntil = now + interval;
  client.rangeQueuedAttack = {
    type: attackType,
    targetId,
    attackMsg,
    itemId,
    magicPower,
    idSfxHit: 0,
    state,
    includeSelf: magic
  };
  scheduleRangeAutoAttack(client, state, interval);
  return true;
}

function startRangeAutoAttack(client, targetId, attackMsg, itemId, idSfxHit, state, options = {}) {
  if (client.attackTargetId && client.attackTargetId !== targetId) stopAutoAttack(client);

  const alreadyAttackingTarget = client.attackTargetId === targetId && isRangeAttackType(client.attackType);
  client.attackTargetId = targetId;
  client.attackMsg = attackMsg || OBJMSG_ATK_RANGE1;
  client.attackType = PACKET.RANGE_ATTACK;
  client.attackParam2 = itemId;
  client.attackParam3 = 0;
  client.attackWaitForRange = options.waitForRange ?? false;
  if (!client.attackStartedAt) client.attackStartedAt = Date.now();
  client.pendingRangeTargetId = null;

  if (alreadyAttackingTarget && client.attackTimer) {
    client.rangeQueuedAttack = {
      targetId,
      attackMsg: attackMsg || OBJMSG_ATK_RANGE1,
      itemId: itemId > 0 ? itemId : equippedWeaponItemId(client),
      idSfxHit: finiteInt(idSfxHit, 0),
      state
    };
    return true;
  }

  return fireRangeAutoAttack(client, state, {
    includeSelf: false,
    attackMsg: attackMsg || OBJMSG_ATK_RANGE1,
    itemId,
    idSfxHit
  });
}

function startMagicAutoAttack(client, targetId, attackMsg, magicPower, idSfxHit, state, options = {}) {
  if (client.attackTargetId && client.attackTargetId !== targetId) stopAutoAttack(client);

  const alreadyAttackingTarget = client.attackTargetId === targetId && isMagicAttackType(client.attackType);
  client.attackTargetId = targetId;
  client.attackMsg = attackMsg || OBJMSG_ATK_MAGIC1;
  client.attackType = PACKET.MAGIC_ATTACK;
  client.attackParam2 = clampInt(magicPower, 0, 4);
  client.attackParam3 = 0;
  client.attackWaitForRange = options.waitForRange ?? false;
  if (!client.attackStartedAt) client.attackStartedAt = Date.now();
  client.pendingRangeTargetId = null;

  if (alreadyAttackingTarget && client.attackTimer) {
    client.rangeQueuedAttack = {
      type: PACKET.MAGIC_ATTACK,
      targetId,
      attackMsg: attackMsg || OBJMSG_ATK_MAGIC1,
      magicPower: clampInt(magicPower, 0, 4),
      idSfxHit: finiteInt(idSfxHit, 0),
      state,
      includeSelf: options.includeSelf ?? true
    };
    return true;
  }

  return fireRangeAutoAttack(client, state, {
    type: PACKET.MAGIC_ATTACK,
    includeSelf: options.includeSelf ?? false,
    attackMsg: attackMsg || OBJMSG_ATK_MAGIC1,
    magicPower,
    idSfxHit
  });
}

function startAutoAttack(client, targetId, attackMsg, type, state, param2, param3, options = {}) {
  if (isRangeAttackType(type)) {
    startRangeAutoAttack(client, targetId, attackMsg, param2, param3, state, options);
    return;
  }
  if (isMagicAttackType(type)) {
    startMagicAutoAttack(client, targetId, attackMsg, param2, param3, state, options);
    return;
  }
  if (client.attackTimer && client.attackTargetId === targetId) {
    client.attackMsg = attackMsg;
    client.attackType = type;
    client.attackParam2 = param2;
    client.attackParam3 = param3;
    client.attackWaitForRange = options.waitForRange ?? client.attackWaitForRange ?? false;
    return;
  }
  stopAutoAttack(client);
  client.attackTargetId = targetId;
  client.attackMsg = attackMsg;
  client.attackType = type;
  client.attackParam2 = param2;
  client.attackParam3 = param3;
  client.attackWaitForRange = options.waitForRange ?? false;
  client.attackStartedAt = Date.now();
  client.lastAutoAttackAt = 0;
  client.attackTimer = setInterval(() => {
    const now = Date.now();
    const currentType = client.attackType ?? type;
    const interval = attackIntervalForType(currentType, client);
    const lastAttackAt = isRangeAttackType(currentType)
      ? (client.lastAutoAttackAt ?? 0)
      : Math.max(client.lastManualAttackAt ?? 0, client.lastAutoAttackAt ?? 0);
    if (now - lastAttackAt < interval) return;
    if (isRangeAttackType(currentType)) {
      const target = client.world?.objects?.get(targetId);
      if (!target || !target.alive) {
        stopAutoAttack(client);
        return;
      }
      if (!rangeTargetWithinReach(client, target)) {
        if (now - (client.attackStartedAt ?? now) < ATTACK_APPROACH_GRACE_MS) return;
      }
      if (now - (client.lastMoveAt ?? 0) < RANGE_AUTO_MOVE_PAUSE_MS) return;
    }
    if (
      client.attackWaitForRange
      && attackTargetNeedsApproach(client, targetId, currentType, isRangeAttackType(currentType) ? "auto" : "")
    ) {
      if (now - (client.attackStartedAt ?? now) < ATTACK_APPROACH_GRACE_MS) return;
    }
    const canContinue = isRangeAttackType(currentType)
      ? queueRangeAttack(
          client,
          targetId,
          client.attackMsg ?? attackMsg,
          client.attackParam2 ?? param2,
          0,
          "auto",
          state
        )
      : applyAttackDamage(
          client,
          targetId,
          client.attackMsg ?? attackMsg,
          currentType,
          "auto",
          state,
          client.attackParam2 ?? param2,
          client.attackParam3 ?? param3
        );
    if (!canContinue) {
      stopAutoAttack(client);
      return;
    }
    client.lastAutoAttackAt = now;
  }, 250);
  client.attackTimer.unref?.();
}

function startAutoAttackFromDestObj(client, targetId, state) {
  const target = client.world?.objects?.get(targetId);
  if (!target || target.characterKey || !target.alive) return false;
  sendSetTarget(client, targetId);
  if (isBowEquipped(client)) {
    startRangeAutoAttack(
      client,
      targetId,
      OBJMSG_ATK_RANGE1,
      equippedWeaponItemId(client),
      0,
      state,
      { waitForRange: true }
    );
    return true;
  }
  if (isWandEquipped(client)) {
    startMagicAutoAttack(
      client,
      targetId,
      OBJMSG_ATK_MAGIC1,
      0,
      0,
      state,
      { waitForRange: true, includeSelf: true }
    );
    client.attackStartedAt = Date.now();
    return true;
  }
  startAutoAttack(
    client,
    targetId,
    OBJMSG_ATK1,
    PACKET.MELEE_ATTACK,
    state,
    0,
    0,
    { waitForRange: true }
  );
  return true;
}

function playerMotionSnapshotType(type) {
  if (type === PACKET.PLAYERMOVED) return SNAPSHOTTYPE_MOVERMOVED;
  if (type === PACKET.PLAYERMOVED2) return SNAPSHOTTYPE_MOVERMOVED2;
  if (type === PACKET.PLAYERBEHAVIOR2) return SNAPSHOTTYPE_MOVERBEHAVIOR2;
  if (type === PACKET.PLAYERANGLE) return SNAPSHOTTYPE_MOVERANGLE;
  return SNAPSHOTTYPE_MOVERBEHAVIOR;
}

function handlePlayerMotion(client, payload, type, state) {
  if (!client.world || !client.playerId) return;

  const body = payload.subarray(8);
  if (body.length < 12) return;
  const bodyReader = new PacketReader(body);
  const pos = bodyReader.vector3();
  if (horizontalDistanceSq(client.pos, pos) > 0.01) client.lastMoveAt = Date.now();
  client.pos = pos;
  if (client.character) client.character.pos = pos;
  maybePersistClientPosition(client, state);

  const snapshotType = playerMotionSnapshotType(type);
  broadcastToWorld(client.world, client, 1, (writer) => {
    writer.u32(client.playerId).u16(snapshotType).bytes(body);
  });
  refreshClientWorldVisibility(client);
  attemptPendingPickup(client, state);
}

function handleClientSnapshot(client, reader, state) {
  if (!client.world || !client.playerId || reader.remaining < 1) return;

  const count = reader.u8();
  const destPositions = [];

  for (let i = 0; i < count; i += 1) {
    if (reader.remaining < 2) break;
    const snapshotType = reader.u16();

    if (snapshotType !== SNAPSHOTTYPE_DESTPOS) {
      console.log(`[Cache] unsupported client snapshot ${hex32(snapshotType)} remaining=${reader.remaining}`);
      break;
    }

    if (reader.remaining < 13) break;
    const pos = reader.vector3();
    const fForward = reader.u8();
    const iaObj = reader.remaining >= 4 ? reader.u32() : NULL_ID;
    const previousPos = client.pos;
    client.pos = pos;
    if (client.character) client.character.pos = pos;
    maybePersistClientPosition(client, state);
    destPositions.push({ pos, fForward, iaObj, previousPos });
  }

  if (destPositions.length === 0) return;
  for (const dest of destPositions) {
    stopAutoAttackForNewIntent(client, dest.iaObj, dest.pos, dest.previousPos);
  }
  broadcastToWorld(client.world, client, destPositions.length, (writer) => {
    for (const dest of destPositions) {
      writer
        .u32(client.playerId)
        .u16(SNAPSHOTTYPE_DESTPOS)
        .vector3(dest.pos)
        .u8(dest.fForward)
        .u32(dest.iaObj);
    }
  });
  refreshClientWorldVisibility(client);
  attemptPendingPickup(client, state);
}

function handleMeleeAttack(client, reader, type, state) {
  if (reader.remaining < (isMagicAttackType(type) ? 24 : 16)) return;
  const attackMsg = reader.u32();
  const targetId = reader.u32();
  let param2 = 0;
  let param3 = 0;
  let idSfxHit = 0;
  if (isMagicAttackType(type)) {
    reader.i32();
    reader.i32();
    param2 = reader.i32();
    idSfxHit = reader.i32();
  } else if (isRangeAttackType(type)) {
    param2 = reader.u32();
    idSfxHit = reader.i32();
  } else {
    param2 = reader.i32();
    param3 = reader.i32();
  }

  if (LOG_COMBAT_EVENTS) {
    console.log(
      `[Cache] ${attackTypeLabel(type)} ` +
      `request target=${targetId} attackMsg=${attackMsg} param2=${param2} param3=${param3} sfx=${idSfxHit}`
    );
  }
  if (isMagicAttackType(type)) {
    startMagicAutoAttack(client, targetId, attackMsg, param2, idSfxHit, state, { includeSelf: false });
    return;
  }
  if (isRangeAttackType(type)) {
    startRangeAutoAttack(client, targetId, attackMsg, param2, idSfxHit, state, { includeSelf: false });
    return;
  }

  const canContinue = applyAttackDamage(client, targetId, attackMsg, type, "manual", state, param2, param3);
  if (canContinue) {
    startAutoAttack(client, targetId, attackMsg, type, state, param2, param3, { waitForRange: false });
  }
}

function handleSfxId(client, reader) {
  if (reader.remaining < 20) return;
  const targetId = reader.u32();
  const idSfxHit = reader.i32();
  const flags = reader.u32();
  const skillId = reader.u32();
  const maxDamageCount = reader.i32();
  if (!client.sfxHits) client.sfxHits = new Map();
  client.sfxHits.set(idSfxHit, {
    targetId,
    flags,
    skillId,
    maxDamageCount,
    createdAt: Date.now()
  });
  if (isSfxDamageFlags(flags)) attachSfxIdToPendingRangeDamage(client, idSfxHit, targetId);
}

function handleSfxHit(client, reader, state) {
  if (reader.remaining < 28) return;
  const idSfxHit = reader.i32();
  const magicPower = reader.i32();
  const skillId = reader.u32();
  const attackerId = reader.u32();
  const damageCount = reader.i32();
  const damageAngle = reader.f32();
  const damagePower = reader.f32();

  if (client.consumedSfxHits?.has(idSfxHit)) {
    client.sfxHits?.delete(idSfxHit);
    return;
  }

  if (flushPendingRangeDamage(client, idSfxHit, state)) return;

  const sfx = client.sfxHits?.get(idSfxHit);
  if (sfx && isSfxDamageFlags(sfx.flags)) {
    const magic = (sfx.flags & AF_MAGIC) !== 0;
    const skillMagic = (sfx.flags & AF_MAGICSKILL) !== 0;
    const skillMelee = (sfx.flags & AF_MELEESKILL) !== 0;
    const sfxSkillId = isValidSkillId(skillId) ? skillId : (isValidSkillId(sfx.skillId) ? sfx.skillId : 0);
    const sfxSkill = (skillMagic || skillMelee) && sfxSkillId
      ? { skillId: sfxSkillId, level: clampInt(magicPower, 1, MAX_SKILL_LEVEL) }
      : null;
    const attackType = skillMagic || magic ? PACKET.MAGIC_ATTACK : PACKET.RANGE_ATTACK;
    applyAttackDamage(
      client,
      sfx.targetId,
      sfxSkillId || (magic ? OBJMSG_ATK_MAGIC1 : OBJMSG_ATK_RANGE1),
      attackType,
      sfxSkill ? "skill" : (magic ? "magic-hit" : "range-hit"),
      state,
      magicPower,
      0,
      sfxSkill,
      {
        skipAttackMotion: true,
        idSfxHit,
        countAsManual: true,
        damageFlags: sfxSkill ? (skillMagic ? AF_MAGICSKILL : AF_MELEESKILL) : undefined
      }
    );
    client.sfxHits.delete(idSfxHit);
    client.consumedSfxHits?.add(idSfxHit);
    return;
  }

  if (LOG_COMBAT_EVENTS) {
    console.log(
      `[Cache] SFX_HIT id=${idSfxHit} attacker=${attackerId} magicPower=${magicPower} ` +
      `skill=${skillId} count=${damageCount} angle=${damageAngle.toFixed(2)} power=${damagePower.toFixed(2)}`
    );
  }
}

function handleSfxClear(client, reader) {
  if (reader.remaining < 4) return;
  const idSfxHit = reader.i32();
  client.sfxHits?.delete(idSfxHit);
}

function handleActMsg(client, reader, state) {
  const msg = reader.u32();
  const param1 = reader.i32();
  reader.i32();
  if (msg === OBJMSG_PICKUP) {
    const packetDropId = client.world?.drops?.has(param1) ? param1 : 0;
    const candidates = [packetDropId, client.pendingPickupId].filter((id, index, ids) => (
      id && ids.indexOf(id) === index
    ));
    let picked = false;
    for (const pickupId of candidates) {
      if (attemptPickupDrop(client, pickupId, state, true)) {
        picked = true;
        break;
      }
    }
    if (!picked) {
      const nearest = nearestPickupDrop(client);
      if (nearest) attemptPickupDrop(client, nearest.id, state, true);
    }
  }
  console.log(`[Cache] ACTMSG player=${client.character?.name ?? client.playerId} msg=${msg} param1=${param1}`);
}

export function createCache({ host, state }) {
  startMonsterAi(sharedWorld, state);
  return new FlyffTcpServer({
    name: "Cache",
    host,
    port: PORT.CACHE,
    crcRead: true,
    onPacket(client, payload) {
      const { reader, dpid, type } = readClientHeader(payload);
      if (!NOISY_PACKET_TYPES.has(type)) {
        console.log(`[Cache] packet ${hex32(type)} dpid=${hex32(dpid)} size=${payload.length}`);
      }

      if (type === PACKET.JOIN) {
        const worldId = reader.u32();
        const playerId = reader.u32();
        const authKey = reader.u32();
        const partyId = reader.u32();
        const guildId = reader.u32();
        const warId = reader.u32();
        const multiId = reader.u32();
        const slot = reader.u8();
        const playerName = reader.string(64);
        const account = reader.string(42);
        reader.string(42);

        client.partyId = partyId;
        client.guildId = guildId;
        const entry = state.getAccount(account);
        if (entry.authKey && authKey !== entry.authKey) {
          console.log(
            `[Cache] JOIN rejected account=${account} player=${playerName} ` +
            `auth=${hex32(authKey)} expected=${hex32(entry.authKey)}`
          );
          client.socket.destroy();
          return;
        }
        const character = findCharacter(state, account, playerId, slot);
        if (!character) {
          console.log(`[Cache] JOIN rejected account=${account} player=${playerName} id=${playerId} slot=${slot} reason=missing-character`);
          client.socket.destroy();
          return;
        }
        const closed = state.closeAccountSessions(account, {
          except: client,
          kinds: ["world"],
          reason: "world-rejoin"
        });
        if (closed > 0) console.log(`[Cache] JOIN closed ${closed} existing world session(s) for account=${account}`);
        state.registerSession(account, "world", client, { authKey, playerId: character.id });
        sendJoinWithSnapshot(client, character, playerId, state);
        console.log(
          `[Cache] JOIN account=${account} player=${playerName} id=${playerId} world=${worldId} ` +
          `auth=${hex32(authKey)} party=${partyId} guild=${guildId} war=${warId} multi=${multiId} slot=${slot} addr=${state.publicIp}`
        );
        return;
      }

      if (type === PACKET.PING) {
        const clientTime = reader.u32();
        client.send(new PacketWriter().u32(PACKET.PING).u32(clientTime).build());
        return;
      }

      if (type === PACKET.KEEP_ALIVE) {
        return;
      }

      if (
        type === PACKET.PLAYERMOVED ||
        type === PACKET.PLAYERBEHAVIOR ||
        type === PACKET.PLAYERMOVED2 ||
        type === PACKET.PLAYERBEHAVIOR2 ||
        type === PACKET.PLAYERANGLE
      ) {
        handlePlayerMotion(client, payload, type, state);
        return;
      }

      if (type === PACKET.SNAPSHOT) {
        handleClientSnapshot(client, reader, state);
        return;
      }

      if (type === PACKET.PLAYERCORR) {
        return;
      }

      if (type === PACKET.QUERYGETPOS) {
        return;
      }

      if (type === PACKET.PLAYERSETDESTOBJ) {
        const objid = reader.u32();
        const range = reader.f32();
        stopAutoAttackForNewIntent(client, objid);
        logDestObj(client, objid, range);
        if (client.world) {
          broadcastToWorld(client.world, client, 1, (writer) => {
            writeMoverSetDestObjEntry(writer, client.playerId, objid, range);
          });
        }
        if (client.world?.drops?.has(objid)) {
          schedulePendingPickup(client, objid, state);
          return;
        }
        clearPendingPickup(client);
        if (startAutoAttackFromDestObj(client, objid, state)) return;
        maybeSendNpcDialog(client, objid);
        return;
      }

      if (type === PACKET.SETTARGET) {
        if (reader.remaining >= 5) {
          const objid = reader.u32();
          const clearMode = reader.u8();
          if (clearMode === 2) {
            client.setTargetId = objid && objid !== NULL_ID ? objid : null;
          } else if (clearMode > 0) {
            if (client.setTargetId === objid) client.setTargetId = null;
          }
        }
        return;
      }

      if (type === PACKET.MOVEITEM) {
        handleMoveItem(client, reader, state);
        return;
      }

      if (type === PACKET.DOEQUIP) {
        handleDoEquip(client, reader, state);
        return;
      }

      if (type === PACKET.INC_STAT_LEVEL) {
        handleIncStatLevel(client, reader, state);
        return;
      }

      if (type === PACKET.MODIFY_STATUS) {
        handleModifyStatus(client, reader, state);
        return;
      }

      if (type === PACKET.DOUSESKILLPOINT) {
        handleDoUseSkillPoint(client, reader, state);
        return;
      }

      if (type === PACKET.SEND_TO_SERVER_AP) {
        handleActionPoint(client, reader, state);
        return;
      }

      if (type === PACKET.DOUSEITEM) {
        handleDoUseItem(client, reader, state);
        return;
      }

      if (type === PACKET.OPENBANKWND) {
        handleOpenBankWindow(client, reader);
        return;
      }

      if (type === PACKET.CLOSEBANKWND) {
        client.bankOpen = false;
        client.bankWindowOpen = false;
        return;
      }

      if (type === PACKET.CHANGEBANKPASS) {
        handleChangeBankPass(client, reader, state);
        return;
      }

      if (type === PACKET.CONFIRMBANK) {
        handleConfirmBank(client, reader);
        return;
      }

      if (type === PACKET.GUILD_BANK_WND) {
        sendText(client, "Guild bank services need guild data and are not available yet.");
        return;
      }

      if (type === PACKET.GUILD_BANK_WND_CLOSE) {
        client.guildBankOpen = false;
        return;
      }

      if (type === PACKET.SETLODELIGHT) {
        handleSetLodelight(client, state);
        return;
      }

      if (type === PACKET.USESKILL) {
        handleUseSkill(client, reader, state);
        return;
      }

      if (type === PACKET.NPC_BUFF) {
        handleNpcBuff(client, reader, state);
        return;
      }

      if (type === PACKET.ENDSKILLQUEUE) {
        sendEndSkillQueue(client);
        return;
      }

      if (type === PACKET.SKILLTASKBAR) {
        handleSkillTaskBar(client, reader, state);
        return;
      }

      if (type === PACKET.ADD_APPLET_TASKBAR) {
        handleAddAppletTaskBar(client, reader, state);
        return;
      }

      if (type === PACKET.REMOVE_APPLET_TASKBAR) {
        handleRemoveAppletTaskBar(client, reader, state);
        return;
      }

      if (type === PACKET.ADD_ITEM_TASKBAR) {
        handleAddItemTaskBar(client, reader, state);
        return;
      }

      if (type === PACKET.REMOVE_ITEM_TASKBAR) {
        handleRemoveItemTaskBar(client, reader, state);
        return;
      }

      if (type === PACKET.SFX_ID) {
        handleSfxId(client, reader);
        return;
      }

      if (type === PACKET.SFX_HIT) {
        handleSfxHit(client, reader, state);
        return;
      }

      if (type === PACKET.SFX_CLEAR) {
        handleSfxClear(client, reader);
        return;
      }

      if (type === PACKET.TELESKILL) {
        handleTeleSkill(client, reader, state);
        return;
      }

      if (
        type === PACKET.QUERY_PLAYER_DATA ||
        type === PACKET.CREATEANGEL ||
        type === PACKET.CREATEANGEL_SIGNED
      ) {
        return;
      }

      if (type === PACKET.CHAT) {
        const text = reader.string(1024);
        if (sanitizeChatText(text).startsWith("/")) {
          handleGmCommand(client, text, state);
        } else {
          broadcastChat(client, text);
        }
        return;
      }

      if (type === PACKET.ACTMSG) {
        handleActMsg(client, reader, state);
        return;
      }

      if (
        type === PACKET.MELEE_ATTACK ||
        type === PACKET.MAGIC_ATTACK ||
        type === PACKET.RANGE_ATTACK ||
        type === PACKET.MELEE_ATTACK2
      ) {
        handleMeleeAttack(client, reader, type, state);
        return;
      }

      if (type === PACKET.OPENSHOPWND) {
        handleOpenShopRequest(client, reader);
        return;
      }

      if (type === PACKET.CLOSESHOPWND) {
        client.shopNpcId = null;
        client.openShopItems = null;
        return;
      }

      if (type === PACKET.BUYITEM) {
        handleBuyItem(client, reader, state);
        return;
      }

      if (type === PACKET.SELLITEM) {
        handleSellItem(client, reader, state);
        return;
      }

      if (type === PACKET.TELEPORTER) {
        handleTeleporterRequest(client, reader, state);
        return;
      }

      if (type === PACKET.SCRIPTDLG) {
        const objid = reader.u32();
        const key = reader.string(256);
        const g1 = reader.i32();
        const g2 = reader.i32();
        const g3 = reader.i32();
        const g4 = reader.i32();
        handleNpcScriptDialog(client, objid, key, state);
        console.log(`[Cache] SCRIPTDLG obj=${objid} key=${key || "#init"} globals=${g1},${g2},${g3},${g4}`);
        return;
      }

      if (type === PACKET.MOVERFOCOUS) {
        return;
      }

      console.log(`[Cache] unhandled packet ${hex32(type)} dpid=${hex32(dpid)} size=${payload.length}`);
    },
    onClose(client) {
      removeClientFromWorld(client, state);
    }
  });
}
