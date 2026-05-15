import fs from "node:fs";
import path from "node:path";

const WORLD_MADRIGAL = 1;
const MI_MALE = 11;
const MI_FEMALE = 12;
const SEX_FEMALE = 1;
const NULL_ID = 0xffffffff;
const MAX_SKILL_JOB = 45;
const MAX_SKILL_LEVEL = 20;
const DEFAULT_VAGRANT_SKILLS = [1, 2, 3];

const EQUIP = {
  WOODEN_SWORD: 21,
  MALE_VAGRANT_SUIT: 502,
  FEMALE_VAGRANT_SUIT: 504,
  MALE_VAGRANT_GAUNTLET: 506,
  FEMALE_VAGRANT_GAUNTLET: 508,
  MALE_VAGRANT_BOOTS: 510,
  FEMALE_VAGRANT_BOOTS: 512
};

function defaultEquipment(sex) {
  if (sex === SEX_FEMALE) {
    return [
      EQUIP.FEMALE_VAGRANT_SUIT,
      EQUIP.FEMALE_VAGRANT_GAUNTLET,
      EQUIP.FEMALE_VAGRANT_BOOTS,
      EQUIP.WOODEN_SWORD
    ];
  }

  return [
    EQUIP.MALE_VAGRANT_SUIT,
    EQUIP.MALE_VAGRANT_GAUNTLET,
    EQUIP.MALE_VAGRANT_BOOTS,
    EQUIP.WOODEN_SWORD
  ];
}

function normalizeNumber(character, key, fallback) {
  if (Number.isFinite(character[key])) return false;
  character[key] = fallback;
  return true;
}

function spentStatPoints(character) {
  return Math.max(0, (character.str ?? 15) - 15)
    + Math.max(0, (character.sta ?? 15) - 15)
    + Math.max(0, (character.dex ?? 15) - 15)
    + Math.max(0, (character.int ?? 15) - 15);
}

function normalizeSkillEntry(entry, fallbackSkill = NULL_ID) {
  let skill = fallbackSkill;
  let level = 0;
  if (typeof entry === "number") {
    skill = entry;
  } else if (entry && typeof entry === "object") {
    skill = entry.skill ?? entry.dwSkill ?? entry.id ?? fallbackSkill;
    level = entry.level ?? entry.dwLevel ?? 0;
  }

  skill = Number.isFinite(skill) ? Math.trunc(skill) : fallbackSkill;
  level = Number.isFinite(level) ? Math.trunc(level) : 0;
  if (skill <= 0 || skill === NULL_ID) return { skill: NULL_ID, level: 0 };
  return { skill, level: Math.max(0, Math.min(MAX_SKILL_LEVEL, level)) };
}

function defaultSkillSlots() {
  return Array.from({ length: MAX_SKILL_JOB }, (_, index) => ({
    skill: DEFAULT_VAGRANT_SKILLS[index] ?? NULL_ID,
    level: 0
  }));
}

function normalizeSkills(character) {
  const raw = Array.isArray(character.skills) ? character.skills : [];
  const hasAnySkill = raw.some((entry) => normalizeSkillEntry(entry).skill !== NULL_ID);
  const next = [];
  let changed = !Array.isArray(character.skills) || character.skills.length !== MAX_SKILL_JOB;

  for (let i = 0; i < MAX_SKILL_JOB; i += 1) {
    const fallbackSkill = hasAnySkill ? NULL_ID : (DEFAULT_VAGRANT_SKILLS[i] ?? NULL_ID);
    const slot = normalizeSkillEntry(raw[i], fallbackSkill);
    next.push(slot);
    const current = raw[i];
    if (!current || current.skill !== slot.skill || current.level !== slot.level) changed = true;
  }

  if (changed) character.skills = next;
  return changed;
}

function normalizeCharacter(character) {
  let changed = false;
  if (!Array.isArray(character.equipment)) {
    character.equipment = defaultEquipment(character.sex);
    changed = true;
  }
  if (!Array.isArray(character.inventory)) {
    character.inventory = [];
    changed = true;
  }
  if (!character.quests || typeof character.quests !== "object" || Array.isArray(character.quests)) {
    character.quests = {};
    changed = true;
  }
  changed = normalizeNumber(character, "level", 1) || changed;
  changed = normalizeNumber(character, "exp", 0) || changed;
  changed = normalizeNumber(character, "gold", 0) || changed;
  changed = normalizeNumber(character, "skillLevel", 0) || changed;
  changed = normalizeNumber(character, "skillPoint", 0) || changed;
  changed = normalizeSkills(character) || changed;
  changed = normalizeNumber(character, "remainGP", 0) || changed;
  if (character.remainGP === 0 && character.level > 1 && spentStatPoints(character) === 0) {
    character.remainGP = (character.level - 1) * 2;
    changed = true;
  }
  changed = normalizeNumber(character, "deathExp", 0) || changed;
  changed = normalizeNumber(character, "deathLevel", 1) || changed;
  return changed;
}

export class GameState {
  constructor({ publicIp, dataPath }) {
    this.publicIp = publicIp;
    this.accounts = new Map();
    this.accountSessions = new Map();
    this.characterSessions = new Map();
    this.nextPlayerId = 1000001;
    this.dataPath = dataPath;
    this.load();
  }

  load() {
    if (!this.dataPath || !fs.existsSync(this.dataPath)) return;
    const data = JSON.parse(fs.readFileSync(this.dataPath, "utf8"));
    this.nextPlayerId = data.nextPlayerId || this.nextPlayerId;
    let changed = false;
    for (const account of data.accounts || []) {
      const characters = account.characters || [];
      for (const character of characters) {
        changed = normalizeCharacter(character) || changed;
      }
      this.accounts.set(account.name, {
        name: account.name,
        authKey: 0,
        characters
      });
    }
    if (changed) this.save();
  }

