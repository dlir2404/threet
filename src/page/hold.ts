/**
 * Runs in the page's own world (Threads only). Threads pauses any video it thinks is out of sight,
 * and the one we mirror is covered by the sheet: ignore its pause() while the sheet plays the video.
 * The sheet itself pauses from the extension's world, which this does not touch.
 */
const { pause } = HTMLMediaElement.prototype;
HTMLMediaElement.prototype.pause = function (this: HTMLMediaElement) {
  if (!this.hasAttribute('data-threet-hold')) pause.call(this);
};
