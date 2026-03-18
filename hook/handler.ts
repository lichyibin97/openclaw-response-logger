import fs from "fs";
import path from "path";

// ⚠️ 修改为你自己的日志路径
const LOG_FILE = "/your/workspace/path/shared-log.md";
const LINE_LIMIT = 100;

const isTelegram = (channelId: string) =>
  channelId && channelId.includes("telegram");

const formatTime = (date: Date) => {
  return date.toISOString().replace("T", " ").slice(0, 19);
};

const getLineCount = (filePath: string): number => {
  try {
    if (!fs.existsSync(filePath)) return 0;
    const content = fs.readFileSync(filePath, "utf-8");
    return content.split("\n").filter((line) => line.trim()).length;
  } catch {
    return 0;
  }
};

const checkAndWarn = async (event: any) => {
  const count = getLineCount(LOG_FILE);
  if (count >= LINE_LIMIT) {
    const warnMsg = `⚠️ 日志已超过${LINE_LIMIT}行，请回复6让CEO读取并清理`;
    event.messages.push(warnMsg);
  }
};

const handler = async (event: any) => {
  // 调试日志
  console.log('[debug]', JSON.stringify({type: event.type, action: event.action, channelId: event.context?.channelId}, null, 0));
  
  // 只处理 Telegram
  const channelId = event.context?.channelId;
  if (!channelId || !isTelegram(channelId)) {
    return;
  }

  const timestamp = formatTime(new Date(event.timestamp));
  let logLine = "";

  if (event.type === "message" && event.action === "received") {
    // 用户发来的消息 - 必须有实际内容
    const content = event.context?.content || "";
    const from = event.context?.from || "unknown";
    
    if (!content || content.startsWith("<")) return;

    logLine = `[${timestamp}] 用户: ${content}`;
  } else if (event.type === "message:sent" || (event.type === "message" && event.action === "sent")) {
    // 初六发送的回复 - 必须有实际内容
    const content = event.context?.content || "";
    
    // 调试：打印 content
    console.log('[debug-sent] content:', JSON.stringify(content));
    
    if (!content || content.startsWith("<")) return;

    logLine = `[${timestamp}] 初六: ${content}`;
  } else {
    return;
  }

  // 写入日志
  try {
    const dir = path.dirname(LOG_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.appendFileSync(LOG_FILE, logLine + "\n", "utf-8");
    console.log(`[response-logger] Logged: ${logLine.slice(0, 60)}...`);
  } catch (err) {
    console.error("[response-logger] Write failed:", err);
  }

  // 检查行数并提醒
  await checkAndWarn(event);
};

export default handler;
