# FlyFF Fandy2 源码重写项目

这个项目是在原始 FlyFF 服务端源码和资源的基础上，逐步用 Node.js 重写可供真实客户端连接的局域网服务端。

当前原则很明确：真实客户端表现优先，所有玩法逻辑先查 `Source` 源码，再在 `node-server` 中复现协议、状态和行为。现阶段继续使用 JSON 保存数据，暂时不碰 SQL Server。

## 目录说明

- `Source/`：原始 C++ 服务端、客户端、公共逻辑源码，是实现规则的主要依据。
- `Resource/`：客户端资源、配置、道具、技能、NPC、怪物、地图数据。
- `Program/`：原始服务端相关程序文件。
- `node-server/`：正在重写的 Node.js 服务端。
- `node-server/data/state.json`：当前账号、角色、背包、装备、快捷栏等 JSON 存档。

## 启动 Node 服务端

```powershell
cd D:\fandy\flyff_fandy2\node-server
node .\src\index.js
```

服务端当前监听：

- `23000`：Certifier
- `28000`：LoginServer
- `3101`：WorldServer 入口
- `5400`：Cache/World 游戏连接

如果局域网客户端连不上，指定对外 IP：

```powershell
$env:FLYFF_PUBLIC_IP="192.168.1.50"
node .\src\index.js
```

## 启动客户端

```powershell
cd D:\fandy\flyff_fandy2\Resource
.\Neuz.exe 192.168.1.50
```

本机单开测试可以使用：

```powershell
.\Neuz.exe 127.0.0.1
```

## 当前进度

- P0 多账号登录和会话隔离：服务端逻辑已完成，真实双客户端仍需继续回归测试。
- P1 NPC 细节：功能闭环基本完成；正式 NPC 对话文本资源暂缺，先绕开。
- P2 战斗和技能：已修复动作槽、技能动作、骑士技能、武器限制、弹药限制/消耗等关键问题；普通攻击第一轮实机回归先按通过收口。当前继续按源码逐项补技能伤害时机、冷却和资源消耗，已接入魔杖 `MAGIC_ATTACK`，魔杖普攻距离按 `CMD_SetMagicAttack` 固定为 `AR_WAND=15`，wand 自动续发、非魔杖近战距离、目标焦点和受击怪物追击已按源码补齐。已确认源码中 `IK3_WAND` 不会设置 `m_bAutoAttack`，所以魔杖连续攻击时四角不变红属于客户端源码行为，服务端不强行改。并按 `OnMeleeSkill` / `OnMagicSkill` 把所有职业飞行技能改为等待真实 `SFX_HIT` 后结算。测试角色 `testall` 已整理为每类测试武器一把，并预置各职业代表进攻技能到快捷栏；测试武器通过资源表 `JOB_VAGRANT` 解决真实客户端职业拦截。
- P3 NPC 和怪物 AI：怪物巡逻、掉落、刷新已有基础实现，后续继续对齐源码行为。
- P4 传送和飞行：传送翅膀、飞行器已有基础可用版本，需要继续回归。
- P5 持久化：继续使用 JSON；背包、装备、技能、快捷栏等已开始保存，SQLite 等核心稳定后再考虑。

详细路线图和实现记录见 [node-server/README.md](node-server/README.md)。

## 开发规则

1. 先查 `Source` 源码，再改 `node-server`。
2. 以真实客户端测试结果为准，不以模拟客户端为准。
3. 每完成一个系统，更新 README 里的进度。
4. 当前不安装 SQL Server，继续使用 JSON 存档。
5. 每次改完服务端，至少跑一次语法检查并重启 Node 服务。
