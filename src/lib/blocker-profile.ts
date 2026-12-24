/**
 * PROTOTYPE ONLY.
 * This file builds a sample Apple configuration profile. It does not install
 * anything and it must not be treated as a live filter.
 *
 * The real blocker is ours: a blanket filter, not a list of sites the person
 * picked. DNS matches known gambling categories and keywords in the hostname.
 * The native blocker uses those same rules and also reads page text.
 * It does not depend on Gamban or BetBlocker. See docs/BLOCKER_PLAN.md.
 *
 * Do not install the sample profile on a phone. The hostname does not serve
 * a resolver in this demo, and a real install could interrupt network access.
 */

export const DNS_HOSTNAME = "dns.betonyourself.app";
export const DOH_URL = `https://${DNS_HOSTNAME}/dns-query`;

export function iosProfileXml(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadDisplayName</key>
  <string>Bet On Yourself DNS (sample)</string>
  <key>PayloadDescription</key>
  <string>SAMPLE ONLY. Do not install. Blanket gambling filter: known categories plus keywords in the domain name. Points DNS at ${DNS_HOSTNAME}, which is not a live resolver in this prototype. Page text is enforced only by the native blocker.</string>
  <key>PayloadIdentifier</key>
  <string>app.betonyourself.dns.sample</string>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>8C1A6B4E-3E0A-4C1A-9F2D-6B7E1A0C4D22</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>PayloadType</key>
      <string>com.apple.dnsSettings.managed</string>
      <key>PayloadIdentifier</key>
      <string>app.betonyourself.dns.sample.dns</string>
      <key>PayloadUUID</key>
      <string>A91E2C70-11B4-4E8A-BC55-2F0D8A6E7719</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
      <key>PayloadDisplayName</key>
      <string>Gambling blocklist DNS</string>
      <key>DNSSettings</key>
      <dict>
        <key>DNSProtocol</key>
        <string>HTTPS</string>
        <key>ServerURL</key>
        <string>${DOH_URL}</string>
      </dict>
    </dict>
  </array>
</dict>
</plist>
`;
}

export function downloadSampleProfile(): void {
  const blob = new Blob([iosProfileXml()], { type: "application/x-apple-aspen-config" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "BetOnYourself-DNS-SAMPLE.mobileconfig";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
