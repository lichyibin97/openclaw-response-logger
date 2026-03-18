---
name: response-logger
description: OpenClaw Hook — 自动记录 Telegram 双向对话到本地日志文件，供 Claude 等其他 agent 读取，消灭多 agent 协作中的信息孤岛。
---

# Response Logger

OpenClaw 自定义 Hook，监听所有 Telegram 消息（收发双向），自动追加到指定日志文件。

## 解决的问题

在 Claude + OpenClaw 双层 AI 协作中，Claude 看不到用户直接与 OpenClaw 的对话内容。
此 Hook 打通信息链路——无论谁在说话，都自动写入共享日志，任何 agent 均可读取。

## 功能

- `message:received` → 记录用户发给初六的消息
- `message:sent` → 记录初六回复用户的消息
- 只记录 Telegram channel（过滤内部系统事件）
- 超过 100 行时自动提醒用户清理（可配置）

## 安装步骤

**第一步：复制 hook 文件**

```bash
cp -r ~/.agents/skills/response-logger/hook ~/.openclaw/hooks/response-logger
```

**第二步：修改日志路径**

编辑 `~/.openclaw/hooks/response-logger/handler.ts`，把第4行改成你的路径：

```typescript
const LOG_FILE = "/你的路径/shared-log.md";
```

**第三步：启用 hook**

```bash
openclaw hooks enable response-logger
openclaw gateway restart
```

**验证：** 在 Telegram 发一条消息，看日志文件是否出现 `[时间戳] 用户: 消息内容`

## 配置项

| 变量 | 默认值 | 说明 |
|---|---|---|
| `LOG_FILE` | 见 handler.ts | 日志文件路径 |
| `LINE_LIMIT` | 100 | 超过此行数发提醒 |

## 日志格式

```
[2026-03-18 08:07:04] 用户: 在吗？
[2026-03-18 08:08:08] 初六: 在的，有什么需要？
```

## 读取约定（配合 Claude 使用）

- Claude 读完日志后清空（避免重复）
- 用户对 Claude 说「6」触发读取
- 超过 LINE_LIMIT 行时初六会主动提醒

## 已知局限

- 初六执行系统操作时（如 gateway restart），日志会混入操作输出
- 目前只支持 Telegram channel，其他 channel 暂未测试
