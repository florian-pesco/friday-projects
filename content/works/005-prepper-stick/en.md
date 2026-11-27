---
title: Prepper Stick
tagline: An emergency kit for situations where the internet, the power or the computer can't be relied on.
summary: A 32 GB USB stick with checklists, tools, offline libraries, maps, a local AI model and an encrypted document vault. It is built by a script from official sources and works without internet.
---

Prepper Stick puts an emergency kit on a USB stick. It contains information and tools for situations where the internet is down, a computer is locked or the power is gone. Some of these situations are everyday ones, such as a power cut, a boil-water notice or a lost passport abroad. Others are rare: a regional blackout lasting days, a radiation warning, or weeks without infrastructure.

## What is on it

- **Situations:** 13 short checklists in phases, from the first minutes to the following days, from blackouts and medical emergencies to radiation and long-term crises.
- **Tools:** a CPR metronome, an SOS light, START triage, and calculators for water disinfection, supplies, battery runtime, sunrise and fallout decay.
- **Library:** about 16 GB of offline knowledge via Kiwix. It includes Wikipedia in English and German, a medical collection, repair guides, a post-disaster collection and official preparedness guides as PDFs.
- **Map:** a vector map of Germany, Austria, Switzerland and South Tyrol down to street level, with hospitals, pharmacies and drinking water marked.
- **AI model:** Qwen3.5 with 4 billion parameters, run locally by llama.cpp. Before it answers, it searches the library and cites the articles it used.
- **Vault:** encrypted copies of documents and a family plan. Encryption happens in the browser.
- **Print cards** for when there is no power at all.

::shots 2-blackout 3-water 6-print

## How it works

A small launcher for Windows, macOS and Linux serves the hub and starts the library and AI servers. Without it, the checklists and tools still open from a single HTML file. If a computer is broken or locked, the stick also boots Ubuntu.

A Python script builds the stick from a configuration file. It chooses content by size, language, region and operating system. Every download is checked against the publisher's checksum. Files larger than 4 GB are split, so the stick can stay FAT32 and bootable.

## Review and corrections

Two independent reviews followed the first version.

The software review found three serious flaws, all fixed:
- scripts inside library pages could reach the vault
- a read error could empty the vault
- the AI process could be left running in the background

A fact check against ERC 2025, CDC, NOAA and other sources corrected the lightning rule and the triage logic. It also added an emergency call for anaphylaxis.

Testing on Windows 11 showed that Smart App Control blocks the unsigned launcher. The start script now falls back to a lite mode that uses the signed library server directly.

## Limitations

- macOS, booting from the stick and Android were not tested on real devices.
- A small local model makes mistakes. The kit is not medical advice.
- Content ages. A rebuild every six months is the intended routine.
