import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CardLiveScreen, CardShareScreen } from '../components/CardShareScreen.tsx';
import { loadMade, markShared } from '../lib/checkApi.ts';
import { voteAbsoluteUrl } from '../lib/voteLinks.ts';
import { PreviewCard } from './CheckCreate.tsx';

/** Share step after a check is created, then "Your card is live". Refresh keeps the share link. */
export function CreatedCheck() {
  const { shareCode = '' } = useParams<{ shareCode: string }>();
  const navigate = useNavigate();
  const made = loadMade(shareCode);
  const [shared, setShared] = useState(made?.shared === true);
  const question = made?.question || made?.title || 'Tap to see my card';

  const url = voteAbsoluteUrl(shareCode);

  // The check only goes live once it is shared.
  if (!shared) {
    return (
      <CardShareScreen
        shareCode={shareCode}
        preview={made ? <PreviewCard made={made} /> : null}
        storyColor={made?.backgroundColor || undefined}
        url={url}
        question={question}
        // Back to the check, to change the pick before sharing.
        onBack={made?.id ? () => navigate(`/check/${made.checkId}/create`, { replace: true }) : undefined}
        onContinue={() => {
          markShared(shareCode);
          setShared(true);
        }}
      />
    );
  }

  return (
    <CardLiveScreen
      shareCode={shareCode}
      url={url}
      question={question}
      onStay={() => navigate('/')}
    />
  );
}

export default CreatedCheck;
