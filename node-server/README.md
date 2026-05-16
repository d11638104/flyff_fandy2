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

状态：功能闭环基本完成。正式 NPC 对话文本资源暂缺，按当前计划先绕开。

- [x] 从 `character.inc` 读取 NPC `SetName`、`SetImage`、`AddMenu`、`AddVendorSlot`、`m_nStructure`、`m_szDialog` 元数据。
- [x] 从 `character.inc` 读取 `MMI_TELEPORTER` / `AddTeleport`，并处理真实客户端 `PACKETTYPE_TELEPORTER`。
- [x] 检查帕里、晨光、达肯 NPC 的模型、位置、朝向、名字、功能。
- [x] 对齐商店物品、价格、职业限制、购买保存逻辑。
- [ ] 用正式脚本/对话替换临时 txt 介绍。当前资源包没有对应 `MaFl_*.txt` / `MaSa_*.txt` / `MaDa_*.txt`，先按要求绕开。
- [x] 回归 Buff Pang、一转 NPC、二转 NPC、传送 NPC、食品店、魔法店、武器店、防具店的基础功能。

实现记录，2026-05-15：

- `src/services/cache.js` 的 NPC 对话现在使用源码里的 `SetName` 显示名、`AddMenu` 菜单类型和 `m_nStructure` 商店类型生成基础按钮。
- `src/protocol.js` 和 `src/services/cache.js` 已接入源码 `PACKETTYPE_TELEPORTER`，传送目标来自 NPC 的 `AddTeleport(x, z)`。
- `Resource/World/WdMadrigal/WdMadrigal.dyo` 已确认包含帕里和晨光核心商店 NPC；服务端优先使用 DYO 的真实模型、坐标、朝向，手工补点只用于资源缺失对象。
- 当前资源包没有找到 `MaFl_*.txt` / `MaSa_*.txt` / `MaDa_*.txt` 对话脚本文本文件，后续需要继续确认是否在缺失的 WorldDialog/Dialog 资源包里。

实现记录，2026-05-16：

- `src/services/cache.js` 补齐 `AddVendorItemLang` 解析，商店生成逻辑继续对齐源码 `CMover::GenerateVendorItem`。
- `src/protocol.js` / `src/services/cache.js` 接入银行相关源码包：`PACKETTYPE_OPENBANKWND`、`PACKETTYPE_CLOSEBANKWND`、`PACKETTYPE_CHANGEBANKPASS`、`PACKETTYPE_CONFIRMBANK`。
- 银行 NPC 现在按源码密码流程打开：首次默认 `0000`，先设置 4 位密码，再确认后打开银行窗口。
- 接入 `PACKETTYPE_SETLODELIGHT`，Lodelight NPC 可以保存角色当前复活标记位置。
- NPC 对话按钮补充 `Bank`、`Guild Bank`、`Set Lodelight` 和命名后的传送目标，避免只看到临时说明文本。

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

状态：进行中。普通攻击第一轮实机回归先按通过收口，当前继续补技能冷却、资源消耗和 action slot 的源码规则。

- [x] 检查普通攻击：近战、弓、悠悠、杖、法杖。
- [x] 按源码接入魔杖普通攻击：`PACKETTYPE_MAGIC_ATTACK`、`SNAPSHOTTYPE_MAGIC_ATTACK`、`OBJMSG_ATK_MAGIC1` 和 `m_qMagicAtkMsg` 的魔法/弓箭分支。
- [ ] 检查 action slot 顺序、动画、伤害时机、冷却、资源消耗、中断。已开始接入 `dwComboSkillTime`、`dwCooldown`、`dwReqMp`、`dwReqFp`，并按源码 `SetNextSkill()` 扣除 Action Point。
- [x] 按源码限制技能武器需求：释放前检查 `dwLinkKind` / `dwItemKind3` 和 `dwHanded`。
- [x] 按源码限制并消耗技能弹药：弓类技能检查 `dwLinkKindBullet` / `PARTS_BULLET`，释放成功后 `ArrowDown(1)`。
- [ ] 检查攻击技能、buff、自身 buff、AOE、直线技能、魔法释放。
- [ ] 按职业验证技能链路：Vagrant、Mercenary、Acrobat、Assist、Magician、一转后 Knight/Blade、Jester/Ranger、Ringmaster/Billposter、Psykeeper/Elementor。源码/资源分类核查已完成，仍要继续实机逐职业回归。
- [ ] 检查怪物反击、仇恨、脱战、死亡、掉落、刷新。
- [x] 增加测试专用装备资源：真实客户端会先做职业链校验，测试角色不再依赖服务端 `equipmentTestBypass` 字段。

