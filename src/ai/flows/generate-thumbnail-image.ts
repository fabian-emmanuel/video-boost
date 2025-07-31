'use server';

/**
 * @fileOverview A flow for generating a thumbnail image based on a description.
 *
 * - generateThumbnailImage - A function that generates a thumbnail image.
 * - GenerateThumbnailImageInput - The input type for the generateThumbnailImage function.
 * - GenerateThumbnailImageOutput - The return type for the generateThumbnailImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateThumbnailImageInputSchema = z.object({
  videoTitle: z.string().describe('The title of the video.'),
  thumbnailDescription: z
    .string()
    .describe('A textual description of the desired thumbnail layout and content.'),
});
export type GenerateThumbnailImageInput = z.infer<
  typeof GenerateThumbnailImageInputSchema
>;

const GenerateThumbnailImageOutputSchema = z.object({
  imageUrl: z
    .string()
    .describe("The data URI of the generated thumbnail image. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type GenerateThumbnailImageOutput = z.infer<
  typeof GenerateThumbnailImageOutputSchema
>;

export async function generateThumbnailImage(
  input: GenerateThumbnailImageInput
): Promise<GenerateThumbnailImageOutput> {
  return generateThumbnailImageFlow(input);
}

const generateThumbnailImageFlow = ai.defineFlow(
  {
    name: 'generateThumbnailImageFlow',
    inputSchema: GenerateThumbnailImageInputSchema,
    outputSchema: GenerateThumbnailImageOutputSchema,
  },
  async ({ videoTitle, thumbnailDescription }) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate a visually appealing YouTube thumbnail for a video titled "${videoTitle}". The thumbnail should follow this description: "${thumbnailDescription}". Make it vibrant, eye-catching, and clearly convey the video's topic. Include bold text if appropriate, but ensure it is legible and well-integrated into the design. The style should be modern and professional to maximize click-through rate.`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
        aspectRatio: '16:9',
      },
    });

    if (!media?.url) {
      throw new Error('Failed to generate thumbnail image.');
    }

    return {
      imageUrl: media.url,
    };
  }
);
