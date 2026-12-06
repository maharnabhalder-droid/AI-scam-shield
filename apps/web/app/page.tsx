import { Activity, Lock, Phone, ShieldCheck } from 'lucide-react';
import { ScamShieldClient } from '../components/ScamShieldClient';
import en from '../messages/en.json';

export default function HomePage() {
  const telemetryItems = [
    {
      icon: <Activity size={16} style={{ color: 'var(--safe)' }} aria-hidden="true" />,
      label: en.dashboard.statusOnline,
    },
    {
      icon: <Lock size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />,
      label: en.dashboard.zeroStorage,
    },
    {
      icon: <ShieldCheck size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />,
      label: en.dashboard.ssrfGuard,
    },
    {
      icon: <Phone size={16} style={{ color: 'var(--danger)' }} aria-hidden="true" />,
      label: en.dashboard.helpline,
    },
  ];

  const heroSection = (
    <section
      className="animate-fade-in-up"
      style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <p style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>{en.appSubtitle}</p>
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)' }}>{en.privacyNote}</p>
      </div>

      <div className="telemetry-strip">
        {telemetryItems.map((item) => (
          <div
            key={item.label}
            className="glass-card"
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.84rem',
              fontWeight: 600,
            }}
          >
            {item.icon}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </section>
  );

  return <ScamShieldClient heroSection={heroSection} />;
}