实现记录，2026-05-15：

- `src/services/cache.js` 已对齐 `Source/_Common/MoverSkill.cpp` 里的 `CMover::DoUseSkill` 武器限制。
- `src/services/cache.js` 已补上 `CMover::IsBullet` / `dwLinkKindBullet` 弹药检查。

实现记录，2026-05-16：

- 对照 `Source/_Network/MsgHdr.h`、`Source/WORLDSERVER/DPSrvr.cpp`、`Source/WORLDSERVER/User.cpp`、`Source/_Common/MoverSkill.cpp`、`Source/_AIInterface/ActionMover.cpp`，补入真实客户端魔杖普通攻击包和快照。
- 魔杖攻击现在按源码仅允许 `IK3_WAND`，并使用魔法攻击快照格式：`dwAtkMsg + objid + nParam2 + nParam3 + nMagicPower + idSfxHit`。
- 服务端不再把拿魔杖点击怪物误接成近战自动攻击；魔法/弓箭 projectile 伤害延迟和 SFX 命中记录走同一类队列，但保留不同包格式。
- 对齐 `OnSfxID` / `OnSfxHit` / `ProcessSFXDamage`：魔杖飞行特效只在真实 `SFX_HIT` 到达后结算伤害，10 秒未命中则像源码一样过期清理，避免火球未到先爆伤害。
- 对齐 `OnMeleeSkill` / `OnMagicSkill` / `CCtrl::ShootSkill`：源码只有 `EXT_MAGICATKSHOT`、`EXT_MAGICSHOT` 两类飞行技能等待真实 `SFX_HIT` 后结算；`EXT_MELEEATK` / `EXT_MAGICATK` 非飞行技能按动作事件延迟结算，避免 `USESKILL` 后立刻跳伤害。
- 对 `Resource/propSkill.txt` 做了一轮职业分类核查：Magician / Acrobat / Ranger / Psykeeper / Elementor / Billposter 的飞行技能都归入 `EXT_MAGICATKSHOT`；Vagrant / Mercenary / Assist / Knight / Blade / Jester / Billposter 的近战或范围打击主要归入 `EXT_MELEEATK`；Elementor / Psykeeper / Ringmaster 的区域魔法主要归入 `EXT_MAGICATK`。
- 按测试需求创建 `testall` 装备测试角色。已确认真实客户端会在 UI 层按源码 `CMover::IsInteriorityJob` 拦截错误职业装备，服务端 JSON 字段不能绕过这一层。
- 在 `Resource/defineItem.h` / `Resource/propItem.txt` 增加 `II_WEA_*_TESTALL` 测试专用武器和 `II_WEA_SEC_ARROW_TESTALL` 测试箭矢：外观、类型、属性沿用 Bloody Ultimate / 原箭矢，`dwItemJob` 改为 `JOB_VAGRANT`，让真实客户端可以双击装备。正式 Bloody Ultimate 装备规则保持不变。
- `testall` 背包已按测试需求精简为每类测试武器一把：单手斧、单手剑、双手斧、双手剑、弓、悠悠、圣职者魔棒、拳套、法师魔棒、法杖，另保留盾牌和测试箭矢；不再依赖 `equipmentTestBypass`。
- `testall` 底部技能栏已放入每个职业的代表进攻技能：Vagrant、Mercenary、Knight、Blade、Acrobat、Ranger、Jester、Assist、Billposter、Ringmaster、Magician、Psykeeper、Elementor 各一项，用于实机逐职业回归。
- 对齐源码 `CMD_SetMeleeAttack` / `CMD_SetRangeAttack` / `CMD_SetMagicAttack` 的 `SetDestObj + SetCmd` 行为：双击怪物后即记录自动普攻命令，未到距离时等待角色走进攻击范围，再开始连续普通攻击。
- 对齐 `Source/_Common/MoverSkill.cpp`、`MoverActEvent.cpp`、`MoverAttack.cpp`、`Project.cpp`：开始解析 `propSkillAdd.csv` 的 MP/FP、冷却、蓄力、持续、连招间隔字段；技能释放前按 `GetReuseDelay()` / `GetReqMp()` / `GetReqFp()` 检查，释放成功后扣 MP/FP 并设置技能冷却。
- 对齐 `Source/_Interface/UserTaskBar.cpp` 的 action slot 执行：后续第 2/3/4/5 格分别消耗 6/8/11/30 AP，AP 不足时发送 `SNAPSHOTTYPE_ENDSKILLQUEUE`；冷却记录改为技能栏 index，对齐源码 `m_tmReUseDelay[nIdx]`。
- 对齐 `Source/_Common/MoverActEvent.cpp` / `Source/WORLDSERVER/DPSrvr.cpp` 的 Blinkpool：`USESKILL` 只登记一次待传送动作并进入 `dwSkillReady` 冷却，真实位移由客户端动作事件后的 `PACKETTYPE_TELESKILL` 触发，服务端再下发 `SNAPSHOTTYPE_SETPOS`。
- 对齐 `Source/_Common/MoverMsg.cpp` 的 `CMD_SetMagicAttack`：魔杖普攻固定使用 `GetAttackRange(AR_WAND)=15.0f`，不再读取魔杖物品表的 `dwAttackRange`，也不再套用弓箭/远程的 3 米额外容错。
- 对齐 `CMD_SetMeleeAttack` / `CObj::IsRangeObj`：非魔杖普攻不再使用 14 米通用距离，改为接近源码 `fRange=0 -> 1 米 + 双方模型半径` 的短距离；法杖/staff 普攻因此回到近战距离。
- 对齐 `CWorld::SetObjFocus` / `SNAPSHOTTYPE_SETTARGET` 和 `CAIMonster::MoveToDst(target)`：双击怪物开始普攻时服务端会回推目标焦点，移动接近目标的同步包不再误中断 staff 连续普攻；怪物受击后立即进入 aggro，并用 `MOVERSETDESTOBJ` 追击玩家，停止继续随机巡逻。
- 对齐 `CDPSrvr::OnSetTarget`：`PACKETTYPE_SETTARGET` 只更新目标焦点/targeter 状态，不再取消服务端自动普攻命令，避免 staff 连击在客户端发 target-clear 时被服务端打断。
- 补齐 wand 自动续发链路：服务器每次投射物普攻后都会登记下一发；由服务端续发的 `MAGIC_ATTACK` 会回发给本人客户端，让真实客户端播放魔杖动作并产生后续 `SFX_HIT`，首个由客户端主动发起的魔杖攻击仍不回发本人，避免重复动作。
- 已记录 wand 目标框结论：`Source/_Interface/WndWorld.cpp` 在双击和自动攻击分支明确排除 `IK3_WAND`，红色四角依赖客户端本地 `m_bAutoAttack` / `m_bSelectTarget` / `OBJACT_USESKILL`，`SNAPSHOTTYPE_SETTARGET` 只会 `SetObjFocus`，不会打开 `m_bAutoAttack`。因此魔杖连续攻击但四角不变红是客户端源码行为，服务端不强行伪造。
- 对齐 `Source/_Interface/UserTaskBar.cpp::SetNextSkill`：action slot 后续第 2-5 格不再固定沿用第一发 `USESKILL` 的目标，而是读取服务端保存的 `m_idSetTarget` 等价状态，目标切换或客户端回推焦点时队列目标会跟随源码行为。
- 对齐 `Source/_Common/MoverSkill.cpp::GetQueueCastingTime`：action slot 魔法起手 `SUT_QUEUESTART` 的 `nCastingTime` 改为汇总队列内所有技能的 `dwCastingTime` 后乘 70%，不再只取第一格技能的施法时间。
- 对齐 `Source/_Common/MoverSkill.cpp::DoAttackMagic`：魔杖蓄力 `nMagicPower >= 1` 时增加 1 点 Action Point，`nMagicPower == 3` 时按武器 `dwReqMp` 和 `DST_MP_DEC_RATE` 扣 MP，并同步 AP/MP 到真实客户端。
- 对齐 `CMover::IsBullet` / `CMover::ArrowDown`：`dwLinkKindBullet` 改为比对弹药 `dwItemKind2`，普通弓箭攻击成功后扣 1 发，带弹药需求的技能释放成功后扣 1 发，并通过 `SNAPSHOTTYPE_UPDATE_ITEM / UI_NUM` 同步真实客户端数量；当前装备弹药用完时会自动装备背包内下一组同 ID 弹药。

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
