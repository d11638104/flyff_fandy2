import { ERROR_CODE, FlyffTcpServer, PACKET, PORT, PacketReader, PacketWriter, hex32 } from "../protocol.js";

function writeServerEntry(writer, { parent, id, name, addr, adult, count, enabled, max }) {
  writer.u32(parent >>> 0);
  writer.u32(id >>> 0);
  writer.string(name);
  writer.string(addr);
  writer.i32(adult ? 1 : 0);
  writer.i32(count);
  writer.i32(enabled ? 1 : 0);
  writer.i32(max);
}

function sendServerList(client, state, account, authKey) {
  const writer = new PacketWriter()
    .u32(PACKET.SRVR_LIST)
    .u32(authKey)
    .u8(1)
    .string(account)
    .u32(2);

  writeServerEntry(writer, {
    parent: 0xffffffff,
    id: 1,
    name: "FlyFF",
    addr: state.publicIp,
    adult: false,
    count: 0,
    enabled: true,
    max: 500
  });
  writeServerEntry(writer, {
    parent: 1,
    id: 1,
    name: "Channel 1",
    addr: state.publicIp,
    adult: true,
    count: 0,
    enabled: true,
    max: 500
  });

  client.send(writer.build());
  console.log(`[Certifier] certified account=${account} auth=${hex32(authKey)} addr=${state.publicIp}`);
}

function sendError(client, code) {
  client.send(new PacketWriter().u32(PACKET.ERROR).i32(code).build());
}

export function createCertifier({ host, state }) {
  return new FlyffTcpServer({
    name: "Certifier",
    host,
    port: PORT.CERTIFIER,
    crcRead: true,
    onPacket(client, payload) {
      const reader = new PacketReader(payload);
      const type = reader.u32();

      if (type === PACKET.CERTIFY) {
        const version = reader.string(32);
        const firstString = reader.string(255);
        const hasResourceVersion = reader.remaining > 16 * 42;
        const resourceVersion = hasResourceVersion ? firstString : "";
        const account = hasResourceVersion ? reader.string(42) : firstString;
        if (state.hasAccountSession(account, { except: client, kinds: ["login", "world-entry", "world"] })) {
          client.pendingCloseAccount = state.accountName(account);
          sendError(client, ERROR_CODE.DUPLICATE_ACCOUNT);
          console.log(`[Certifier] duplicate account=${account}; waiting for close-existing request`);
          return;
        }
        const authKey = state.issueAuth(account);
        state.registerSession(account, "certifier", client, { authKey });
        sendServerList(client, state, account, authKey);
        console.log(`[Certifier] version=${version} resource=${resourceVersion || "<none>"} encryptedPasswordBytes=${reader.remaining}`);
        return;
      }

      if (type === PACKET.CLOSE_EXISTING_CONNECTION) {
        const account = reader.string(42);
        reader.string(42);
        const closed = state.closeAccountSessions(account, {
          except: client,
          kinds: ["login", "world-entry", "world"],
          reason: "close-existing"
        });
        client.pendingCloseAccount = state.accountName(account);
        console.log(`[Certifier] CLOSE_EXISTING account=${account} closed=${closed}`);
        return;
      }

      if (type === PACKET.KEEP_ALIVE) {
        return;
      }

      console.log(`[Certifier] unhandled packet ${hex32(type)} size=${payload.length}`);
    },
    onClose(client) {
      state.unregisterSession(client);
    }
  });
}
