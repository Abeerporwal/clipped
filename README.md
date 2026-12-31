# Clipped for macOS

**Everything you copy. Everything you capture.**

Clipped is a native, local-first clipboard and capture utility for macOS. Recover something you copied yesterday, extract text from screenshots offline, organise reusable content, and capture screenshots or recordings from the same workspace.

**Free test beta · v5.0.3 (build 511)**

[Visit the official website and try the browser playground](https://abeerporwal.github.io/clipped/) · [Download Clipped 5.0.3 DMG](https://github.com/Abeerporwal/clipped/releases/download/v5.0.3/Clipped-5.0.3.dmg) · [Release notes](https://github.com/Abeerporwal/clipped/releases/tag/v5.0.3)

> **Test build:** The current download is ad-hoc signed, not notarized. Gatekeeper rejected it in QA; macOS may refuse installation. Do not disable Gatekeeper or system security. If blocked, wait for a properly signed and notarized release.

## Watch Clipped in action

### Original official trailer — 1:38
An animated tour of Clipped 5.0.2, from clipboard recovery and OCR to organisation and screen capture.

[![Original official Clipped trailer — click to open MP4](assets/poster.jpg)](https://github.com/Abeerporwal/clipped/releases/download/trailer-5.0.2-preview/Clipped-3D.mp4)

[Open or download the original trailer (1 min 38 sec)](https://github.com/Abeerporwal/clipped/releases/download/trailer-5.0.2-preview/Clipped-3D.mp4) · [Original trailer release](https://github.com/Abeerporwal/clipped/releases/tag/trailer-5.0.2-preview)

### Meet Clipped — 1:32
A second animated film highlighting the 5.0.3 experience: a lost link, searchable history, smart paste, OCR, organisation, capture and video handling.

[![Meet Clipped — click to open MP4](assets/meet.jpg)](https://github.com/Abeerporwal/clipped/releases/download/v5.0.3/Meet-Clipped.mp4)

[Open or download Meet Clipped (92 sec, 1080p60)](https://github.com/Abeerporwal/clipped/releases/download/v5.0.3/Meet-Clipped.mp4) · [Watch both on the website](https://abeerporwal.github.io/clipped/#trailer)

## Features

| Area | What Clipped offers |
| --- | --- |
| **Clipboard history** | Automatically saves eligible copies while monitoring is enabled: plain or rich text, links, code, images, screenshots and file references. New profiles keep up to 1,000 clips by default. Recordings also appear in All in 5.0.3; the Videos filter narrows the same history. View thumbnails, source apps, dates, timestamps and file sizes. |
| **Search and navigation** | Search content, recognised OCR text, titles, folders, source apps, clip types, dates and pinned status. Use filters, previews, keyboard navigation, ordered multi-selection and duplicate prevention. |
| **Smart Paste and OCR** | Use rich text with formatting or plain text. Apple Vision recognises text in images offline, with existing or joined line breaks. Copy matched text or the original image. |
| **Quick Paste and Paste Stack** | Prepare visible clips with ⌘1–9. Create an ordered stack of several clips, move through them manually or use optional automatic advancement where permitted. Cancel or clear a stack when done. |
| **Organisation** | Pin important clips, create and manage named custom folders, move clips between folders, create reusable snippets, and rename a saved item's display title without altering its actual pasted content. Select multiple clips and delete them together. |
| **File handling** | Preview file references and use Open File, Show in Finder, Copy File Path or Copy File when available. Drag-and-drop supported clips and media into compatible destinations. |
| **Screenshots** | Capture a display, window or selected region in Clipped; supported macOS screenshots are imported. In-app captures are saved to Clipped and Desktop. Use searchable OCR afterwards. |
| **Recording and media** | Record a display, window or selected region with start, pause, resume and stop. Recording controls include optional microphone, system audio and webcam overlay, positioning, resizing and camera mirroring. Preview and manage saved MP4s, with timestamps, file sizes and durations. Cmd+C copies a native file reference for compatible receivers. |
| **Native controls** | Open with ⌥⌘V, the menu bar or Dock. Use ⌘F search, ⌘C copy, ⌘V in the destination, ↑/↓ selection, Return, Escape and ⌘-click for ordered selection. Configurable global shortcut, launch at login, light/dark/system appearance, compact rows and supported Liquid Glass effects. |
| **Privacy and storage** | Clipboard history is stored locally on your Mac; no account or payment is needed for this beta. Pause monitoring, exclude applications, optionally skip likely sensitive values, choose retention and storage limits, and clear history or reset. Sensitive-text filtering is imperfect: never use a clipboard history app as a password manager. |

The website includes both animated films, genuine earlier-version screenshots, a sample-data interactive browser replica, setup instructions and FAQ. The playground does not read your real clipboard, screen, microphone or camera.

## Installation

1. Download the [5.0.3 DMG](https://github.com/Abeerporwal/clipped/releases/download/v5.0.3/Clipped-5.0.3.dmg). Requires macOS 14 or later. Both Apple silicon and Intel binaries are included; Intel runtime has not been verified.
2. Open the DMG and drag Clipped into Applications. Quit an old running copy before replacing it. Keep a backup; do not run multiple copies at once.
3. Open Clipped from Applications. If Gatekeeper blocks this ad-hoc signed build, stop and request a Developer ID-signed, notarized version. Do not disable macOS protections.
4. Follow the Welcome and Permissions walkthrough. Clipboard access is needed for monitored history. Accessibility enables optional direct paste; Input Monitoring enables optional Paste Stack auto-advance. macOS may also request screen/system-audio recording, microphone and camera permissions only for capture options you use. Review each macOS permission and quit/reopen if requested.
5. Press **⌥⌘V** to open Clipped. Select a clip and use **⌘C** to copy, then **⌘V** in a compatible destination. If automatic paste fails, use the manual ⌘V path.

[Installation walkthrough and settings](https://abeerporwal.github.io/clipped/#install)

### Integrity and test status

- DMG SHA-256: `021731e4272c67f7d11de70b701b67897c86e0e837ddabd89f2ff1e141046b1d`
- 927 automated checks and 22 instrumented keyboard checks passed on Apple Silicon.
- The independent receiver verified native MP4 file reference, copied bytes and playability. Physical keystrokes, Intel runtime, live hardware permissions and Finder/Discord/ChatGPT clipboard destinations were not retested in this build. Cross-app paste and drag-and-drop depend on the receiving app.
- Gatekeeper rejected this test build; the app is not verified as production distribution ready.

## Feedback and support

[Report an issue](https://github.com/Abeerporwal/clipped/issues) or email [abeerporwal@gmail.com](mailto:abeerporwal@gmail.com). Include your macOS version, Clipped version and reproducible steps. Do not share personal clipboard contents, credentials or private files.

This repository hosts the public website, product media and versioned beta installers; it does not contain the native Swift source. [Previous 4.0.4 release](https://github.com/Abeerporwal/clipped/releases/tag/v4.0.4) remains available.
