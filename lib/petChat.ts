/** Both pets use the site's existing chat contract and model configuration. */
const FALLBACK_REPLIES = [
  '喵~ 本喵在晒太阳，等会儿再聊喵~',
  '小鱼干呢？没有小鱼干不说话喵！',
  '喵呜~ 主人 Renilo 又在折腾代码了喵~',
  '摸摸头可以，但是要先给小鱼干喵~',
  '本喵听懂了，但是本喵不说喵~',
  '今天也要开开心心的喵！',
];

function fallbackReply(): string {
  return FALLBACK_REPLIES[Math.floor(Math.random() * FALLBACK_REPLIES.length)];
}

export async function requestPetReply(message: string): Promise<string> {
  try {
    return await requestAiReply(message);
  } catch {
    // 没有配置 AI 密钥或网络不通时，猫猫用内置台词回复
    return fallbackReply();
  }
}

async function requestAiReply(message: string): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  if (!response.ok) throw new Error('Pet chat request failed');
  const data = await response.json();
  if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('Empty pet chat reply');
  return data.reply;
}
