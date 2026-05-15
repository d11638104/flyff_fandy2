import { FlyffTcpServer, PACKET, PORT, PacketReader, PacketWriter, hex32 } from "../protocol.js";

function readClientHeader(payload) {
  const reader = new PacketReader(payload);
  const dpid = reader.u32();
  const type = reader.u32();
  return { reader, dpid, type };
}

function sendMinimalJoin(client, playerId) {
  const payload = new PacketWriter()
    .u32(PACKET.JOIN)
    .u32(playerId)
    .i16(0)
    .build();
  client.send(payload);
}

export function createWorld({ host, state, key = 101 }) {
  return new FlyffTcpServer({
    name: "World",
    host,
    port: PORT.WORLD_BASE + key,
    crcRead: true,
    onPacket(client, payload) {
      const { reader, dpid, type } = readClientHeader(payload);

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
        const entry = state.getAccount(account);
        if (entry.authKey && authKey !== entry.authKey) {
          console.log(
            `[World] JOIN rejected account=${account} player=${playerName} ` +
            `auth=${hex32(authKey)} expected=${hex32(entry.authKey)}`
          );
          client.socket.destroy();
          return;
        }
        const character = entry.characters.find((item) => item.id === playerId);
        if (!character) {
          console.log(`[World] JOIN rejected account=${account} player=${playerName} id=${playerId} reason=missing-character`);
          client.socket.destroy();
          return;
        }
        state.registerSession(account, "world-entry", client, { authKey, playerId });
        sendMinimalJoin(client, playerId);
        console.log(
          `[World] JOIN dpid=${hex32(dpid)} account=${account} player=${playerName} id=${playerId} world=${worldId} ` +
          `auth=${hex32(authKey)} party=${partyId} guild=${guildId} war=${warId} multi=${multiId} slot=${slot} addr=${state.publicIp}`
        );
        return;
      }

      if (type === PACKET.KEEP_ALIVE) {
        return;
      }

      if (type === PACKET.PING) {
        const clientTime = reader.u32();
        client.send(new PacketWriter().u32(PACKET.PING).u32(clientTime).build());
        return;
      }

      console.log(`[World] unhandled packet ${hex32(type)} dpid=${hex32(dpid)} size=${payload.length}`);
    },
    onClose(client) {
      state.unregisterSession(client);
    }
  });
}
