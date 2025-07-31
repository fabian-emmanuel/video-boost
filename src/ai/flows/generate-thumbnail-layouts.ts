'use server';

/**
 * @fileOverview A flow for suggesting thumbnail layouts based on video content.
 *
 * - suggestThumbnailLayouts - A function that suggests thumbnail layouts.
 * - SuggestThumbnailLayoutsInput - The input type for the suggestThumbnailLayouts function.
 * - SuggestThumbnailLayoutsOutput - The return type for the suggestThumbnailLayouts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestThumbnailLayoutsInputSchema = z.object({
  videoTitle: z.string().describe('The title of the video.'),
  videoDescription: z.string().describe('The description of the video.'),
  videoKeywords: z.string().describe('Keywords associated with the video, separated by commas.'),
});
export type SuggestThumbnailLayoutsInput = z.infer<
  typeof SuggestThumbnailLayoutsInputSchema
>;

const SuggestThumbnailLayoutsOutputSchema = z.object({
  layouts: z
    .array(z.string())
    .describe(
      'An array of suggested thumbnail layouts, described in text. For example, "A layout with the video title at the top, a screenshot from the video in the middle, and the channel logo at the bottom."'
    ),
});
export type SuggestThumbnailLayoutsOutput = z.infer<
  typeof SuggestThumbnailLayoutsOutputSchema
>;

export async function suggestThumbnailLayouts(
  input: SuggestThumbnailLayoutsInput
): Promise<SuggestThumbnailLayoutsOutput> {
  return suggestThumbnailLayoutsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestThumbnailLayoutsPrompt',
  input: {schema: SuggestThumbnailLayoutsInputSchema},
  output: {schema: SuggestThumbnailLayoutsOutputSchema},
  prompt: `You are an AI thumbnail layout suggestion tool for Youtube videos.

  Based on the video title, description, and keywords, suggest several different thumbnail layouts.

  Video Title: {{{videoTitle}}}
  Video Description: {{{videoDescription}}}
  Video Keywords: {{{videoKeywords}}}

  Consider the dominant themes and visual elements that would be present in the video.

  Return {{layouts.length}} layouts. Be creative and suggest layouts that will maximize click through rate.

  Each layout should be described in a short sentence.
  `,
});

const suggestThumbnailLayoutsFlow = ai.defineFlow(
  {
    name: 'suggestThumbnailLayoutsFlow',
    inputSchema: SuggestThumbnailLayoutsInputSchema,
    outputSchema: SuggestThumbnailLayoutsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
