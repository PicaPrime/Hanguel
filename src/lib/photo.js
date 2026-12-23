// Profile photos: cut to a square and shrunk on the learner's device before
// they are sent, so a phone photo of several MB becomes a few KB.

const SIZE = 320;

/** The largest centred square inside a picture. */
export function centreSquare(width, height) {
  const side = Math.min(width, height);
  return { x: Math.round((width - side) / 2), y: Math.round((height - side) / 2), side };
}

/** The first letter of a name as readers see it, so a Bangla letter keeps its vowel sign. */
export function firstLetter(name) {
  const text = name.trim();
  if (!text) return '';
  const [first] = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text);
  return first.segment.toLocaleUpperCase();
}

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.86));

/** A picked file as a small square image. Null when the browser can't open it as a picture. */
export async function squarePhoto(file) {
  let picture;
  try {
    picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return null;
  }
  const { x, y, side } = centreSquare(picture.width, picture.height);
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const pen = canvas.getContext('2d');
  // JPEG has no see-through pixels: without this they would turn black.
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, SIZE, SIZE);
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(picture, x, y, side, side, 0, 0, SIZE, SIZE);
  picture.close();
  return toBlob(canvas, 'image/jpeg');
}

/** An image as text, so it can be kept on this device and shown offline. */
export const toDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
