---
name: response-logger
description: "双向对话日志：记录 Telegram 收到的用户消息和发送的回复"
metadata:
  {
    "openclaw": {
      "emoji": "📝",
      "events": ["message:received", "message:sent"],
      "requires": {},
    },
  }
---

# Response Logger Hook

监听 Telegram 消息，记录双向对话到 chuliu-log.md。

## 功能

- 监听 message:received → 记录用户消息
- 监听 message:sent → 记录初六回复
- 过滤：只记录 Telegram channel
- 超长提醒：超过100行时通知用户

## 日志格式

```
[时间戳] 用户: 消息内容
[时间戳] 初六: 消息内容
```
