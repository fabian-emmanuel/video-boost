'use server';
/**
 * @fileOverview Generates a draft video description using provided keywords and a selected tone-of-voice.
 *
 * - generateDescriptionFromKeywords - A function that handles the description generation process.
 * - GenerateDescriptionFromKeywordsInput - The input type for the generateDescriptionFromKeywords function.
 * - GenerateDescriptionFromKeywordsOutput - The return type for the generateDescriptionFromKeywords function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDescriptionFromKeywordsInputSchema = z.object({
  videoTitle: z.string().describe('The title of the video'),
  keywords: z
    .string()
    .optional()
    .describe('Keywords related to the video content, comma-separated.'),
  toneOfVoice: z
    .string()
    .describe(
      'The desired tone of voice for the description (e.g., professional, casual, funny).'
    ),
});
export type GenerateDescriptionFromKeywordsInput = z.infer<
  typeof GenerateDescriptionFromKeywordsInputSchema
>;

const GenerateDescriptionFromKeywordsOutputSchema = z.object({
  refinedTitle: z.string().describe('A catchy, SEO-friendly, refined title for the video.'),
  description: z.string().describe('The generated video description.'),
});
export type GenerateDescriptionFromKeywordsOutput = z.infer<
  typeof GenerateDescriptionFromKeywordsOutputSchema
>;

export async function generateDescriptionFromKeywords(
  input: GenerateDescriptionFromKeywordsInput
): Promise<GenerateDescriptionFromKeywordsOutput> {
  return generateDescriptionFromKeywordsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDescriptionFromKeywordsPrompt',
  input: {schema: GenerateDescriptionFromKeywordsInputSchema},
  output: {schema: GenerateDescriptionFromKeywordsOutputSchema},
  prompt: `You are an expert in creating engaging and SEO-friendly YouTube video titles and descriptions. Your task is to generate a compelling title and description based on the provided video title, keywords, and tone of voice.

---

**Video Details:**
*   **Original Title:** {{{videoTitle}}}
{{#if keywords}}
*   **Keywords:** {{{keywords}}}
{{/if}}
*   **Tone of Voice:** {{{toneOfVoice}}}

---

**1. Refined Title:**
First, create a refined, catchy, and SEO-friendly title for the video. It should be engaging and make people want to click.

**2. Video Description:**
Next, generate the complete, well-formatted video description. Follow this detailed structure, inspired by high-quality YouTube content:

*   **Opening Hook:** Start with an engaging paragraph that immediately grabs the viewer's attention and clearly introduces the video's topic. Use the specified tone of voice. This should be a welcoming and immersive intro.

*   **Deeper Dive:** Provide more context. Explain what the video is about in more detail. If it's music, what is it for? If it's a tutorial, what will the viewer learn?

*   **Inspirational/Contextual Quote (Optional but encouraged):** If applicable, include a relevant quote, scripture, or insightful sentence that encapsulates the video's message.

*   **Key Features/What to Expect:** Use a bulleted list to outline the main points, benefits, or topics covered. Use an emoji for the heading. For example:
    **🎧 Perfect for:** or **✨ In this video, you'll learn:**
    *   Point 1
    *   Point 2
    *   Point 3
    *   ...and more!

*   **Community Engagement:** Ask a question to encourage comments and interaction. Start with an emoji. For example:
    **💬 Let us know in the comments:** [Your question here]

*   **Call to Action & Support:** Encourage viewers to like, subscribe, and share. Include a bell icon reminder.
    **Support Our Channel:**
    If this content was helpful/enjoyable, please like, subscribe, and share.
    🔔 Turn on notifications so you don't miss our new uploads!

*   **Hashtags:** Provide a relevant set of SEO-friendly hashtags.
`,
});

const generateDescriptionFromKeywordsFlow = ai.defineFlow(
  {
    name: 'generateDescriptionFromKeywordsFlow',
    inputSchema: GenerateDescriptionFromKeywordsInputSchema,
    outputSchema: GenerateDescriptionFromKeywordsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
