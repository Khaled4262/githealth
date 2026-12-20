/**
 * Privacy and terms text. `PrivacyTerms` is the text itself, shared by the
 * last tutorial step and by `PrivacyNotice`, the collapsible version shown in
 * Settings > More above the delete button.
 */
export function PrivacyTerms() {
  return (
    <>
      <h4 className="privacy-notice__heading">Privacy</h4>
      <ul>
        <li>
          Everything you enter (days, PRs, bodyweight, photos) is saved only in this browser, on this device.
        </li>
        <li>
          GitHealth has no account, no server, no analytics and no tracking. It collects nothing about you.
        </li>
        <li>
          The one exception is weather, and only if you set a city: the city name (to find it) and its
          coordinates (for the forecast) go to Open-Meteo, a free weather service. No location access, cookies
          or IDs are sent. Remove the city to stop it.
        </li>
        <li>
          Photos are shrunk and re-saved before storing, which also removes hidden details such as location.
        </li>
        <li>The browser extension asks for no permissions and can&apos;t read the websites you visit.</li>
        <li>
          Data isn&apos;t encrypted. Anyone using this browser profile can see it, and backup files you export
          are plain text, so keep them somewhere private.
        </li>
        <li>
          Your data is deleted permanently if you clear this browser&apos;s stored data (cookies and site
          data) for GitHealth, uninstall the extension, or use &quot;Hold to delete from this device&quot; in
          Settings. It can&apos;t be recovered without a backup.
        </li>
      </ul>
      <h4 className="privacy-notice__heading">Terms</h4>
      <ul>
        <li>GitHealth is provided as is, without any warranty. Use it at your own risk.</li>
        <li>It is a personal tracker, not medical or training advice.</li>
        <li>You are responsible for keeping backups of your data.</li>
      </ul>
    </>
  );
}

export default function PrivacyNotice() {
  return (
    <details className="privacy-notice">
      <summary className="privacy-notice__toggle">Privacy &amp; terms</summary>
      <div className="privacy-notice__body">
        <PrivacyTerms />
      </div>
    </details>
  );
}
