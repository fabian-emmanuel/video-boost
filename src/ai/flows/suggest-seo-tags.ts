'use server';

/**
 * @fileOverview An AI agent to suggest SEO-optimized tags for videos.
 *
 * - suggestSeoTags - A function that suggests SEO-optimized tags.
 * - SuggestSeoTagsInput - The input type for the suggestSeoTags function.
 * - SuggestSeoTagsOutput - The return type for the suggestSeoTags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSeoTagsInputSchema = z.object({
  videoTitle: z.string().describe('The title of the video.'),
  videoDescription: z.string().describe('The description of the video.'),
  keywords: z.string().describe('Keywords related to the video.'),
});
export type SuggestSeoTagsInput = z.infer<typeof SuggestSeoTagsInputSchema>;

const SuggestSeoTagsOutputSchema = z.object({
  tags: z.array(z.string()).describe('An array of SEO-optimized tags for the video.'),
});
export type SuggestSeoTagsOutput = z.infer<typeof SuggestSeoTagsOutputSchema>;

export async function suggestSeoTags(input: SuggestSeoTagsInput): Promise<SuggestSeoTagsOutput> {
  return suggestSeoTagsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSeoTagsPrompt',
  input: {schema: SuggestSeoTagsInputSchema},
  output: {schema: SuggestSeoTagsOutputSchema},
  prompt: `You are an expert in SEO and video optimization. Your task is to suggest SEO-optimized tags for a video based on its title, description, and keywords.

Consider current trending topics, top-performing videos, and general SEO best practices to generate the most effective tags.

Title: {{{videoTitle}}}
Description: {{{videoDescription}}}
Keywords: {{{keywords}}}

Tags:`, // The model should generate tags based on these inputs.
});

const suggestSeoTagsFlow = ai.defineFlow(
  {
    name: 'suggestSeoTagsFlow',
    inputSchema: SuggestSeoTagsInputSchema,
    outputSchema: SuggestSeoTagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
