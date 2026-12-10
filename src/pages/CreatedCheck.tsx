import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CardLiveScreen, CardShareScreen } from '../components/CardShareScreen.tsx';
import { loadMade } from '../lib/checkApi.ts';
import { voteAbsoluteUrl } from '../lib/voteLinks.ts';
import { PreviewCard } from './CheckCreate.tsx';

/** Share step after a check is created, then "Your card is live". Refresh keeps the share link. */
export function CreatedCheck() {
  const { shareCode = '' } = useParams<{ shareCode: string }>();
  const navigate = useNavigate();
  const [shared, setShared] = useState(false);
  const made = loadMade(shareCode);
  const question = made?.question || made?.title || 'Tap to see my card';

  const url = voteAbsoluteUrl(shareCode);

  // The check only goes live once it is shared.
  if (!shared) {
    return (
      <CardShareScreen
        shareCode={shareCode}
        preview={made ? <PreviewCard made={made} /> : null}
        url={url}
        question={question}
        onContinue={() => setShared(true)}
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
