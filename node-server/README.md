# FlyFF Fandy Node 服务端

这里是 FlyFF Fandy2 的 Node.js 服务端重写层，用来替代原始 SQL Server 服务链中的登录、选角、世界入口和基础游戏逻辑。

当前目标不是一次性完整复刻，而是按真实客户端能玩的顺序，一步一步把系统补齐。所有玩法修复都必须先查原始 `Source` 源码，再在 Node 服务中复现协议和状态。

## 已实现服务

- Certifier：`23000`
- LoginServer：`28000`
- WorldServer 入口：`3101`，对应 `3000 + WorldServer.ini Key 101`
- Cache/World 游戏连接：`5400`
- 客户端 CRC / protocol-id 握手
- 账号认证、角色列表、创建角色、进入世界
- 多账号局域网同图可见、移动同步、装备外观同步
- JSON 存档：`node-server/data/state.json`

不需要安装 SQL Server，也不需要额外 npm 包。

## 启动

```powershell
cd D:\fandy\flyff_fandy2\node-server
node .\src\index.js
```

如果需要指定局域网 IP：

```powershell
$env:FLYFF_PUBLIC_IP="192.168.1.50"
node .\src\index.js
```

客户端启动：

```powershell
cd D:\fandy\flyff_fandy2\Resource
.\Neuz.exe 192.168.1.50
```

本机测试：

```powershell
cd D:\fandy\flyff_fandy2\Resource
.\Neuz.exe 127.0.0.1
```

## 路线图 / 进度

规则：每个玩法修复都先查原始 `Source` 实现，再镜像到 Node 服务。真实 FlyFF 客户端是测试准绳。

### P0 多账号登录和会话正确性

状态：进行中。服务端会话层已实现，真实双客户端回归仍需继续。

- [x] 为 certifier、login、world-entry、cache/world gameplay 增加运行时账号会话。
- [x] 对齐源码重复账号流程：发送重复账号错误，接收关闭旧连接包，然后关闭旧 login/world 会话。
- [x] 登录、世界入口、cache join 前校验 auth key。
- [x] 校验请求角色属于当前账号，禁止静默进入其他角色。
- [x] 断线时释放账号、角色、世界对象、可见性、自动攻击、运行时 buff 状态。
- [x] 防止同一角色出现两个活跃世界会话。
- [x] 保持不同账号的角色 ID、背包、装备、血蓝体、buff、位置互相隔离。
- [ ] 真实双客户端验证：不同账号进入同一地图。
- [ ] 真实双客户端验证：同账号重复登录弹窗和关闭旧连接。

实现记录，2026-05-15：

- `src/state.js` 负责运行时会话追踪和关闭旧连接辅助逻辑。
- `src/protocol.js` 增加真实客户端用到的 `PACKETTYPE_CLOSE_EXISTING_CONNECTION` 和登录错误码。
- `src/services/certifier.js` 对齐源码重复账号弹窗路径。
- `src/services/login.js`、`src/services/world.js`、`src/services/cache.js` 在进入角色前校验账号、auth key 和角色归属。

源码参考：

- `Source/LOGINSERVER/DPLoginSrvr.cpp`
- `Source/LOGINSERVER/DPCoreClient.cpp`
- `Source/CORESERVER/dploginsrvr.cpp`
- `Source/CORESERVER/DPCacheSrvr.cpp`
- `Source/CACHESERVER/Player.cpp`
- `Source/WORLDSERVER/DPSrvr.cpp`
- `Source/WORLDSERVER/User.cpp`

### P1 NPC 细节

状态：进行中，已开始按 `character.inc` 补 NPC 元数据。

- [x] 从 `character.inc` 读取 NPC `SetName`、`SetImage`、`AddMenu`、`AddVendorSlot`、`m_nStructure`、`m_szDialog` 元数据。
- [x] 从 `character.inc` 读取 `MMI_TELEPORTER` / `AddTeleport`，并处理真实客户端 `PACKETTYPE_TELEPORTER`。
- [ ] 检查帕里、晨光、达肯 NPC 的模型、位置、朝向、名字、功能。
- [ ] 对齐商店物品、价格、职业限制、购买保存逻辑。
- [ ] 用正式脚本/对话替换临时 txt 介绍。
- [ ] 回归 Buff Pang、一转 NPC、二转 NPC、传送 NPC、食品店、魔法店、武器店、防具店。

