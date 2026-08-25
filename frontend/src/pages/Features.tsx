import { BarChart3, Link2, ShieldCheck, Zap } from 'lucide-react';
import Layout from '../components/Layout';

const features = [
  {
    icon: Link2,
    title: 'Short links in one step',
    text: 'Paste a URL and get a short link right away. No account, no setup.',
  },
  {
    icon: BarChart3,
    title: 'Click tracking',
    text: 'Every link counts how many times it has been opened, visible in your recent links.',
  },
  {
    icon: ShieldCheck,
    title: 'Preview before you go',
    text: 'Short links open an interstitial that shows the destination before redirecting.',
  },
  {
    icon: Zap,
    title: 'Serverless by design',
    text: 'Runs on AWS Lambda, API Gateway, and DynamoDB, so it scales down to zero when idle.',
  },
];

export default function Features() {
  return (
    <Layout>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Features</h1>
      <p className="mt-3 text-gray-500 max-w-lg">
        ShortlyFree keeps URL shortening to the essentials.
      </p>

      <div className="mt-10 grid sm:grid-cols-2 gap-x-8 gap-y-8">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title}>
            <div className="w-10 h-10 rounded-lg bg-accent-50 flex items-center justify-center">
              <Icon size={18} className="text-accent-600" />
            </div>
            <h2 className="mt-3 font-semibold text-ink">{title}</h2>
            <p className="mt-1 text-sm text-gray-500 leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    </Layout>
  );
}
