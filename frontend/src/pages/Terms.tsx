import Layout from '../components/Layout';

export default function Terms() {
  return (
    <Layout>
      <h1 className="text-3xl font-bold tracking-tight text-ink">Terms of Use</h1>

      <div className="mt-6 space-y-6 text-gray-600 leading-relaxed max-w-lg">
        <p>
          ShortlyFree is a free, open-source demo project provided as is, without warranty of any
          kind and without any uptime guarantee.
        </p>

        <section>
          <h2 className="font-semibold text-ink">Acceptable use</h2>
          <p className="mt-2">
            Do not use ShortlyFree to shorten links to malware, phishing pages, or content that is
            illegal where you live. Links that are reported for abuse may be removed without notice.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink">Availability</h2>
          <p className="mt-2">
            Links may be removed at any time, and the service may be taken offline without notice.
            Do not rely on ShortlyFree for anything permanent or business critical.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink">Rate limits</h2>
          <p className="mt-2">
            Usage is rate limited to keep the free tier sustainable. If you hit a limit, wait a
            moment and try again.
          </p>
        </section>
      </div>
    </Layout>
  );
}