实现记录，2026-05-15：

- `src/services/cache.js` 的 NPC 对话现在使用源码里的 `SetName` 显示名、`AddMenu` 菜单类型和 `m_nStructure` 商店类型生成基础按钮。
- `src/protocol.js` 和 `src/services/cache.js` 已接入源码 `PACKETTYPE_TELEPORTER`，传送目标来自 NPC 的 `AddTeleport(x, z)`。
- `Resource/World/WdMadrigal/WdMadrigal.dyo` 已确认包含帕里和晨光核心商店 NPC；服务端优先使用 DYO 的真实模型、坐标、朝向，手工补点只用于资源缺失对象。
- 当前资源包没有找到 `MaFl_*.txt` / `MaSa_*.txt` / `MaDa_*.txt` 对话脚本文本文件，后续需要继续确认是否在缺失的 WorldDialog/Dialog 资源包里。

计划源码参考：

- `Resource/character.inc`
- `Resource/character.txt.txt`
- `Resource/propMover.txt`
- `Resource/defineObj.h`
- `Source/WORLDSERVER/DPSrvr.cpp`
- `Source/WORLDSERVER/User.cpp`
- `Source/_Interface/WndDialog.cpp`
- `Source/_Interface/WndShop.cpp`

### P2 战斗和技能

状态：进行中。部分源码对齐修复已经完成。

- [ ] 检查普通攻击：近战、弓、悠悠、杖、法杖。
- [ ] 检查 action slot 顺序、动画、伤害时机、冷却、资源消耗、中断。
- [x] 按源码限制技能武器需求：释放前检查 `dwLinkKind` / `dwItemKind3` 和 `dwHanded`。
- [x] 按源码限制技能弹药需求：弓类技能检查 `dwLinkKindBullet` / `PARTS_BULLET`。
- [ ] 检查攻击技能、buff、自身 buff、AOE、直线技能、魔法释放。
- [ ] 检查怪物反击、仇恨、脱战、死亡、掉落、刷新。

实现记录，2026-05-15：

- `src/services/cache.js` 已对齐 `Source/_Common/MoverSkill.cpp` 里的 `CMover::DoUseSkill` 武器限制。
- `src/services/cache.js` 已补上 `CMover::IsBullet` / `dwLinkKindBullet` 弹药检查。

### P3 NPC 和怪物 AI

状态：排队。

- [ ] 对齐源码里的巡逻、追击、回家、卡住处理、待机行为。
- [ ] 按资源和源码区分静态 NPC、guard、动态怪物。
- [ ] 调整怪物密度、出生半径、刷新时间、世界可见范围。

### P4 传送和飞行回归

状态：排队。

- [ ] 检查 Blinkwing / magic wing 目的地、费用、状态清理、跨城镇表现。
- [ ] 检查飞行器装备、使用、起飞、降落、移动限制、保存。
- [ ] 检查传送和飞行后的世界对象重新加载。

### P5 持久化

状态：进行中。

- [ ] 保存背包、装备、箭矢、金币、技能点、属性点、血蓝体、buff、位置。
- [x] 保存底部快捷栏：applet 槽、item 槽、聊天快捷、action slot 队列、AP。
- [ ] 避免并发 JSON 写入覆盖其他账号或角色。
- [ ] 核心系统稳定前继续使用 JSON，之后再考虑 SQLite。

实现记录，2026-05-15：

- `src/services/cache.js` 已处理 `PACKETTYPE_ADD/REMOVEAPPLETTASKBAR`、`PACKETTYPE_ADD/REMOVEITEMTASKBAR`，并按源码 `CUserTaskBar::Serialize` 写回 `SNAPSHOTTYPE_TASKBAR`。
