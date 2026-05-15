import { ERROR_CODE, FlyffTcpServer, PACKET, PORT, PacketReader, PacketWriter, hex32 } from "../protocol.js";

function sendCacheAddr(client, state) {
  const payload = new PacketWriter()
    .u32(PACKET.CACHE_ADDR)
    .string(state.publicIp)
    .build();
  client.send(payload);
}

function writeCharacter(writer, character) {
  writer.i32(character.slot);
  writer.i32(character.block);
  writer.u32(character.worldId);
  writer.u32(character.index);
  writer.string(character.name);
  writer.vector3(character.pos);
  writer.u32(character.id);
  writer.u32(character.partyId);
  writer.u32(character.guildId);
  writer.u32(character.warId);
  writer.u32(character.skinSet);
  writer.u32(character.hairMesh);
  writer.u32(character.hairColor);
  writer.u32(character.headMesh);
  writer.u8(character.sex);
  writer.i32(character.job);
  writer.i32(character.level);
  writer.u32(0);
  writer.i32(character.str);
  writer.i32(character.sta);
  writer.i32(character.dex);
  writer.i32(character.int);
  writer.u32(character.mode);
  writer.i32(character.equipment.length);
  for (const entry of character.equipment) {
    const itemId = typeof entry === "number" ? entry : Number(entry?.itemId ?? entry?.id ?? 0);
    writer.u32(Number.isFinite(itemId) ? itemId : 0);
  }
}

function sendPlayerList(client, state, account, authKey) {
  const entry = state.getAccount(account);
  const writer = new PacketWriter()
    .u32(PACKET.PLAYER_LIST)
    .u32(authKey)
    .i32(entry.characters.length);

  for (const character of entry.characters) {
    writeCharacter(writer, character);
  }
  writer.i32(0);
  client.send(writer.build());
  console.log(`[Login] sent ${entry.characters.length} character(s) for ${account}`);
}

function sendQueryTickCount(client, clientTime) {
  const tick = BigInt(Date.now()) * 10000n;
  const payload = new PacketWriter()
    .u32(PACKET.QUERYTICKCOUNT)
    .u32(clientTime)
    .i64(tick)
    .build();
  client.send(payload);
}

function sendError(client, code) {
  const payload = new PacketWriter()
    .u32(PACKET.ERROR)
    .i32(code)
    .build();
  client.send(payload);
}

function readClientHeader(payload) {
  const reader = new PacketReader(payload);
  const dpid = reader.u32();
  const type = reader.u32();
  return { reader, dpid, type };
}

export function createLogin({ host, state }) {
  return new FlyffTcpServer({
    name: "Login",
    host,
    port: PORT.LOGIN,
    crcRead: true,
    onPacket(client, payload) {
      const { reader, dpid, type } = readClientHeader(payload);
      console.log(`[Login] packet ${hex32(type)} dpid=${hex32(dpid)} size=${payload.length}`);

      if (type === PACKET.QUERYTICKCOUNT) {
        const clientTime = reader.u32();
        sendQueryTickCount(client, clientTime);
        return;
      }

      if (type === PACKET.PING) {
        const clientTime = reader.u32();
        client.send(new PacketWriter().u32(PACKET.PING).u32(clientTime).build());
        return;
      }

      if (type === PACKET.GETPLAYERLIST) {
        const version = reader.string(32);
        const authKey = reader.u32();
        const account = reader.string(42);
        reader.string(42);
        const serverId = reader.u32();
        const entry = state.getAccount(account);
        if (entry.authKey && authKey !== entry.authKey) {
          sendError(client, ERROR_CODE.ILLEGAL_ACCESS);
          console.log(
            `[Login] GETPLAYERLIST rejected account=${account} auth=${hex32(authKey)} ` +
            `expected=${hex32(entry.authKey)}`
          );
          client.socket.destroy();
          return;
        }
        if (state.hasAccountSession(account, { except: client, kinds: ["login", "world-entry", "world"] })) {
          sendError(client, ERROR_CODE.DUPLICATE_ACCOUNT);
          console.log(`[Login] GETPLAYERLIST duplicate account=${account}`);
          return;
        }
        if (!entry.authKey) entry.authKey = authKey;
        state.registerSession(account, "login", client, { authKey });
        if (state.autoCharacter) {
          const character = state.ensureDefaultCharacter(account);
          if (character) {
            console.log(`[Login] auto-created character account=${account} name=${character.name}`);
          }
        }

        sendCacheAddr(client, state);
        sendPlayerList(client, state, account, authKey);
        console.log(`[Login] GETPLAYERLIST dpid=${hex32(dpid)} account=${account} version=${version} server=${serverId}`);
        return;
      }

      if (type === PACKET.CREATE_PLAYER) {
        const account = reader.string(42);
        reader.string(42);
        const slot = reader.u8();
        const name = reader.string(64);
        reader.u8();
        reader.u8();
        const skinSet = reader.u8();
        const hairMesh = reader.u8();
        const hairColor = reader.u32();
        const sex = reader.u8();
        const job = reader.u8();
        const headMesh = reader.u8();
        if (reader.remaining >= 8) {
          reader.i32();
        }
        const authKey = reader.remaining >= 4 ? reader.u32() : state.getAccount(account).authKey;

        const result = state.createCharacter(account, {
          slot,
          name,
          skinSet,
          hairMesh,
          hairColor,
          sex,
          job,
          headMesh
        });
        if (!result.ok) {
          sendError(client, result.reason === "slot-exists" ? ERROR_CODE.DUPLICATE_SLOT : ERROR_CODE.INVALID_NAME_CHARACTER);
          console.log(`[Login] CREATE_PLAYER rejected account=${account} name=${name} reason=${result.reason}`);
          return;
        }

        sendPlayerList(client, state, account, authKey);
        console.log(`[Login] CREATE_PLAYER account=${account} slot=${slot} name=${name}`);
        return;
      }

      if (type === PACKET.PRE_JOIN) {
        const account = reader.string(42);
        const playerId = reader.u32();
        const playerName = reader.string(64);
        if (client.sessionAccount !== state.accountName(account)) {
          sendError(client, ERROR_CODE.ILLEGAL_ACCESS);
          console.log(`[Login] PRE_JOIN rejected account=${account} player=${playerName} reason=session-account-mismatch`);
          client.socket.destroy();
          return;
        }
        const character = state.getAccount(account).characters.find((entry) => entry.id === playerId);
        if (!character) {
          sendError(client, ERROR_CODE.ILLEGAL_ACCESS);
          console.log(`[Login] PRE_JOIN rejected account=${account} player=${playerName} id=${playerId} reason=missing-character`);
          return;
        }
        client.send(new PacketWriter().u32(PACKET.PRE_JOIN).build());
        state.registerSession(account, "login", client, { authKey: client.sessionAuthKey, playerId });
        console.log(`[Login] PRE_JOIN account=${account} player=${playerName} id=${playerId}`);
        return;
      }

      console.log(`[Login] unhandled packet ${hex32(type)} dpid=${hex32(dpid)} size=${payload.length}`);
    },
    onClose(client) {
      state.unregisterSession(client);
    }
  });
}
