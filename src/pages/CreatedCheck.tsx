import { useNavigate, useParams } from 'react-router-dom';
import { CardLiveScreen } from '../components/CardShareScreen.tsx';
import { loadMade } from '../lib/checkApi.ts';
import { voteAbsoluteUrl } from '../lib/voteLinks.ts';

/** "Your card is live" after a check is created. Refresh keeps the share link. */
export function CreatedCheck() {
  const { shareCode = '' } = useParams<{ shareCode: string }>();
  const navigate = useNavigate();
  const made = loadMade(shareCode);
  const question = made?.question || made?.title || 'Tap to see my card';

  return (
    <CardLiveScreen
      url={voteAbsoluteUrl(shareCode)}
      question={question}
      onStay={() => navigate('/')}
    />
  );
}

export default CreatedCheck;
