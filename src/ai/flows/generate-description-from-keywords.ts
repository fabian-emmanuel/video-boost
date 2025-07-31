// This file is machine-generated - edit with caution!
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
  keywords: z.string().describe('Keywords related to the video content.'),
  toneOfVoice: z.string().describe('The desired tone of voice for the description (e.g., professional, casual, funny).'),
});
export type GenerateDescriptionFromKeywordsInput = z.infer<typeof GenerateDescriptionFromKeywordsInputSchema>;

const GenerateDescriptionFromKeywordsOutputSchema = z.object({
  description: z.string().describe('The generated video description.'),
});
export type GenerateDescriptionFromKeywordsOutput = z.infer<typeof GenerateDescriptionFromKeywordsOutputSchema>;

export async function generateDescriptionFromKeywords(input: GenerateDescriptionFromKeywordsInput): Promise<GenerateDescriptionFromKeywordsOutput> {
  return generateDescriptionFromKeywordsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDescriptionFromKeywordsPrompt',
  input: {schema: GenerateDescriptionFromKeywordsInputSchema},
  output: {schema: GenerateDescriptionFromKeywordsOutputSchema},
  prompt: `You are an expert in creating engaging and SEO-friendly YouTube video descriptions.

  Based on the provided keywords and desired tone of voice, generate a compelling video description.

  Keywords: {{{keywords}}}
  Tone of Voice: {{{toneOfVoice}}}

  Description:`, // The AI will complete this prompt with the generated description.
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
