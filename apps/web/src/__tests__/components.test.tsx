import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ScanResult } from '@scam-shield/shared';
import { Header } from '../../components/Header';
import { ResultPanel } from '../../components/ResultPanel';
import { ScanForm } from '../../components/ScanForm';
import { I18nProvider } from '../../lib/i18n';

const SAMPLE_RESULT: ScanResult = {
  scanId: 'scan-123',
  inputType: 'text',
  language: 'en',
  source: 'hybrid',
  cached: false,
  defangedLinks: ['hxxps://sbi-kyc[.]xyz/login'],
  durationMs: 42,
  verdict: 'Dangerous',
  riskScore: 85,
  summary: 'High risk of a UPI/KYC phishing scam.',
  redFlags: [
    {
      id: 'rule-otp-pin-request',
      title: 'Asks for OTP, UPI PIN, or CVV',
      description: 'Banks never ask for OTP or UPI PIN.',
      matchedExcerpt: 'Share OTP',
      severity: 'high',
    },
  ],
  actions: ['Do not click any links.', 'Call 1930 immediately if scammed.'],
  spotTip: 'Never enter UPI PIN to receive money.',
};

describe('Frontend components', () => {
  it('renders ResultPanel in correct order with defanged non-clickable links', () => {
    const onCopy = vi.fn();
    const { container } = render(
      <I18nProvider>
        <ResultPanel result={SAMPLE_RESULT} onCopy={onCopy} />
      </I18nProvider>,
    );

    expect(screen.getByText('Dangerous')).toBeInTheDocument();
    expect(screen.getByText('Why this looks risky')).toBeInTheDocument();
    expect(screen.getByText('What you should do')).toBeInTheDocument();
    expect(screen.getByText('How to spot this scam next time')).toBeInTheDocument();
    expect(screen.getByText('hxxps://sbi-kyc[.]xyz/login')).toBeInTheDocument();
    // Ensure zero <a> tags are rendered for scanned links
    expect(container.querySelectorAll('a').length).toBe(0);
  });

  it('switches language in Header and updates html lang attribute', () => {
    const onNotify = vi.fn();
    render(
      <I18nProvider>
        <Header onNotify={onNotify} />
      </I18nProvider>,
    );

    const hindiBtn = screen.getByRole('button', { name: 'हिन्दी' });
    fireEvent.click(hindiBtn);
    expect(document.documentElement.lang).toBe('hi');
    expect(onNotify).toHaveBeenCalled();
  });

  it('validates empty ScanForm submission with accessible alert', () => {
    const onSubmit = vi.fn();
    render(
      <I18nProvider>
        <ScanForm loading={false} onSubmit={onSubmit} onClear={() => {}} />
      </I18nProvider>,
    );

    const submitBtn = screen.getByRole('button', { name: /Scan for Scams/i });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('toggles theme in Header and notifies user', () => {
    const onNotify = vi.fn();
    render(
      <I18nProvider>
        <Header onNotify={onNotify} />
      </I18nProvider>,
    );

    const themeBtn = screen.getByRole('button', { name: /Switch to (dark|light) mode/i });
    fireEvent.click(themeBtn);
    expect(onNotify).toHaveBeenCalledWith('Theme updated');
  });

  it('submits url, email, and screenshot tabs in ScanForm', () => {
    const onSubmit = vi.fn();
    render(
      <I18nProvider>
        <ScanForm loading={false} onSubmit={onSubmit} onClear={() => {}} />
      </I18nProvider>,
    );

    // URL tab
    const urlTab = screen.getByRole('tab', { name: /URL \/ Link/i });
    fireEvent.click(urlTab);
    fireEvent.change(screen.getByLabelText(/Enter website or payment link/i), {
      target: { value: 'https://sbi-kyc.xyz' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Scan for Scams/i }));
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'url',
      url: 'https://sbi-kyc.xyz',
      language: 'en',
    });

    // Email tab via ArrowRight keyboard navigation
    fireEvent.keyDown(urlTab, { key: 'ArrowRight' });
    fireEvent.change(screen.getByLabelText(/Email headers/i), {
      target: { value: 'From: test@gmail.com' },
    });
    fireEvent.change(screen.getByLabelText(/Email body/i), {
      target: { value: 'Share OTP now' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Scan for Scams/i }));
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'email',
      headers: 'From: test@gmail.com',
      body: 'Share OTP now',
      language: 'en',
    });

    // Screenshot tab
    const screenshotTab = screen.getByRole('tab', { name: /Screenshot/i });
    fireEvent.click(screenshotTab);
    expect(screen.getByLabelText(/Upload a screenshot/i)).toBeInTheDocument();
  });
});
