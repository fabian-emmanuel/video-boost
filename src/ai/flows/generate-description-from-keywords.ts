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
  prompt: `You are an expert in creating engaging and SEO-friendly YouTube video descriptions. Your task is to generate a compelling description based on the provided video title, keywords, and tone of voice.

Use the following structure, inspired by best practices for YouTube content:

1.  **Introduction:** Start with a welcoming and engaging paragraph that hooks the viewer and clearly states what the video is about. Use the specified tone of voice.

2.  **Detailed Information / What to Expect:** Provide a list of key features, benefits, or topics covered in the video. This helps viewers and the YouTube algorithm understand the content. Use a format like:
    **🎧 Perfect for:** or **✨ In this video, you'll learn:**
    * Point 1
    * Point 2
    * Point 3

3.  **Engagement Prompt:** Encourage comments and community interaction by asking a relevant question.
    **💬 Let us know in the comments:** [Your question here]

4.  **Call to Action & Support:** Prompt the viewer to like, subscribe, and share.
    **Support Our Channel:** [Encourage likes, subscriptions, and bell notifications]

5.  **Hashtags:** Include a set of relevant, SEO-friendly hashtags based on the video title and keywords.

---

**Video Details:**
*   **Title:** {{{videoTitle}}}
*   **Keywords:** {{{keywords}}}
*   **Tone of Voice:** {{{toneOfVoice}}}

---

Now, generate the complete, well-formatted video description.`,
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
