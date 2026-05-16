import net from "node:net";

export const HEADER_MARK = 0x5e;
export const HEADERSIZE5 = 5;
export const HEADERSIZE13 = 13;
export const DPID_UNKNOWN = 0xffffffff;

export const PACKET = {
  QUERYTICKCOUNT: 0x0000000b,
  PING: 0x00000014,
  KEEP_ALIVE: 0x00000018,
  CLOSE_EXISTING_CONNECTION: 0x00000016,
  SEND_TO_SERVER_AP: 0x00000f33,
  CACHE_ADDR: 0x000000f2,
  PLAYER_LIST: 0x000000f3,
  CREATE_PLAYER: 0x000000f4,
  DEL_PLAYER: 0x000000f5,
  GETPLAYERLIST: 0x000000f6,
  CERTIFY: 0x000000fc,
  SRVR_LIST: 0x000000fd,
  ERROR: 0x000000fe,
  SNAPSHOT: 0xffffff00,
  PLAYERMOVED: 0xffffff01,
  PLAYERBEHAVIOR: 0xffffff02,
  PLAYERMOVED2: 0xffffff03,
  PLAYERBEHAVIOR2: 0xffffff04,
  PLAYERCORR: 0xffffff05,
  PLAYERSETDESTOBJ: 0xffffff07,
  QUERYGETPOS: 0xffffff08,
  GETPOS: 0xffffff09,
  REMOVE_APPLET_TASKBAR: 0xffffff0a,
  ADD_APPLET_TASKBAR: 0xffffff0b,
  ADD_ITEM_TASKBAR: 0xffffff0c,
  REMOVE_ITEM_TASKBAR: 0xffffff0d,
  SKILLTASKBAR: 0xffffff0e,
  PLAYERANGLE: 0xffffff29,
  JOIN: 0x0000ff00,
  PRE_JOIN: 0x0000ff05,
  CHAT: 0x00ff0000,
  ACTMSG: 0x00ff0001,
  MOVEITEM: 0x00ff0006,
  DOEQUIP: 0x00ff000b,
  DOUSESKILLPOINT: 0x000f0003,
  MELEE_ATTACK: 0x00ff0010,
  MAGIC_ATTACK: 0x00ff0011,
  RANGE_ATTACK: 0x00ff0012,
  MELEE_ATTACK2: 0x00ff0014,
  USESKILL: 0x00ff0020,
  DOUSEITEM: 0x00ff0021,
  SFX_ID: 0x00ff0022,
  SETTARGET: 0x00ff0023,
  SFX_CLEAR: 0x00ff0024,
  TELESKILL: 0x00ff0025,
  SFX_HIT: 0x00ff00d2,
  ENDSKILLQUEUE: 0x00ff00d5,
  INC_STAT_LEVEL: 0x00ff00c4,
  SCRIPTDLG: 0x00ff00b0,
  OPENSHOPWND: 0x00ff00b1,
  CLOSESHOPWND: 0x00ff00b2,
  BUYITEM: 0x00ff00b3,
  SELLITEM: 0x00ff00b4,
  SETLODELIGHT: 0x00ff00c3,
  OPENBANKWND: 0xffffff40,
  CLOSEBANKWND: 0xffffff41,
  CHANGEBANKPASS: 0xffffff47,
  CONFIRMBANK: 0xffffff48,
  GUILD_BANK_WND: 0xf000b020,
  GUILD_BANK_WND_CLOSE: 0xffffff3e,
  TELEPORTER: 0x88100100,
  MODIFY_STATUS: 0xf000f501,
  QUERY_PLAYER_DATA: 0xf000f802,
  NPC_BUFF: 0xf000f813,
  CREATEANGEL: 0x00fff000,
  CREATEANGEL_SIGNED: 0xfffff000,
  MOVERFOCOUS: 0xffffff2d
};

export const ERROR_CODE = {
  DUPLICATE_ACCOUNT: 103,
  ILLEGAL_ACCESS: 104,
  DUPLICATE_SLOT: 105,
  ILLEGAL_VER: 107,
  INVALID_NAME_CHARACTER: 111
};

