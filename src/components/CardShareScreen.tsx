import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { androidStoreUrl, iosStoreUrl, mobilePlatform } from '../lib/openApp.ts';
import { trackShare, type ShareDestination } from '../lib/shareTracking.ts';
import { renderStoryImage, shareStoryImage, STORY_HEIGHT, STORY_WIDTH } from '../lib/storyImage.ts';
import { showToast } from '../lib/toast.ts';
import { StoryTipSheet, storyTipHidden } from './StoryTipSheet.tsx';

/** Mirrors YakkuPalette + card_share_screen / share_destinations.dart */
const ui = {
  cream: '#FFF9F6',
  ink: '#21191D',
  raspberry: '#D02E62',
  white: '#FFFFFF',
  charcoal: '#161616',
  whatsapp: '#25D366',
  snapchat: '#FFFC00',
  facebook: '#1877F2',
  muted: 'rgba(33, 25, 29, 0.55)',
  body: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  heading: "'Bricolage Grotesque Bold', 'Outfit', sans-serif",
};

async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

/** Must run directly in the tap, or the browser blocks the new tab. */
function openTab(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

/** For apps that cannot be handed the link: copy it, say so, and open them. Same as the app. */
function copyThenOpen(url: string, target: string, message: string) {
  void copyLink(url);
  openTab(target);
  showToast(message);
}

function shareWhatsApp(url: string, question: string) {
  openTab(`https://wa.me/?text=${encodeURIComponent(`${question}\n\nAnswer here: ${url}`)}`);
}

function shareFacebook(url: string) {
  openTab(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
}

function Glyph({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Official brand marks (Simple Icons), drawn in the circle's icon color. */
const glyphs = {
  instagram: (
    <Glyph size={26}>
      <path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" />
    </Glyph>
  ),
  whatsapp: (
    <Glyph size={28}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </Glyph>
  ),
  snapchat: (
    <Glyph size={28}>
      <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z" />
    </Glyph>
  ),
  facebook: (
    <Glyph size={26}>
      <path d="M14.2 8.2h-1.7V6.9c0-.48.32-.58.54-.58h1.16V4.2h-2.05c-2.16 0-2.7 1.6-2.7 3.05v.95H8.1v2.5h1.35V20h3.05v-9.3h1.85l.2-2.5h-2.05z" />
    </Glyph>
  ),
  link: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

type Destination = {
  key: ShareDestination;
  label: string;
  bg: string;
  iconColor: string;
  icon: ReactNode;
  run: (url: string, question: string) => void | Promise<void>;
};

const DESTINATIONS: Destination[] = [
  {
    key: 'instagram',
    label: 'Instagram',
    bg: 'linear-gradient(135deg, #FEDA75 0%, #FA7E1E 28%, #D62976 58%, #962FBF 82%, #4F5BD5 100%)',
    iconColor: ui.white,
    icon: glyphs.instagram,
    run: (url) => copyThenOpen(url, 'https://www.instagram.com/direct/inbox/', 'Link copied. Paste it in Instagram.'),
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    bg: ui.whatsapp,
    iconColor: ui.white,
    icon: glyphs.whatsapp,
    run: (url, question) => shareWhatsApp(url, question),
  },
  {
    key: 'snapchat',
    label: 'Snapchat',
    bg: ui.snapchat,
    iconColor: '#000',
    icon: glyphs.snapchat,
    run: (url) =>
      copyThenOpen(url, `https://www.snapchat.com/scan?attachmentUrl=${encodeURIComponent(url)}`, 'Link copied. Paste it in Snapchat if needed.'),
  },
  {
    key: 'facebook',
    label: 'Facebook',
    bg: ui.facebook,
    iconColor: ui.white,
    icon: glyphs.facebook,
    run: (url) => shareFacebook(url),
  },
  {
    key: 'copy',
    label: 'Copy link',
    bg: ui.charcoal,
    iconColor: ui.white,
    icon: glyphs.link,
    run: async (url) => {
      if (!(await copyLink(url))) showToast("Couldn't copy the link.");
    },
  },
];

function SpinKeyframes() {
  return <style>{`@keyframes card-share-spin { to { transform: rotate(360deg); } }`}</style>;
}

export function ShareDestinationRow({
  shareCode,
  url,
  question,
  onShared,
}: {
  shareCode: string;
  url: string;
  question: string;
  onShared?: () => void;
}) {
  const [busy, setBusy] = useState<ShareDestination | null>(null);
  const [copied, setCopied] = useState(false);

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', gap: 4 }}>
      {DESTINATIONS.map((d) => {
        const label = d.key === 'copy' && copied ? 'Copied' : d.label;
        return (
          <button
            key={d.key}
            type="button"
            aria-label={`Share via ${d.label}`}
            disabled={busy != null}
            onClick={() => {
              setBusy(d.key);
              trackShare(shareCode, d.key);
              void Promise.resolve(d.run(url, question)).then(() => {
                if (d.key === 'copy') {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                }
                setBusy(null);
                onShared?.();
              });
            }}
            style={{
              flex: '1 1 0',
              minWidth: 0,
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: busy != null ? 'default' : 'pointer',
              fontFamily: ui.body,
              color: ui.ink,
            }}
          >
            <span
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: d.bg,
                color: d.iconColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              {busy === d.key ? (
                <span
                  aria-hidden="true"
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: `2.2px solid ${d.iconColor}`,
                    borderTopColor: 'transparent',
                    boxSizing: 'border-box',
                    animation: 'card-share-spin 0.7s linear infinite',
                  }}
                />
              ) : (
                d.icon
              )}
            </span>
            <span
              style={{
                display: 'block',
                marginTop: 8,
                fontSize: 11,
                fontWeight: 600,
                color: ui.ink,
                lineHeight: 1.2,
                textAlign: 'center',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function StoryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: '100%',
        height: 56,
        border: 'none',
        borderRadius: 999,
        background: ui.raspberry,
        color: ui.white,
        fontFamily: ui.body,
        fontSize: 16,
        fontWeight: 700,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <Glyph size={22}>
        <path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" />
      </Glyph>
      Share to Instagram Story
    </button>
  );
}

/** Tells the person sharing a story where to drop the link (the app's AddLinkStoryHint). */
function AddLinkHint() {
  return (
    <div style={{ background: ui.white, borderRadius: 18, padding: '12px 18px', textAlign: 'center', boxShadow: '0 6px 16px rgba(33, 25, 29, 0.1)' }}>
      <div style={{ color: '#E10600', fontSize: 12, fontWeight: 900, letterSpacing: 0.4 }}>!! ADD YOUR LINK !!</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 6, fontSize: 10, fontWeight: 800 }}>
        <span>Find on top</span>
        <span>&gt;</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={ui.ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 3h8l6 6v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z" />
          <path d="M8.5 14c2 2.6 5 2.6 7 0M9 10h.01M15 10h.01" />
        </svg>
        <span>&gt;</span>
        <span style={{ border: `1.3px solid ${ui.ink}`, borderRadius: 6, padding: '2px 5px', fontWeight: 900 }}>LINK</span>
        <span>&gt;</span>
        <span>Paste</span>
      </div>
    </div>
  );
}

function openStore() {
  const platform = mobilePlatform();
  window.open(platform === 'ios' ? iosStoreUrl : androidStoreUrl, '_blank', 'noopener,noreferrer');
}

/**
 * Card preview, Instagram Story button, and brand share row, like the app's share screen.
 * Back returns to the pick, which can still change; sharing makes the card live and moves on.
 */
export function CardShareScreen({
  shareCode,
  preview,
  storyColor = '#FFDFE8',
  url,
  question,
  title,
  onBack,
  onContinue,
}: {
  shareCode: string;
  preview: ReactNode;
  /** The card's colour; the Story background is a lighter tint of it. */
  storyColor?: string;
  url: string;
  question: string;
  title?: string;
  onBack?: () => void;
  onContinue: () => void;
}) {
  const storyRef = useRef<HTMLDivElement>(null);
  const storyImage = useRef<Promise<File | null>>(Promise.resolve(null));
  const [showTip, setShowTip] = useState(false);

  // Made ahead of the tap: browsers only allow sharing right after one.
  useEffect(() => {
    if (!storyRef.current) return;
    storyImage.current = renderStoryImage(storyRef.current).catch(() => null);
  }, [shareCode]);

  const shareStory = async () => {
    setShowTip(false);
    const image = await storyImage.current;
    if (!image) {
      showToast("Couldn't create the story image. The link is copied.");
      return;
    }
    const outcome = await shareStoryImage(image);
    if (outcome === 'cancelled') return;
    if (outcome === 'saved') showToast('Image saved. Add it to your Instagram Story.');
    trackShare(shareCode, 'instagram');
    onContinue();
  };

  const shell: CSSProperties = {
    minHeight: '100dvh',
    background: ui.cream,
    fontFamily: ui.body,
    color: ui.ink,
    display: 'flex',
    justifyContent: 'center',
  };

  return (
    <div style={shell}>
      <SpinKeyframes />
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          minHeight: '100dvh',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          padding: '12px 18px 24px',
        }}
      >
        {onBack && (
          <button
            type="button"
            aria-label="Back"
            onClick={onBack}
            style={{ alignSelf: 'flex-start', width: 44, height: 44, background: 'none', border: 'none', padding: 0, textAlign: 'left', fontSize: 30, lineHeight: 1, color: ui.ink, cursor: 'pointer' }}
          >
            ‹
          </button>
        )}
        {title ? (
          <p
            style={{
              margin: '0 0 8px',
              textAlign: 'center',
              fontFamily: ui.heading,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: -0.8,
              color: ui.ink,
            }}
          >
            {title}
          </p>
        ) : null}

        {/* Top aligned. The bottom padding covers the tilted card's overhang (about 18px), leaving a 20px gap. */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '0 6px 38px',
            boxSizing: 'border-box',
          }}
        >
          {preview}
        </div>

        <StoryButton
          onClick={() => {
            void copyLink(url);
            if (storyTipHidden()) void shareStory();
            else setShowTip(true);
          }}
        />

        {/* Pushes the share row to the bottom, like a footer. */}
        <div style={{ flex: 1, minHeight: 22 }} />

        <ShareDestinationRow shareCode={shareCode} url={url} question={question} onShared={onContinue} />
      </div>

      {showTip && <StoryTipSheet onOpen={() => void shareStory()} onClose={() => setShowTip(false)} />}

      {/* Off screen: the 9:16 picture that is shared to the Story. */}
      <div aria-hidden="true" style={{ position: 'fixed', left: -10000, top: 0 }}>
        <div
          ref={storyRef}
          style={{
            width: STORY_WIDTH,
            height: STORY_HEIGHT,
            boxSizing: 'border-box',
            padding: '0 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 40,
            background: `color-mix(in srgb, ${storyColor} 65%, white)`,
            fontFamily: ui.body,
            color: ui.ink,
          }}
        >
          <div style={{ width: '100%' }}>{preview}</div>
          <AddLinkHint />
        </div>
      </div>
    </div>
  );
}

/** After the card is shared: confirmation, share row, and the app download card. */
export function CardLiveScreen({
  shareCode,
  url,
  question,
  onStay,
}: {
  shareCode: string;
  url: string;
  question: string;
  onStay: () => void;
}) {
  return (
    <div style={{ minHeight: '100dvh', background: ui.cream, fontFamily: ui.body, color: ui.ink, display: 'flex', justifyContent: 'center' }}>
      <SpinKeyframes />
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          minHeight: '100dvh',
          boxSizing: 'border-box',
          padding: '36px 22px 28px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: '#D8F3E4',
            color: '#1B8A45',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12.5l4.2 4.2L19 7.2" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h1
          style={{
            margin: '18px 0 0',
            fontFamily: "'Outfit', 'Inter', sans-serif",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: -0.6,
            lineHeight: 1.08,
          }}
        >
          Your card is live.
          <br />
          Answers are on the way.
        </h1>

        <p style={{ margin: '28px 0 14px', textAlign: 'center', fontSize: 15, fontWeight: 700 }}>Share with more friends</p>
        <ShareDestinationRow shareCode={shareCode} url={url} question={question} />

        <div style={{ flex: 1, minHeight: 28 }} />

        <div
          style={{
            background: '#fff',
            borderRadius: 24,
            padding: '22px 16px 16px',
            textAlign: 'center',
            boxShadow: '0 8px 24px rgba(27, 20, 24, 0.06)',
          }}
        >
          <p style={{ margin: 0, fontFamily: ui.heading, fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>
            See your results in the app
          </p>
          <p style={{ margin: '6px 0 16px', fontSize: 14, color: ui.muted }}>Get Yakku. Your card is waiting there.</p>
          <button
            type="button"
            onClick={openStore}
            style={{
              width: '100%',
              height: 52,
              border: 'none',
              borderRadius: 999,
              background: ui.raspberry,
              color: '#fff',
              fontWeight: 700,
              fontSize: 16,
              cursor: 'pointer',
              fontFamily: ui.body,
            }}
          >
            Get Yakku
          </button>
        </div>

        <button
          type="button"
          onClick={onStay}
          style={{
            background: 'none',
            border: 'none',
            color: ui.muted,
            fontWeight: 600,
            cursor: 'pointer',
            padding: '16px 8px 0',
            fontFamily: ui.body,
            fontSize: 15,
          }}
        >
          Stay on the web
        </button>
      </div>
    </div>
  );
}

export default CardShareScreen;
