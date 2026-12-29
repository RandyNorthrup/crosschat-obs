<p align="center">
  <img src="assets/brand/banner.png" alt="CrossChat: every stream chat in one window. Reply everywhere. Theme it on stream." width="100%">
</p>

<p align="center">
  <a href="https://github.com/RandyNorthrup/crosschat-obs/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/RandyNorthrup/crosschat-obs?label=release&color=e3a57b"></a>
  <a href="https://chromewebstore.google.com/detail/crosschat/bnjoldkacppoejikoiccgkblbajbenhj"><img alt="Chrome Web Store" src="https://img.shields.io/chrome-web-store/v/bnjoldkacppoejikoiccgkblbajbenhj?label=Chrome%20Web%20Store&color=4285F4"></a>
  <a href="https://github.com/RandyNorthrup/crosschat-obs/releases"><img alt="Downloads" src="https://img.shields.io/github/downloads/RandyNorthrup/crosschat-obs/total?label=downloads&color=2b9c9a"></a>
  <a href="https://github.com/RandyNorthrup/crosschat-obs/actions/workflows/ci.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/RandyNorthrup/crosschat-obs/ci.yml?branch=main&label=checks"></a>
  <a href="https://www.bestpractices.dev/projects/18899"><img alt="OpenSSF Best Practices" src="https://www.bestpractices.dev/projects/18899/badge"></a>
  <img alt="Runs on Windows, macOS and Linux" src="https://img.shields.io/badge/runs%20on-Windows%20%7C%20macOS%20%7C%20Linux-0078D4">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-b87045"></a>
  <a href="https://github.com/sponsors/RandyNorthrup"><img alt="Sponsor on GitHub" src="https://img.shields.io/badge/sponsor-GitHub-db61a2"></a>
  <a href="https://www.paypal.com/donate/?hosted_button_id=Q9VC7B42R7K82"><img alt="Donate with PayPal" src="https://img.shields.io/badge/donate-PayPal-0070ba"></a>
</p>

