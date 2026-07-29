/**
 * Cute room mascot icons for different sections
 */
export const MascotIcon = ({ type = 'vibe', size = 'md' }) => {
  const sizes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
    xl: 'text-8xl',
  };

  const mascots = {
    vibe: '🎵',      // Room vibe/snaps section
    chores: '🧹',    // Chores section
    money: '💰',     // Expenses/settlements section
    team: '👥',      // Roommates section
    song: '🎶',      // Room song section
    snap: '📸',      // Snaps section
    celebrate: '🎉', // Celebrations
    food: '🍕',      // Food/kitchen related
    clean: '✨',     // Cleaning achievements
    payment: '💳',   // Payment reminders
  };

  return <span className={`${sizes[size]} select-none`}>{mascots[type] || mascots.vibe}</span>;
};

export const SectionHeader = ({ 
  title, 
  mascot = 'vibe', 
  description = '',
  action = null 
}) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <MascotIcon type={mascot} size="lg" />
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h2>
          {description && (
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {description}
            </p>
          )}
        </div>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};

/**
 * Cute floating mascot emoji decoration
 */
export const FloatingMascot = ({ emoji = '🎵', duration = 15 }) => {
  return (
    <div
      className="fixed pointer-events-none opacity-20 select-none"
      style={{
        animation: `float ${duration}s infinite ease-in-out`,
      }}
    >
      <span className="text-6xl">{emoji}</span>
    </div>
  );
};

export default MascotIcon;