export const PORT = {
  WORLD_BASE: 3000,
  CERTIFIER: 23000,
  LOGIN: 28000,
  CACHE: 5400
};

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let j = 0; j < 8; j += 1) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = (CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)) >>> 0;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function framePayload(payload) {
  const frame = Buffer.allocUnsafe(HEADERSIZE5 + payload.length);
  frame.writeUInt8(HEADER_MARK, 0);
  frame.writeUInt32LE(payload.length, 1);
  payload.copy(frame, HEADERSIZE5);
  return frame;
}

export function framePayloadCrc(payload, protocolId) {
  const size = Buffer.allocUnsafe(4);
  size.writeUInt32LE(payload.length, 0);
  const frame = Buffer.allocUnsafe(HEADERSIZE13 + payload.length);
  frame.writeUInt8(HEADER_MARK, 0);
  frame.writeUInt32LE((~(crc32(size) ^ protocolId)) >>> 0, 1);
  frame.writeUInt32LE(payload.length, 5);
  frame.writeUInt32LE((~(crc32(payload) ^ protocolId)) >>> 0, 9);
  payload.copy(frame, HEADERSIZE13);
  return frame;
}

export class PacketWriter {
  constructor() {
    this.chunks = [];
  }

  u8(value) {
    const b = Buffer.allocUnsafe(1);
    b.writeUInt8(value & 0xff, 0);
    this.chunks.push(b);
    return this;
  }

  i16(value) {
    const b = Buffer.allocUnsafe(2);
    b.writeInt16LE(value, 0);
    this.chunks.push(b);
    return this;
  }

  u16(value) {
    const b = Buffer.allocUnsafe(2);
    b.writeUInt16LE(value & 0xffff, 0);
    this.chunks.push(b);
    return this;
  }

  i32(value) {
    const b = Buffer.allocUnsafe(4);
    b.writeInt32LE(value | 0, 0);
    this.chunks.push(b);
    return this;
  }

  u32(value) {
    const b = Buffer.allocUnsafe(4);
    b.writeUInt32LE(value >>> 0, 0);
    this.chunks.push(b);
    return this;
  }

  i64(value) {
    const b = Buffer.allocUnsafe(8);
    b.writeBigInt64LE(BigInt(value), 0);
    this.chunks.push(b);
    return this;
  }

  f32(value) {
    const b = Buffer.allocUnsafe(4);
    b.writeFloatLE(value, 0);
    this.chunks.push(b);
    return this;
  }

  vector3(value) {
    return this.f32(value.x).f32(value.y).f32(value.z);
  }

  bytes(value) {
    this.chunks.push(Buffer.from(value));
    return this;
  }

  string(value) {
    const text = Buffer.from(String(value ?? ""), "latin1");
    this.i32(text.length);
    this.chunks.push(text);
    return this;
  }

  build() {
    return Buffer.concat(this.chunks);
  }
}

export class PacketReader {
  constructor(buffer) {
    this.buffer = buffer;
    this.offset = 0;
  }

  get remaining() {
    return this.buffer.length - this.offset;
  }

  ensure(size) {
    if (this.remaining < size) {
      throw new RangeError(`packet underflow: need ${size}, have ${this.remaining}`);
    }
  }

  u8() {
    this.ensure(1);
    const value = this.buffer.readUInt8(this.offset);
    this.offset += 1;
    return value;
  }

  i16() {
    this.ensure(2);
    const value = this.buffer.readInt16LE(this.offset);
    this.offset += 2;
    return value;
  }

  u16() {
    this.ensure(2);
    const value = this.buffer.readUInt16LE(this.offset);
    this.offset += 2;
    return value;
  }

  i32() {
    this.ensure(4);
    const value = this.buffer.readInt32LE(this.offset);
    this.offset += 4;
    return value;
  }

  u32() {
    this.ensure(4);
    const value = this.buffer.readUInt32LE(this.offset);
    this.offset += 4;
    return value;
  }

  f32() {
    this.ensure(4);
    const value = this.buffer.readFloatLE(this.offset);
    this.offset += 4;
    return value;
  }

  vector3() {
    return { x: this.f32(), y: this.f32(), z: this.f32() };
  }

