import { Metadata } from 'next';
import { SubscriptionsDashboard } from '@/components/features/system-admin/billing/subscriptions/SubscriptionsDashboard';

export const metadata: Metadata = {
  title: 'Subscription Management | Biashara One Admin',
  description: 'Manage tenant subscriptions, payments, and upgrade requests.',
};

export default function SubscriptionsPage() {
  return (
    <main className="min-h-screen bg-background">
      <SubscriptionsDashboard />
    </main>
  );
}
