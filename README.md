# Stop the Scroll

A small, local Chrome extension that makes YouTube easier to use intentionally.

## A little note

🤪 Made this to stop my YouTube Shorts addiction (esp on my laptop). Shared here for my fellow doomscrollers. 🤪

Enabled by default:
- Hide the Home feed, while keeping search, subscriptions, playlists, and direct video links.
- Hide Shorts shelves and navigation; leave direct Shorts pages for Home.
- Hide watch-page recommendations, comments, and end-screen suggestions.
- Switch off YouTube's autoplay control and cancel its up-next countdown when detected.

Every setting has a switch in the popup. Turning focus mode off restores the hidden interface. Autoplay stays off until you turn it back on in YouTube.

## Browser compatibility

Checked on macOS on 11 December 2026. “Expected” means the browser supports Chrome-style extensions; it does **not** mean this extension has passed a live test there.

| Browser | Status for this extension |
| --- | --- |
| Google Chrome (desktop) | **Live tested.** Home filtering, focus switch, search, video playback, comments/sidebar hiding, autoplay suppression, and Shorts redirect worked. The newer end-screen layout needed the fix in v1.0.1; that fix passed a separate browser regression check. |
| Brave (desktop) | **Live tested on Brave 1.100.59 (Chromium 158).** v1.0.1 loaded successfully; Home hiding, popup settings, the focus switch, search, playback, autoplay-off state, direct Shorts redirect, and end-screen suggestion hiding worked. See the Shorts visibility limitation below. |
| Microsoft Edge (desktop) | **Expected, untested.** Edge is not installed on the test Mac. |
| Vivaldi / Opera (desktop) | **Expected, untested.** Neither is installed on the test Mac. |
| Firefox (desktop) | **Not supported as-is.** A Firefox port and live test are still needed; this version uses Promise-based `chrome.storage` calls, while Firefox's `chrome` compatibility namespace uses callbacks. |
| Safari (Mac) | **Live smoke-tested on Safari 26.3.1.** v1.0.1 loaded through Safari’s temporary-extension loader. Home hiding, the popup, saving settings, focus switching, search, and direct Shorts redirects worked. Autoplay showed off on a watch page. Main-video playback beyond pre-roll ads and end-screen behavior were not fully verified. A temporary Xcode wrapper also built, but this repo does not ship a Safari app. |
| Mobile browsers / YouTube app | **Not tested or supported by this build.** It targets desktop YouTube pages, not the YouTube app. |

### Safari on Mac: temporary developer installation

This was tested on Safari 26.3.1; older versions may not offer the same loader.

1. Open **Safari → Settings → Advanced** and enable **Show features for web developers**.
2. Open **Developer → Add Temporary Extension…**. Complete the macOS authentication prompt yourself if requested.
3. Select this project's **extension** folder. The test enabled **Allow unsigned extensions**; this is a developer setup, not an App Store installation.
4. Open YouTube, click **Stop the Scroll** in Safari's toolbar, and allow access **on YouTube only**. **Allow for One Day** was sufficient for the test.
5. Reload YouTube. The popup controls the same settings as the Chrome version.

To undo the developer setup, uninstall the temporary extension in **Safari → Settings → Extensions**, turn off **Allow unsigned extensions**, and restore the web developer preference if you no longer need it. The test installation and changed developer settings were removed/restored afterward.

For app-based Safari distribution, a separate packaged Safari web extension is needed. Apple's packager generated an Xcode project and it built with Xcode 26.5 after aligning its generated app/extension bundle identifiers. It also warned about missing icons. This packaging experiment is not a ready-to-install Safari release.

**Known Shorts visibility limitation:** some Shorts tiles still appeared in search results in Brave and Safari, and Safari’s signed-out YouTube layout still showed a Shorts sidebar entry. Opening a direct Shorts URL redirected to Home in both browsers. Do not assume every Shorts shelf or entry point is hidden; YouTube layout differences can leave visible tiles even when navigation is blocked.

Browser references: [Brave extension support](https://support.brave.app/hc/en-us/articles/360017909112-How-can-I-add-extensions-to-Brave), [Edge sideloading](https://learn.microsoft.com/microsoft-edge/extensions-chromium/getting-started/extension-sideloading), [Vivaldi extensions](https://help.vivaldi.com/desktop/appearance-customization/extensions/), [Opera extensions](https://help.opera.com/en/latest/customization/), [Firefox API differences](https://extensionworkshop.com/documentation/develop/browser-compatibility/), and [Safari packaging](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari).

## Install in Chrome, Brave, Edge, Vivaldi, or Opera

1. Download or clone this repository to a folder you will keep.
2. Open your browser's extensions page: `chrome://extensions`, `brave://extensions`, `edge://extensions`, `vivaldi://extensions`, or `opera://extensions`.
3. Enable **Developer mode** in the top right.
4. Choose **Load unpacked**, then select the **extension** folder inside this project.
5. Reload any already-open YouTube tabs. Pin **Stop the Scroll** using your browser's extensions menu.

Click the extension icon to change settings. They apply to open YouTube tabs automatically. After updating the source files, click the extension's reload button on your browser's extensions page, then reload YouTube.

## Privacy and permissions

Only the `storage` permission is requested. The content script runs on desktop `youtube.com` and `www.youtube.com`. Settings are stored locally in Chrome. No analytics, remote code, accounts, or external network requests are included.

## Scope and limits

This is a personal distraction filter, not a parental-control lock or an ad blocker. It does not classify video languages or block channels or keywords. You can turn it off at any time. Mobile YouTube and embedded players are outside its scope. Playlist progression is separate from YouTube's autoplay switch and is not blocked.

YouTube changes its page structure regularly. Selectors may need updates, and autoplay suppression depends on YouTube exposing its existing control. CSS hides new matching content as it appears; a batched observer handles navigation and player updates. At page startup the default focus settings apply until local settings finish loading.

## Development

No install or build step is required. Use Node 18+ and run:

```sh
npm test
```

Tests exercise settings, navigation, Shorts redirects, mutation batching, and manifest boundaries in a simulated DOM. Verify selectors and player behavior on live YouTube after UI changes.

Built using Chrome's [Manifest V3 content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) and [local storage](https://developer.chrome.com/docs/extensions/reference/api/storage).
