import { Output, generateId, generateImage, generateText } from 'ai';
import { desc, eq } from 'drizzle-orm';
import { monsters, tokenLogs, type Monster } from '@/db/schema';

import { GenerateMonsterSchema } from '@/schemas/monsters';
import OpenAI from 'openai';
import { db } from '@/db';
import { openai } from '@ai-sdk/openai';
import { put } from '@vercel/blob';

const textModel = openai('gpt-4o-2024-08-06');

export async function generateMonster() {
  const existingMonsters = await db
    .select({
      id: monsters.id,
      name: monsters.name,
      abilities: monsters.abilities,
      appearance: monsters.appearance,
      threatLevel: monsters.threatLevel
    })
    .from(monsters)
    .orderBy(desc(monsters.safeVotes))
    .limit(50);

  if (existingMonsters.length === 0) {
    throw new Error('Monsters not found');
  }

  const prompt = {
    instructions: `Generate a random and truly unique monster using our GenerateMonsterSchema. The monster should be unlike any existing ones and stand out with distinctive traits, personality, and abilities.

      Be bold and imaginative! Monsters can have strange or unexpected powers, interesting backstories, and even quirky habits. They can be dangerous, but make sure they're still fun in some way—whether through their behavior, appearance, or unusual abilities.

      The goal is to create a monster that feels alive and has personality. Avoid duplicating any of the monsters I've listed in 'existingMonsters'. Here's what we're looking for:

      - Unique physical traits (number of limbs, skin texture, colors, etc.)
      - Fascinating abilities or quirks (think beyond typical powers)
      - Fun details that make the monster memorable (even if it's dangerous to humans)
      - Playful or interesting behaviors

      Be as creative as possible and think outside the box!`,
    existingMonsters,
    generationId: generateId()
  };

  const { output, usage } = await generateText({
    model: textModel,
    system: `You are an AI assistant specialized in studying, researching, and identifying monsters.
               You have been tasked with generating a data table of monsters based on the following schema.
               Monsters should be fun and family friendly, but feel free to get creative. If this was a movie, PG-13 would be the rating.
               I personally love xenomorphs, facehuggers, and chestbursters, so if you can randomly sneak those in as easter eggs, that would be fun.
               The main rule, is help the users have fun.`,
    output: Output.object({
      schema: GenerateMonsterSchema,
      name: 'GenerateMonsterSchema',
      description: 'Schema for generating a monster object.'
    }),
    prompt: JSON.stringify(prompt),
    temperature: 0.9
  });

  await db.insert(tokenLogs).values({
    promptTokens: usage.inputTokens ?? 0,
    completionTokens: usage.outputTokens ?? 0,
    totalTokens: usage.totalTokens ?? 0,
    generationId: prompt.generationId,
    generatedObject: output
  });

  const [monster] = await db
    .insert(monsters)
    .values({ ...output, generationId: prompt.generationId })
    .returning();

  const imagePrompt = await generateImagePrompt(monster);
  const { image } = await generateImage({
    model: openai.image('dall-e-3'),
    prompt: imagePrompt + ' ',
    size: '1024x1024'
  });
  const blob = await put(
    `monsters/${monster.id}.png`,
    Buffer.from(image.uint8Array),
    { access: 'public', contentType: 'image/png' }
  );

  const [withImage] = await db
    .update(monsters)
    .set({ imageUrl: blob.url, imagePrompt })
    .where(eq(monsters.id, monster.id))
    .returning();

  return withImage;
}

async function generateImagePrompt(monster: Monster) {
  const moderation = new OpenAI();
  let promptAddition = '';

  for (let attempt = 0; attempt <= 5; attempt++) {
    const { text } = await generateText({
      model: textModel,
      system:
        'You are an AI assistant specialized in crafting prompts for visually appealing, fun, and cartoony monster images for games. Focus on avoiding text or unnecessary design elements.',
      prompt: `Generate a detailed prompt to create a cartoony image of a pretend monster based on these attributes: ${JSON.stringify(monster)}.
            Make sure the monster fills the entire 1024x1024 frame, with no additional elements such as text, logos, diagrams, charts, or borders.
            The prompt should guide DALL-E to create an image that focuses on the monster and avoids dividing it into separate parts.
            Emphasize fun, colorful, and imaginative design, ensuring there are no labels or text on the image itself.
            ${promptAddition ? `this is a retry, previous prompt was flagged, please retry and take this into consideration ${promptAddition}` : ''}`
    });

    const modResponse = await moderation.moderations.create({
      input: text + ' '
    });
    const modResult = modResponse.results[0];
    if (!modResult.flagged) return text;

    console.log('Prompt was flagged:', modResult.categories);
    promptAddition = JSON.stringify({ modResult, originalPrompt: text });
  }

  throw new Error('Too many retries');
}
