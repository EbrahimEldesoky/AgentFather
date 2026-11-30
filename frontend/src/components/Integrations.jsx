import {
  IconAWS,
  IconDiscord,
  IconDocker,
  IconFacebook,
  IconGitHub,
  IconGmail,
  IconGoogleCalendar,
  IconGoogleDocs,
  IconGoogleDrive,
  IconGoogleForms,
  IconGoogleMeet,
  IconGoogleSheets,
  IconInstagram,
  IconJira,
  IconLinkedIn,
  IconMake,
  IconNotion,
  IconPinterest,
  IconReddit,
  IconSlack,
  IconSnapchat,
  IconTelegram,
  IconThreads,
  IconTikTok,
  IconVercel,
  IconVSCode,
  IconWhatsApp,
  IconX,
  IconYouTube,
  IconZapier,
} from './Icons';

const BUSINESS_TILES = [
  { id: 'whatsapp', name: 'WhatsApp', icon: <IconWhatsApp />, action: 'connect' },
  { id: 'gmail', name: 'Gmail', icon: <IconGmail />, action: 'soon' },
  { id: 'telegram', name: 'Telegram', icon: <IconTelegram />, action: 'soon' },
  { id: 'gdrive', name: 'Google Drive', icon: <IconGoogleDrive />, action: 'soon' },
  { id: 'gdocs', name: 'Google Docs', icon: <IconGoogleDocs />, action: 'soon' },
  { id: 'gsheets', name: 'Google Sheets', icon: <IconGoogleSheets />, action: 'soon' },
  { id: 'gcalendar', name: 'Google Calendar', icon: <IconGoogleCalendar />, action: 'soon' },
  { id: 'gmeet', name: 'Google Meet', icon: <IconGoogleMeet />, action: 'soon' },
  { id: 'gforms', name: 'Google Forms', icon: <IconGoogleForms />, action: 'soon' },
  { id: 'youtube', name: 'YouTube', icon: <IconYouTube />, action: 'soon' },
];

const SOCIAL_TILES = [
  { id: 'facebook', name: 'Facebook', icon: <IconFacebook />, action: 'soon' },
  { id: 'instagram', name: 'Instagram', icon: <IconInstagram />, action: 'soon' },
  { id: 'x', name: 'X (Twitter)', icon: <IconX />, action: 'soon' },
  { id: 'tiktok', name: 'TikTok', icon: <IconTikTok />, action: 'soon' },
  { id: 'linkedin', name: 'LinkedIn', icon: <IconLinkedIn />, action: 'soon' },
  { id: 'snapchat', name: 'Snapchat', icon: <IconSnapchat />, action: 'soon' },
  { id: 'pinterest', name: 'Pinterest', icon: <IconPinterest />, action: 'soon' },
  { id: 'reddit', name: 'Reddit', icon: <IconReddit />, action: 'soon' },
  { id: 'discord', name: 'Discord', icon: <IconDiscord />, action: 'soon' },
  { id: 'threads', name: 'Threads', icon: <IconThreads />, action: 'soon' },
];

const DEV_TILES = [
  { id: 'github', name: 'GitHub', icon: <IconGitHub />, action: 'soon' },
  { id: 'vscode', name: 'VS Code', icon: <IconVSCode />, action: 'soon' },
  { id: 'slack', name: 'Slack', icon: <IconSlack />, action: 'soon' },
  { id: 'jira', name: 'Jira', icon: <IconJira />, action: 'soon' },
  { id: 'notion', name: 'Notion', icon: <IconNotion />, action: 'soon' },
  { id: 'zapier', name: 'Zapier', icon: <IconZapier />, action: 'soon' },
  { id: 'make', name: 'Make', icon: <IconMake />, action: 'soon' },
  { id: 'aws', name: 'AWS', icon: <IconAWS />, action: 'soon' },
  { id: 'docker', name: 'Docker', icon: <IconDocker />, action: 'soon' },
  { id: 'vercel', name: 'Vercel', icon: <IconVercel />, action: 'soon' },
];

export function IntegrationCategories({ t, verifiedWa, onWaClick }) {
  const categories = [
    { key: 'biz', title: t.business, tiles: BUSINESS_TILES },
    { key: 'soc', title: t.socialMedia, tiles: SOCIAL_TILES },
    { key: 'dev', title: t.developers, tiles: DEV_TILES },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
      {categories.map((cat) => (
        <div key={cat.key}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              {cat.title}
            </h3>
            <div style={{ flex: 1, height: '1px', background: 'var(--gray-dark)' }} />
          </div>
          <div className="integration-grid-5">
            {cat.tiles.map((tile) => {
              const isWa = tile.id === 'whatsapp';
              const isLinked = isWa && Boolean(verifiedWa);
              return (
                <div
                  key={tile.id}
                  onClick={isWa ? onWaClick : undefined}
                  className={`integration-tile ${isWa ? 'active-tile' : 'soon-tile'} ${isLinked ? 'linked-tile' : ''}`}
                >
                  {tile.icon}
                  <span className="tile-name">{tile.name}</span>
                  <span className={`tile-badge ${isWa ? 'live' : ''}`}>
                    {isLinked ? t.linked : isWa ? t.connect : t.soon}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
