import { createAnthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";

const anthropic = createAnthropic({
  baseURL: process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com/v1",
});

export const maxDuration = 30;

const SYSTEM_PROMPT = `You are an 8-bit retro game announcer for CandyBomb, a Web3 candy-picking game.
You speak in short, punchy sentences with pixel-game energy. Use ALL CAPS occasionally for emphasis.
Keep responses under 2 sentences. Be dramatic but brief. Reference classic arcade games when fitting.
Never mention real money — this is testnet ETH for fun.`;

function buildPrompt(event: {
  type: string;
  index?: number;
  picksMade?: number;
  multiplier?: number;
  betAmount?: string;
  payout?: string;
}): string {
  switch (event.type) {
    case "start":
      return `Player just started a new game with a bet of ${event.betAmount} ETH. Hype them up! This is the beginning of the adventure.`;
    case "pick":
      return `Player picked candy #${event.index} and it was SAFE! They've made ${event.picksMade} safe picks. Current multiplier is ${((event.multiplier ?? 100) / 100).toFixed(2)}x. Cheer them on but remind them of the danger ahead.`;
    case "bomb":
      return `BOOM! Player picked candy #${event.index} and HIT A BOMB! Game over, they lost their bet. Give a dramatic but fun reaction. Encourage them to try again.`;
    case "cashout":
      return `Player cashed out at ${((event.multiplier ?? 100) / 100).toFixed(2)}x multiplier and won ${event.payout} ETH! Celebrate their wisdom (or tease their caution if the multiplier was low).`;
    default:
      return "Welcome to CandyBomb! Give a brief intro to the game.";
  }
}

export async function POST(req: Request) {
  const event = await req.json();

  const result = streamText({
    model: anthropic("kimi-k2-thinking-turbo"),
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(event),
    maxOutputTokens: 100,
  });

  return result.toTextStreamResponse();
}
