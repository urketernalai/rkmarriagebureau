import type { Metadata } from 'next';
import DashboardClient from '@/components/instagram-automation/DashboardClient';

export const metadata: Metadata = {
  title: 'Neural Pulse AI — Autonomous Instagram News Automation',
  description:
    'Enterprise AI Instagram media command center: daily AI news research, viral scoring, 5-slide futuristic carousel generation, captions, and 9:00 AM automated publishing.',
};

export default function InstagramAutomationPage() {
  return <DashboardClient />;
}
