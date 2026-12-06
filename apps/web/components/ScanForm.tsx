'use client';

import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Link as LinkIcon, Mail, MessageSquare, Search, Trash2 } from 'lucide-react';
import {
  MAX_IMAGE_BYTES,
  type AllowedImageMime,
  type ScanRequest,
  type ScanType,
} from '@scam-shield/shared';
import { useI18n } from '../lib/i18n';
import { Button } from './Button';

interface ScanFormProps {
  loading: boolean;
  onSubmit: (payload: ScanRequest) => void;
  onClear: () => void;
}

const ALLOWED_MIMES = new Set<string>(['image/png', 'image/jpeg', 'image/webp']);

export function ScanForm({ loading, onSubmit, onClear }: ScanFormProps) {
  const { language, t } = useI18n();
  const [activeTab, setActiveTab] = useState<ScanType>('text');
  const [textContent, setTextContent] = useState('');
  const [urlValue, setUrlValue] = useState('');
  const [emailHeaders, setEmailHeaders] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [imageMime, setImageMime] = useState<AllowedImageMime>('image/png');
  const [imageName, setImageName] = useState('');
  const [caption, setCaption] = useState('');
  const [fieldError, setFieldError] = useState('');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabs: Array<{ id: ScanType; label: string; icon: React.ReactNode }> = [
    { id: 'text', label: t.tabs.text, icon: <MessageSquare size={16} aria-hidden="true" /> },
    { id: 'url', label: t.tabs.url, icon: <LinkIcon size={16} aria-hidden="true" /> },
    { id: 'email', label: t.tabs.email, icon: <Mail size={16} aria-hidden="true" /> },
    { id: 'screenshot', label: t.tabs.screenshot, icon: <ImageIcon size={16} aria-hidden="true" /> },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIndex =
      e.key === 'ArrowRight'
        ? (index + 1) % tabs.length
        : (index - 1 + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];
    if (nextTab) {
      setActiveTab(nextTab.id);
      setFieldError('');
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleFileChange = (file: File | undefined) => {
    setFieldError('');
    if (!file) return;
    if (!ALLOWED_MIMES.has(file.type) || file.size > MAX_IMAGE_BYTES) {
      setFieldError(t.errors.invalidFile);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageBase64(reader.result);
        setImageMime(file.type as AllowedImageMime);
        setImageName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError('');

    if (activeTab === 'text') {
      if (!textContent.trim()) return setFieldError(t.errors.emptyInput);
      onSubmit({ type: 'text', content: textContent.trim(), language });
    } else if (activeTab === 'url') {
      if (!urlValue.trim()) return setFieldError(t.errors.emptyInput);
      onSubmit({ type: 'url', url: urlValue.trim(), language });
    } else if (activeTab === 'email') {
      if (!emailBody.trim()) return setFieldError(t.errors.emptyInput);
      onSubmit({
        type: 'email',
        headers: emailHeaders.trim(),
        body: emailBody.trim(),
        language,
      });
    } else {
      if (!imageBase64) return setFieldError(t.errors.emptyInput);
      onSubmit({
        type: 'screenshot',
        imageBase64,
        mimeType: imageMime,
        caption: caption.trim() || undefined,
        language,
      });
    }
  };

  const applySample = (kind: 'danger' | 'suspicious' | 'safe') => {
    setFieldError('');
    setActiveTab('text');
    if (kind === 'danger') {
      setTextContent(
        'URGENT: Dear SBI customer, your YONO KYC is expired and account will be blocked within 24 hours. Share OTP or update immediately at https://sbi-kyc-update.xyz/login',
      );
    } else if (kind === 'suspicious') {
      setTextContent(
        'Congratulations! You won ₹4,999 UPI cashback reward. Tap https://bit.ly/claim-upi-now to claim before midnight.',
      );
    } else {
      setTextContent(
        'Your A/c XX4812 is debited for INR 250.00 via UPI on 06-Dec-26. If not done by you, call 1800-11-2211 or check your official bank app.',
      );
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--glass-border)',
    backgroundColor: 'var(--surface)',
    color: 'var(--text)',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="glass-card"
      style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      {/* Tablist */}
      <div
        role="tablist"
        aria-label="Scan input type"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '8px',
        }}
      >
        {tabs.map((tab, index) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              onClick={() => {
                setActiveTab(tab.id);
                setFieldError('');
              }}
              style={{
                minHeight: '44px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                border: selected ? '1px solid var(--primary)' : '1px solid var(--glass-border)',
                backgroundColor: selected ? 'var(--primary)' : 'var(--surface)',
                color: selected ? 'var(--primary-text)' : 'var(--text)',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div
        role="tabpanel"
        id={`tabpanel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
      >
      {activeTab === 'text' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label htmlFor="scan-text-input" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
            {t.form.textLabel}
          </label>
          <textarea
            id="scan-text-input"
            rows={5}
            maxLength={10000}
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder={t.form.textPlaceholder}
            aria-describedby={fieldError ? 'scan-form-error' : undefined}
            style={{ ...inputStyle, resize: 'vertical' }}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t.form.samplesLabel}</span>
            <Button size="sm" variant="secondary" onClick={() => applySample('danger')}>
              {t.form.sampleDanger}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => applySample('suspicious')}>
              {t.form.sampleSuspicious}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => applySample('safe')}>
              {t.form.sampleSafe}
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'url' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label htmlFor="scan-url-input" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
            {t.form.urlLabel}
          </label>
          <input
            id="scan-url-input"
            type="text"
            maxLength={2048}
            value={urlValue}
            onChange={(e) => setUrlValue(e.target.value)}
            placeholder={t.form.urlPlaceholder}
            aria-describedby={fieldError ? 'scan-form-error' : undefined}
            style={inputStyle}
          />
        </div>
      )}

      {activeTab === 'email' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="scan-email-headers" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
              {t.form.emailHeadersLabel}
            </label>
            <textarea
              id="scan-email-headers"
              rows={3}
              maxLength={10000}
              value={emailHeaders}
              onChange={(e) => setEmailHeaders(e.target.value)}
              placeholder={t.form.emailHeadersPlaceholder}
              style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="scan-email-body" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
              {t.form.emailBodyLabel}
            </label>
            <textarea
              id="scan-email-body"
              rows={4}
              maxLength={10000}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              placeholder={t.form.emailBodyPlaceholder}
              aria-describedby={fieldError ? 'scan-form-error' : undefined}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>
        </div>
      )}

      {activeTab === 'screenshot' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label htmlFor="scan-file-input" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
            {t.form.screenshotLabel}
          </label>
          <input
            id="scan-file-input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
            style={inputStyle}
          />
          {imageName && (
            <div style={{ fontSize: '0.85rem', color: 'var(--safe)' }}>Selected: {imageName}</div>
          )}
          <label htmlFor="scan-caption-input" style={{ fontWeight: 600, fontSize: '0.92rem' }}>
            {t.form.screenshotCaptionLabel}
          </label>
          <input
            id="scan-caption-input"
            type="text"
            maxLength={500}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={t.form.screenshotCaptionPlaceholder}
            style={inputStyle}
          />
        </div>
      )}
      </div>

      {fieldError && (
        <div
          id="scan-form-error"
          role="alert"
          style={{
            color: 'var(--danger)',
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          {fieldError}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'flex-end' }}>
        <Button
          variant="ghost"
          icon={<Trash2 size={16} aria-hidden="true" />}
          disabled={loading}
          onClick={() => {
            setTextContent('');
            setUrlValue('');
            setEmailHeaders('');
            setEmailBody('');
            setImageBase64('');
            setImageName('');
            setCaption('');
            setFieldError('');
            onClear();
          }}
        >
          {t.form.clearButton}
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          icon={<Search size={18} aria-hidden="true" />}
        >
          {loading ? t.form.scanningButton : t.form.scanButton}
        </Button>
      </div>
    </form>
  );
}