  string(maxBytes = 4096) {
    const length = this.i32();
    if (length < 0 || length > maxBytes) {
      throw new RangeError(`bad string length ${length}`);
    }
    this.ensure(length);
    const value = this.buffer.subarray(this.offset, this.offset + length).toString("latin1");
    this.offset += length;
    return value;
  }

  skip(size) {
    this.ensure(size);
    this.offset += size;
  }
}

export class FlyffTcpServer {
  constructor({ name, host, port, crcRead = false, onPacket, onClose = null }) {
    this.name = name;
    this.host = host;
    this.port = port;
    this.crcRead = crcRead;
    this.onPacket = onPacket;
    this.onClose = onClose;
    this.server = net.createServer((socket) => this.accept(socket));
  }

  start() {
    return new Promise((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(this.port, this.host, () => {
        this.server.off("error", reject);
        console.log(`[${this.name}] listening on ${this.host}:${this.port}`);
        resolve();
      });
    });
  }

  accept(socket) {
    const client = {
      id: `${socket.remoteAddress}:${socket.remotePort}`,
      protocolId: ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1,
      buffer: Buffer.alloc(0),
      socket,
      send: (payload) => socket.write(framePayload(payload))
    };

    console.log(`[${this.name}] connect ${client.id}`);
    if (this.crcRead) {
      const hello = new PacketWriter().u32(0).u32(client.protocolId).build();
      client.send(hello);
    }

    socket.on("data", (chunk) => {
      try {
        this.read(client, chunk);
      } catch (error) {
        console.error(`[${this.name}] packet error from ${client.id}: ${error.message}`);
      }
    });
    socket.on("close", () => {
      try {
        this.onClose?.(client);
      } catch (error) {
        console.error(`[${this.name}] close handler ${client.id}: ${error.message}`);
      }
      console.log(`[${this.name}] close ${client.id}`);
    });
    socket.on("error", (error) => console.error(`[${this.name}] socket ${client.id}: ${error.message}`));
  }

  read(client, chunk) {
    client.buffer = Buffer.concat([client.buffer, chunk]);
    while (client.buffer.length >= HEADERSIZE5) {
      const markAt = client.buffer.indexOf(HEADER_MARK);
      if (markAt < 0) {
        client.buffer = Buffer.alloc(0);
        return;
      }
      if (markAt > 0) {
        client.buffer = client.buffer.subarray(markAt);
      }

      if (this.crcRead) {
        if (client.buffer.length < HEADERSIZE13) return;
        const encodedSizeCrc = client.buffer.readUInt32LE(1);
        const size = client.buffer.readUInt32LE(5);
        const encodedPayloadCrc = client.buffer.readUInt32LE(9);
        if (size > 1024 * 1024) {
          throw new RangeError(`bad payload size ${size}`);
        }
        if (client.buffer.length < HEADERSIZE13 + size) return;
        const payload = client.buffer.subarray(HEADERSIZE13, HEADERSIZE13 + size);
        client.buffer = client.buffer.subarray(HEADERSIZE13 + size);

        const sizeBytes = Buffer.allocUnsafe(4);
        sizeBytes.writeUInt32LE(size, 0);
        const expectedSizeCrc = (~(crc32(sizeBytes) ^ client.protocolId)) >>> 0;
        const expectedPayloadCrc = (~(crc32(payload) ^ client.protocolId)) >>> 0;
        if (encodedSizeCrc !== expectedSizeCrc || encodedPayloadCrc !== expectedPayloadCrc) {
          console.warn(`[${this.name}] CRC mismatch from ${client.id}`);
          continue;
        }
        this.onPacket(client, payload);
      } else {
        const size = client.buffer.readUInt32LE(1);
        if (size > 1024 * 1024) {
          throw new RangeError(`bad payload size ${size}`);
        }
        if (client.buffer.length < HEADERSIZE5 + size) return;
        const payload = client.buffer.subarray(HEADERSIZE5, HEADERSIZE5 + size);
        client.buffer = client.buffer.subarray(HEADERSIZE5 + size);
        this.onPacket(client, payload);
      }
    }
  }
}

export function hex32(value) {
  return `0x${(value >>> 0).toString(16).padStart(8, "0")}`;
}