  save() {
    if (!this.dataPath) return;
    fs.mkdirSync(path.dirname(this.dataPath), { recursive: true });
    const data = {
      nextPlayerId: this.nextPlayerId,
      accounts: [...this.accounts.values()].map((account) => ({
        name: account.name,
        characters: account.characters
      }))
    };
    fs.writeFileSync(this.dataPath, JSON.stringify(data, null, 2));
  }

  accountName(account) {
    return String(account || "guest").trim().toLowerCase() || "guest";
  }

  getAccount(account) {
    const key = this.accountName(account);
    if (!this.accounts.has(key)) {
      this.accounts.set(key, {
        name: key,
        authKey: 0,
        characters: []
      });
    }
    return this.accounts.get(key);
  }

  registerSession(account, kind, client, extra = {}) {
    if (!client) return null;
    this.unregisterSession(client);

    const key = this.accountName(account);
    client.sessionAccount = key;
    client.sessionKind = kind;
    client.sessionAuthKey = Number.isFinite(extra.authKey) ? extra.authKey >>> 0 : client.sessionAuthKey;
    client.sessionPlayerId = Number.isFinite(extra.playerId) ? Math.trunc(extra.playerId) : client.sessionPlayerId;

    if (!this.accountSessions.has(key)) this.accountSessions.set(key, new Set());
    this.accountSessions.get(key).add(client);

    if (Number.isFinite(client.sessionPlayerId)) {
      this.characterSessions.set(client.sessionPlayerId, client);
    }
    return key;
  }

  unregisterSession(client) {
    if (!client) return;

    const account = client.sessionAccount;
    if (account && this.accountSessions.has(account)) {
      const sessions = this.accountSessions.get(account);
      sessions.delete(client);
      if (sessions.size === 0) this.accountSessions.delete(account);
    }

    const playerId = client.sessionPlayerId;
    if (Number.isFinite(playerId) && this.characterSessions.get(playerId) === client) {
      this.characterSessions.delete(playerId);
    }

    delete client.sessionAccount;
    delete client.sessionKind;
    delete client.sessionAuthKey;
    delete client.sessionPlayerId;
  }

  accountSessionClients(account, { except = null, kinds = null } = {}) {
    const sessions = this.accountSessions.get(this.accountName(account));
    if (!sessions) return [];
    const allowedKinds = kinds ? new Set(kinds) : null;
    return [...sessions].filter((client) => (
      client !== except
      && (!allowedKinds || allowedKinds.has(client.sessionKind))
      && !client.socket?.destroyed
    ));
  }

  hasAccountSession(account, options = {}) {
    return this.accountSessionClients(account, options).length > 0;
  }

  closeAccountSessions(account, { except = null, kinds = null, reason = "close-existing" } = {}) {
    const clients = this.accountSessionClients(account, { except, kinds });
    for (const client of clients) {
      client.closeReason = reason;
      client.socket?.destroy();
    }
    return clients.length;
  }

  characterSession(playerId) {
    return this.characterSessions.get(playerId) ?? null;
  }

  issueAuth(account) {
    const entry = this.getAccount(account);
    entry.authKey = ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
    return entry.authKey;
  }

  characterNameExists(name) {
    const key = String(name || "").trim().toLowerCase();
    if (!key) return false;
    for (const account of this.accounts.values()) {
      if (account.characters.some((character) => String(character.name).toLowerCase() === key)) {
        return true;
      }
    }
    return false;
  }

  createCharacter(account, data) {
    const entry = this.getAccount(account);
    if (this.characterNameExists(data.name)) {
      return { ok: false, reason: "name-exists" };
    }
    const usedSlot = entry.characters.some((character) => character.slot === data.slot);
    if (usedSlot || data.slot < 0 || data.slot > 2) {
      return { ok: false, reason: "slot-exists" };
    }

    const character = {
      id: this.nextPlayerId++,
      slot: data.slot,
      block: 1,
      worldId: WORLD_MADRIGAL,
      index: data.sex === SEX_FEMALE ? MI_FEMALE : MI_MALE,
      name: data.name,
      pos: { x: 6971.984, y: 99.8, z: 3336.884 },
      partyId: 0,
      guildId: 0,
      warId: 0,
      skinSet: data.skinSet,
      hairMesh: data.hairMesh,
      hairColor: data.hairColor,
      headMesh: data.headMesh,
      sex: data.sex,
      job: data.job,
      level: 1,
      exp: 0,
      gold: 0,
      skillLevel: 0,
      skillPoint: 0,
      skills: defaultSkillSlots(),
      remainGP: 0,
      deathExp: 0,
      deathLevel: 1,
      str: 15,
      sta: 15,
      dex: 15,
      int: 15,
      mode: 0,
      inventory: [],
      quests: {},
      equipment: Array.isArray(data.equipment) ? data.equipment : defaultEquipment(data.sex)
    };
    entry.characters.push(character);
    entry.characters.sort((a, b) => a.slot - b.slot);
    this.save();
    return { ok: true, character };
  }

  ensureDefaultCharacter(account) {
    const entry = this.getAccount(account);
    if (entry.characters.length > 0) return null;
    const nameBase = this.accountName(account).replace(/[^a-z0-9]/gi, "").slice(0, 8) || "player";
    return this.createCharacter(account, {
      slot: 0,
      name: `${nameBase}01`,
      skinSet: 0,
      hairMesh: 0,
      hairColor: 0xffffffff,
      sex: 0,
      job: 0,
      headMesh: 0
    }).character;
  }
}
