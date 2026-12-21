// The file name of a recorded clip: the text's code points in hex, so it is the
// same in the generator and in the browser, and safe on any file system or host.
// 가 → ac00.mp3, 피자 → d53c-c790.mp3. No imports: scripts/audio uses it in Node.
export const clipFile = (text) => `${[...text].map((ch) => ch.codePointAt(0).toString(16)).join('-')}.mp3`;
