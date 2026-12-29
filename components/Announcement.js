export default function Announcement({announcements}) {
  const length = announcements.reduce((sum, item) => sum + item.message.length + item.linkLabel.length + 6, 0);
  const duration = Math.max(14, length / 7);
  return <aside className="announcement-bar" aria-label="Announcements">
    <div className="ticker" tabIndex={0}>
      <p style={{animationDuration:duration+'s'}}>
        {announcements.map(item => (
          <span key={item.id} className={`announcement-${item.tone}`}>
            {item.message}
            {item.linkUrl && <a href={item.linkUrl}>{item.linkLabel} ↗</a>}
          </span>
        ))}
      </p>
    </div>
  </aside>;
}
