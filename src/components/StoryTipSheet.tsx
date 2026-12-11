/** Set by "Don't show again". */
const HIDE_KEY = 'yakku_hide_story_tip';

export function storyTipHidden(): boolean {
  try {
    return localStorage.getItem(HIDE_KEY) === '1';
  } catch {
    return false;
  }
}

function hideStoryTip() {
  try {
    localStorage.setItem(HIDE_KEY, '1');
  } catch {
    /* storage unavailable: the tip shows again next time */
  }
}

/**
 * "Add the link sticker so friends can answer": shown before the Story is shared, because Instagram
 * cannot attach the link by itself. Mirrors the app's instagram_story_tip_sheet.dart.
 */
export function StoryTipSheet({ onOpen, onClose }: { onOpen: () => void; onClose: () => void }) {
  return (
    <div className="report-overlay" onClick={onClose}>
      <div className="report-sheet" role="dialog" aria-modal="true" aria-labelledby="story-tip-title" onClick={(e) => e.stopPropagation()}>
        <span className="report-handle" aria-hidden="true" />
        <span className="story-tip-tag">LINK COPIED</span>
        <h2 id="story-tip-title">Add the link sticker so friends can answer</h2>
        <ol className="story-tip-steps">
          <li>Tap the sticker icon at the top of your Story</li>
          <li>
            <span>
              Pick <strong>Link</strong>
            </span>
          </li>
          <li>Paste. Your link is already copied</li>
        </ol>
        <button type="button" className="story-tip-open" onClick={onOpen}>
          Open Instagram
        </button>
        <button
          type="button"
          className="report-cancel"
          onClick={() => {
            hideStoryTip();
            onClose();
          }}
        >
          Don&apos;t show again
        </button>
      </div>
    </div>
  );
}
