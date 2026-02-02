// npm install openai
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function sendMessage(message) {
  const response = await client.responses.create({
    model: "gpt-5-nano",
    input: message,
  });

  return response.output_text;
}

// json prompt file, use similar prompt but revise a bit