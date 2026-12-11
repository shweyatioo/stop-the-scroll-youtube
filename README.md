# Stop the Scroll


A small, local Chrome extension that makes YouTube easier to use intentionally.

## A little note

i made this mainly to deal with my own YouTube Shorts addiction. i'd open YouTube for something useful and somehow end up scrolling through Shorts instead. so this is my little attempt to make it easier to watch what i actually came for, then leave haha.

it's mostly a small thing i built for myself, but i'm putting it here in case anyone else has the same struggle. if it helps you spend a little less time scrolling too, i'd be happy :) hope it's useful!


Enabled by default:
- Hide the Home feed, while keeping search, subscriptions, playlists, and direct video links.
- Hide Shorts shelves and navigation; leave direct Shorts pages for Home.
- Hide watch-page recommendations, comments, and end-screen suggestions.
- Switch off YouTube's autoplay control and cancel its up-next countdown when detected.


Every setting has a switch in the popup. Turning focus mode off restores the hidden interface. Autoplay stays off until you turn it back on in YouTube.


## Install in Chrome


1. Download or clone this repository to a folder you will keep.
2. Open `chrome://extensions`.
3. Enable **Developer mode** in the top right.
4. Choose **Load unpacked**, then select the **extension** folder inside this project.
5. Reload any already-open YouTube tabs. Pin **Stop the Scroll** using Chrome's extensions menu.


Click the extension icon to change settings. They apply to open YouTube tabs automatically. After updating the source files, click the extension's reload button on `chrome://extensions`, then reload YouTube.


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

