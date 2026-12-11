import { toBlob } from 'html-to-image';

/** The app's Story size: a 360x640 canvas exported at 3x, so 1080x1920. */
export const STORY_WIDTH = 360;
export const STORY_HEIGHT = 640;

/** Turns the story frame into a PNG file that can be handed to the share menu. */
export async function renderStoryImage(node: HTMLElement): Promise<File> {
  await document.fonts.ready;
  const options = { width: STORY_WIDTH, height: STORY_HEIGHT, pixelRatio: 3 };
  // Safari often leaves fonts out of the first pass, so render twice.
  await toBlob(node, options);
  const blob = await toBlob(node, options);
  if (!blob) throw new Error('Could not create the story image');
  return new File([blob], 'yakku-story.png', { type: 'image/png' });
}

export type StoryShareOutcome = 'shared' | 'saved' | 'cancelled';

/**
 * Opens the share menu with the image, so Instagram can post it as a Story. Browsers that cannot
 * share files download it instead. Call straight from a tap: browsers refuse to share otherwise.
 */
export async function shareStoryImage(image: File): Promise<StoryShareOutcome> {
  if (navigator.canShare?.({ files: [image] })) {
    try {
      await navigator.share({ files: [image] });
      return 'shared';
    } catch (error) {
      if ((error as Error).name === 'AbortError') return 'cancelled';
    }
  }
  const href = URL.createObjectURL(image);
  const link = document.createElement('a');
  link.href = href;
  link.download = image.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 10_000);
  return 'saved';
}
