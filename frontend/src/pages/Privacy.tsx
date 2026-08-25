import Layout from '../components/Layout';

export default function Privacy() {
  return (
    <Layout>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Privacy</h1>

      <div className="mt-6 space-y-6 text-gray-600 leading-relaxed max-w-lg">
        <section>
          <h2 className="font-semibold text-ink">What is stored</h2>
          <p className="mt-2">
            For every link you shorten, ShortlyFree stores the original URL, the generated short
            code, the creation date, a click counter, and the IP address that created it.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink">Why the IP address</h2>
          <p className="mt-2">
            There are no accounts. The IP address is the only way the app can show you the links you
            created, which is why your recent links may differ across networks and devices.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink">Third parties</h2>
          <p className="mt-2">
            Data is stored in AWS DynamoDB and is not sold or shared with third parties. There are
            no advertising or analytics trackers on this site.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink">Public links</h2>
          <p className="mt-2">
            Short links are not secret. Anyone who has the short code can open the link and see its
            destination, so avoid shortening URLs that contain private information.
          </p>
        </section>
      </div>
    </Layout>
  );
}
