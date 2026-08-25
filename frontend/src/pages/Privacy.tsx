import Layout from '../components/Layout';

export default function Privacy() {
  return (
    <Layout>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Privacy</h1>

      <div className="mt-6 space-y-4 text-gray-600 leading-relaxed max-w-lg">
        <p>
          For each link we store the original URL, its short code, and a click counter. No accounts,
          no IP logging, no analytics or advertising trackers.
        </p>
        <p>
          Your recent links are tied to a random identifier your browser keeps locally, so the list
          is yours alone and does not follow you to another browser or device.
        </p>
        <p>
          Short links are not secret — anyone with the code can open the link and see where it
          goes. Avoid shortening URLs that contain private information.
        </p>
      </div>
    </Layout>
  );
}
