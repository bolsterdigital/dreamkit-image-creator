export const productionOrigin = 'https://beeldmaker.dreamkit.eu';
export const analyticsEndpoint = 'https://analytics.dreamkit.eu/api/event';

/** Only the two public, content-free events accepted by our Plausible site. */
export async function track(name: 'pageview' | 'PNG Download') {
  if (window.location.origin !== productionOrigin) return;
  try {
    await fetch(analyticsEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        name,
        domain: 'beeldmaker.dreamkit.eu',
        url: productionOrigin + '/editor',
      }),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      mode: 'cors',
      keepalive: true,
    });
  } catch {
    // The editor and download never depend on analytics or retry a failed event.
  }
}