**CrossChat** is a free companion for OBS Studio, Streamlabs Desktop or [any other streaming app](#other-streaming-apps) when you stream to several platforms at once. It brings **Twitch, YouTube, Kick, X, TikTok, Facebook, Instagram and Rumble** chat into one window and lets you **answer everyone with one message**, or one person on their own platform. It moderates, puts themeable chat and alerts on your stream, and can start and end your X livestream together with OBS. Your phone or another PC can join in.

It runs on your own computer: no account, no CrossChat server, no telemetry.

<p align="center">
  <img src="assets/video/overview.webp" alt="CrossChat in action: a question from YouTube is put on stream, then one reply goes out to every platform at once" width="100%"><br>
  <sub>Left: what viewers see. Right: your CrossChat window. Made-up chat from the built-in demo. <a href="assets/video/overview.mp4"><b>▶ Watch the full tour (MP4)</b></a></sub>
</p>

**Jump to:** [Install](#install) · [Using it](#using-it) · [What each platform supports](#what-each-platform-supports) · [Privacy and security](#privacy-and-security) · [Documentation](#documentation)

## Features

**One chat window for every platform**
- Chat from all eight platforms in one list, with viewer counts, subs, gifts, raids, Super Chats and Rants, and 7TV, BetterTTV and FrankerFaceZ emotes.
- **Questions** are picked out for you, **Answer later** keeps the ones you star, and first-time chatters stand out.
- **Viewer cards** show what someone wrote this stream and in earlier ones.
- **Filters** hide words, viewers, chat commands and bots from your stream without deleting anything.
- **Read aloud** with your computer's own voices, and a searchable **chat history** kept on your PC.

**Reply and moderate from one place**
- Type once to post everywhere, as you, or press **reply** on a message to answer that person on their own platform.
- Quick replies: one-tap lines you edit yourself.
- Delete, time out or ban on Twitch, YouTube and Kick; delete or mute on Rumble; delete comments on Facebook.

**On your stream**
- Four widgets for any app that can show a web page: **chat feed**, **featured message**, **viewer counter** and **alerts**.
- A **Theme Studio** with nine looks to start from, and control over fonts, colors, layout, animation, logos and CSS. A different theme per scene if you like.

**And**
- **[Phone or second PC](docs/COMPANION.md):** pair it with a QR code to read, answer and moderate from there, at home or away through Tailscale.
- **[X Live](#x-live)** goes live and ends with your stream.
- **[Discord](https://github.com/RandyNorthrup/crosschat-obs/wiki/Discord):** a going-live notice, the messages you show on stream, or all chat.

| Live chat | A message's actions | A viewer's card |
|:-:|:-:|:-:|
| <img src="assets/screenshots/chat-dark.png" alt="The CrossChat window: viewers per platform, and chat from every platform in one list" width="260"> | <img src="assets/screenshots/chat-mod.png" alt="One message's actions: reply, show on stream, answer later, read aloud, delete, time out, ban" width="260"> | <img src="assets/screenshots/viewer-card.png" alt="A viewer's card: their messages this stream and in earlier streams, and what you can do" width="260"> |
| **Read aloud** | **On a phone** | **Settings** |
| <img src="assets/screenshots/chat-tts.png" alt="Text-to-speech settings: what to read, from which platforms, voice, speed and volume" width="260"> | <img src="assets/screenshots/companion-phone.png" alt="CrossChat on a phone, with quick replies" width="260"> | <img src="assets/screenshots/settings-channels.png" alt="Settings: your channels and the streaming app" width="260"> |

<p align="center"><img src="assets/screenshots/obs-window.png" alt="OBS while it streams: CrossChat's widgets in the scene, and its chat docked on the right" width="100%"></p>
<p align="center"><img src="assets/screenshots/studio.png" alt="The Theme Studio: a list of themes, every setting, and a live preview of all four widgets" width="100%"></p>

More pictures are in the [wiki](https://github.com/RandyNorthrup/crosschat-obs/wiki) and the [theme guide](docs/THEMES.md). How it stands next to Restream, Streamlabs, Social Stream Ninja and others, with a source for every claim: [docs/COMPARISON.md](docs/COMPARISON.md).

## What you need

| | |
|---|---|
| **Computer** | Windows 10 or 11 (64-bit), macOS 15 or newer, or 64-bit Linux |
| **Streaming app** | OBS Studio 28 or newer, Streamlabs Desktop, or any app that can show a web page |
| **Browser** | Chrome or Edge (on a Mac also Chromium, on Linux also Chromium and Brave), signed in to your platforms. Needed to read X, TikTok, Facebook and Instagram, to reply and moderate anywhere but Twitch and Kick, and for X Live |
| **Python** | Windows: nothing to install, the setup program brings its own. Mac and Linux: Python 3.10 or newer |

What was tested, on which versions and how: [docs/TESTED.md](docs/TESTED.md).

CrossChat doesn't send your video anywhere: your streaming app does. To stream to several platforms at once, use what you already use for that, such as the [obs-multi-rtmp](https://github.com/sorayuki/obs-multi-rtmp) plugin or a restreaming service.

## Install

**Windows.** For a [Mac](https://github.com/RandyNorthrup/crosschat-obs/wiki/Install#mac) or [Linux](https://github.com/RandyNorthrup/crosschat-obs/wiki/Install#linux), follow the wiki.

1. **Download** `CrossChat-Setup-<version>.exe` from **[Releases](https://github.com/RandyNorthrup/crosschat-obs/releases/latest)** and run it. It installs for your account only, needs no administrator rights, and asks before it switches on OBS's WebSocket server.
2. **Set your channels:** Start menu → CrossChat → **Open chat** → the gear (**Settings**).
3. **Add the script to OBS:** *Tools → Scripts → +*, then paste the path setup put on your clipboard: `%LOCALAPPDATA%\CrossChat\obs\crosschat.lua`. (No OBS? See [Other streaming apps](#other-streaming-apps).)
4. **Add the extension:** open **[CrossChat on the Chrome Web Store](https://chromewebstore.google.com/detail/crosschat/bnjoldkacppoejikoiccgkblbajbenhj)** and press **Add to Chrome**. In Edge, press **Allow extensions from other stores** on that page first.
5. **Add the widgets you want** to your scenes as Browser Sources:

   | Widget | URL | Size |
   |---|---|---|
   | Chat feed | `http://127.0.0.1:4466/overlay/chat` | 450 × 800 |
   | Featured message | `http://127.0.0.1:4466/overlay/featured` | 900 × 260 |
   | Viewer counter | `http://127.0.0.1:4466/overlay/viewers` | 600 × 120 |
   | Alerts | `http://127.0.0.1:4466/overlay/alerts` | 800 × 300 |

The setup program is signed by **Randy Northrup**. Windows may still say "Windows protected your PC" while a release is new: choose **More info**, check that name, then **Run anyway**. Silent install, the zip version and how setup is built: [docs/INSTALLER.md](docs/INSTALLER.md).

**Try it without going live:** Start menu → CrossChat → **Try the demo** opens a made-up stream on all eight platforms. Reply, moderate and feature as much as you like: nothing is posted anywhere.

**To update,** run the newer setup program. It keeps your settings, themes, sign-ins and chat history.

## Other streaming apps

Choose your app in **Settings → Channels & options → Streaming app**, skip the OBS script, and open CrossChat before you stream.

- **Streamlabs Desktop:** CrossChat follows it by itself.
- **XSplit, vMix, Meld Studio and others:** press **Start stream** and **End stream** at the top of the chat window.

[Streaming Apps](https://github.com/RandyNorthrup/crosschat-obs/wiki/Streaming-Apps) in the wiki has the steps and pictures.

## Using it

| To | Do this |
|---|---|
| Open the chat window | Start streaming (it opens by itself), or Start menu → CrossChat → **Open chat**, or the OBS hotkey |
| Answer everyone | Type in the box and press **Enter** |
| Answer one platform or one person | The **only:** buttons, or hover a message → **reply** |
| Put a message on stream | Hover it → **show**. **Hide**, or the hotkey, takes it off |
| Moderate | Open a message → **Moderate**. Twitch and Kick need **Connect Twitch** / **Connect Kick** in Settings once |
| Restyle the widgets | ✎ in the chat window opens the Theme Studio |
| Use your phone or another PC | Settings → **Pair a device**, scan the QR code or open the address there, and press **Pair this device** |
| Have the chat inside OBS | *Docks → Custom Browser Docks*, URL `http://127.0.0.1:4466/` |

OBS gets three hotkeys (*Settings → Hotkeys*, search "CrossChat"), which a Stream Deck can press too: open the chat window, go live on X, hide the featured message.

Keep the chat window open in Chrome or Edge while you stream, even with the chat docked in OBS. It does the work on the YouTube, X, TikTok, Facebook, Instagram and Rumble pages, and it reads chat aloud. It closes two minutes after your stream ends.

### What each platform supports

| | Read chat | Reply | Moderate | Viewer count | Alerts |
|---|:-:|:-:|---|:-:|---|
| **Twitch** | ✅ | ✅ once connected | delete, timeout, ban, unban | ✅ | subs, resubs, gifts, raids, cheers |
| **YouTube** | ✅ | ✅ | remove, 5-minute timeout, hide user | ✅ | Super Chats, Super Stickers, members, gifted memberships |
| **Kick** | ✅ | ✅ once connected | delete, timeout, ban, unban | ✅ | subs, gifts, hosts |
| **X** | ✅ | ✅ | — | ✅ | — |
| **TikTok LIVE** | ✅ your own LIVE page | ✅ | in TikTok | ✅ | gifts, follows, shares; likes and joins if you turn them on |
| **Facebook Live** | ✅ Live Producer | ✅ | delete; the rest in Facebook | ✅ | — |
| **Instagram Live** | ✅ Live producer | ✅ | in Instagram | ✅ | — |
| **Rumble** | ✅ official API | ✅ | delete; mute for 5 minutes, the stream or forever | ✅ | Rants, subs, gifted subs |

Setting up each one: [Platforms](https://github.com/RandyNorthrup/crosschat-obs/wiki/Platforms) in the wiki.

### X Live

X starts a livestream only when someone presses **Go Live** in X Live Studio. The extension can do that when your stream starts, and end it when you stop: switch on **X livestreams** and **Go live on X by itself** in Settings. You need X Premium with [X Live Studio](https://studio.x.com/live). It works by operating X's page in your browser, so read X's [automation rules](https://help.x.com/en/rules-and-policies/x-automation) and decide for yourself, or press **Go Live** by hand. [The steps, and how to rehearse](https://github.com/RandyNorthrup/crosschat-obs/wiki/Platforms#x-live).

### TikTok LIVE

TikTok has no public chat API, and tools that connect to its chat directly usually go through an outside "signing" service. CrossChat uses none: it reads your own LIVE page in your own browser, and nothing on any other TikTok page. [How to set it up](https://github.com/RandyNorthrup/crosschat-obs/wiki/Platforms#tiktok-live).

## How it works

```mermaid
flowchart LR
  APP["OBS or another<br/>streaming app"] -- "live or not" --> HUB
  subgraph PC["Your computer (127.0.0.1 only)"]
    HUB["CrossChat hub"]
    WIN["Chat window"]
    WID["Widgets on stream"]
    EXT["Browser extension"]
  end
  API["Twitch, YouTube, Kick,<br/>Rumble"] -- chat --> HUB
  HUB -- "replies, moderation<br/>(Twitch, Kick: official APIs)" --> API
  HUB --> WIN & WID
  WIN -- "replies, moderation" --> EXT
  EXT <--> PAGES["Your own live pages:<br/>YouTube, X, TikTok, Facebook,<br/>Instagram, Rumble"]
  PHONE["Paired phone or PC"] <--> HUB
```

The **hub** is a small Python program that OBS's script starts. It reads chat, follows your stream and serves the pages. The **extension** does what only your signed-in browser can do. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) has the whole picture.

## Privacy and security

- **It runs on your own computer.** The hub answers only this computer, and nothing from other websites or other people's accounts on it. ([macOS can't tell accounts apart.](SECURITY.md#how-crosschat-is-built-to-be-safe))
- **It connects only to** the platforms you set up, decapi.me (the Twitch viewer count, when Twitch doesn't give it) and the emote services 7TV, BetterTTV and FrankerFaceZ, unless you turn those off. Only when you choose them: Discord, GitHub's update check, Google Fonts in a theme, and online read-aloud voices. [Every connection and what it sends](SECURITY.md#what-leaves-your-pc).
- **Sign-ins are encrypted** for your account on your computer. **The extension reads no logins** and asks for no Chrome permissions.
- **Only paired devices** reach it from your network. The companion uses plain `http` there: keep it to a network you trust, never forward its port, and use Tailscale away from home.
- **Ready for quantum computers where it can be:** the Windows app offers a hybrid post-quantum key exchange and uses it with every service that supports it. [What that covers, and what it doesn't](SECURITY.md#encryption-and-quantum-computers).
- **Every download can be checked** back to this source: [how](SECURITY.md#checking-a-download).

Found a security problem? Please [report it privately](https://github.com/RandyNorthrup/crosschat-obs/security/advisories/new).

## Known limits

- CrossChat reads X, TikTok, Facebook and Instagram from their own pages. When one of them redesigns its page, that part can stop until CrossChat is updated.
- YouTube lives that are unlisted aren't found.
- Rumble gives the latest 50 messages every 5 seconds, so a very busy chat can miss lines.
- On a Mac or Linux, the phone companion needs [one setting](docs/COMPANION.md#pair-a-device) first.
- Twitch's written rules don't allow other platforms' chat on a Twitch stream, though its CEO said in February 2026 that it won't act on it. [Your choices](https://github.com/RandyNorthrup/crosschat-obs/wiki/Platforms#showing-other-platforms-chat-on-twitch).

The rest, platform by platform: [Known Limits](https://github.com/RandyNorthrup/crosschat-obs/wiki/Known-Limits) in the wiki.

## Troubleshooting

Start with [Troubleshooting](https://github.com/RandyNorthrup/crosschat-obs/wiki/Troubleshooting) in the wiki. The log is `%LOCALAPPDATA%\CrossChat\crosschat.log`. Still stuck? [SUPPORT.md](SUPPORT.md) says where to ask.

## Documentation

| | |
|---|---|
| **[Wiki](https://github.com/RandyNorthrup/crosschat-obs/wiki)** | Install on every system, each platform, the chat window, streaming apps, troubleshooting |
| [Companion](docs/COMPANION.md) | Phone or second PC, and away from home with Tailscale |
| [Themes](docs/THEMES.md) | The Theme Studio, every theme setting, logos, CSS |
| [Settings](docs/SETTINGS.md) | Everything in `config.json` |
| [API](docs/API.md) | Your own overlays and tools |
| [Security](SECURITY.md), [privacy](PRIVACY.md), [assurance case](docs/ASSURANCE.md) | What it does, what it sends, and why you can check it |
| [What was tested](docs/TESTED.md), [changelog](CHANGELOG.md), [comparison](docs/COMPARISON.md), [roadmap](docs/ROADMAP.md) | |
| [Contributing](CONTRIBUTING.md), [architecture](docs/ARCHITECTURE.md), [governance](GOVERNANCE.md) | For people who want to change it |

## Uninstall

Start menu → CrossChat → **Uninstall CrossChat** (on a Mac or Linux, the app entry of that name). It offers to keep your settings and themes. Then remove the script in OBS (*Tools → Scripts*, select it, **−**) and the extension in your browser.

## Development

```sh
git clone https://github.com/RandyNorthrup/crosschat-obs
cd crosschat-obs
python -m pip install --require-hashes -r hub/requirements.lock
python hub/hub.py --demo --port 4477          # then open http://127.0.0.1:4477/
```

Tests, coding rules and where to start: [CONTRIBUTING.md](CONTRIBUTING.md).

## Code signing policy

The Windows setup program is signed with [Azure Artifact Signing](https://learn.microsoft.com/azure/artifact-signing/) under the maintainer's Microsoft-verified identity (publisher **Randy Northrup**).

- **Committers, reviewers and approvers:** [Randy Northrup](https://github.com/RandyNorthrup)
- Every release is built by GitHub Actions from this repository's source. Nobody signs anything built elsewhere.
- Signing happens inside the release workflow, from a GitHub environment only `v*` tags can use. No signing password or key is stored anywhere: Azure accepts GitHub's short-lived sign-in token from that environment only, and that identity can do nothing but sign. The workflow checks the signature and its timestamp before publishing.

**Privacy policy:** CrossChat will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it. [PRIVACY.md](PRIVACY.md) is the policy, and [SECURITY.md](SECURITY.md#what-leaves-your-pc) lists every connection and what each one sends.

## Credits and license

Platform icons: [Simple Icons](https://simpleicons.org) (CC0). The platform names and logos belong to their owners. Everything else CrossChat uses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

CrossChat isn't affiliated with or endorsed by OBS Project, Streamlabs, X Corp., Twitch, YouTube, Kick, TikTok, Meta, Rumble or Discord.

[MIT](LICENSE) © 2026 Randy Northrup
