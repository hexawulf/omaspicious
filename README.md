# Omaspicious 吉日: Chinese Lunar Calendar (農曆) and Almanac

**A Chinese Lunar Calendar (農曆 / 农历) and traditional Chinese Almanac (黃曆 / 通勝) for the Omarchy Linux bar.**

Omaspicious puts the **Chinese Lunar Calendar (農曆)** in your [Omarchy](https://omarchy.org) top bar and adds an auspicious day finder (擇日). Check today's lunar date, the 24 solar terms (二十四節氣), traditional festivals, and public holidays for Taiwan, Hong Kong, and mainland China. Pick an activity such as a house move, marriage, or store launch. The almanac lists recommended dates and flags days that clash with your zodiac animal. Every day shows what to do and what to avoid (宜 / 忌) in Chinese with a plain translation.

![Omaspicious Chinese Lunar Calendar (農曆) and Almanac Day tab pinned to the left of the Omarchy bar on the Cinnabar Court theme](preview.webp)

**Version 1.0.0.** Built for Omarchy 4.6.

## Chinese Lunar Calendar (農曆) and almanac features

The Omarchy bar displays the zodiac animal of the year and today's **Chinese Lunar Calendar (農曆)** date. Click the widget to open the four-tab panel.

- **Day (日).** Shows today's lunar date (農曆), stem-branch pillars (干支), daily good and bad activities (宜 / 忌), and the twelve traditional double hours (十二時辰) with lucky hours highlighted. It also shows the zodiac clash, the 72 micro-seasons (七十二候), and the directions of joy, wealth, and fortune.
- **Month (月).** A full **Chinese Lunar Calendar (農曆)** month grid with lunar dates, the 24 solar terms (二十四節氣), traditional festivals, and public holidays. Pick an activity to mark all auspicious days across the month.
- **Find a day (擇日).** Choose an activity such as a house move, marriage, or store launch. The finder lists every recommended day in the next 29, 90, or 365 days and flags dates that clash with your zodiac animal.
- **New Year (年).** Shows the countdown to Lunar New Year (春節) and the zodiac animals in conflict with the year (犯太歲). It lists every custom from the year-end banquet (尾牙) to the Lantern Festival (元宵節).

The interface supports Traditional Chinese (Taiwan, 繁體中文), Simplified Chinese (简体中文), English, and German, and follows your Omarchy language setting. Other languages default to English. The panel adapts automatically to any light or dark Omarchy theme.

![Omaspicious Chinese Lunar Calendar (農曆) Month tab and Lunar New Year tab in the Cinnabar Court dark theme](docs/dark.webp)

## Install

```bash
omarchy plugin add https://github.com/hexawulf/omaspicious.git --enable
```

Omarchy shows a warning and asks you to confirm. In a terminal it also asks where in the bar to place the widget.

The default placement, `centerEnd`, sits to the right of the clock. You can pin the widget to the left or right of the bar later, for example:

```bash
omarchy bar move io.github.hexawulf.omaspicious --section left
```

A plugin runs inside the Omarchy shell with your user permissions. Read the code before you enable it.

To update the plugin and load the new version:

```bash
omarchy plugin update io.github.hexawulf.omaspicious
omarchy restart shell
```

Omarchy 4.6 keeps the old version of a plugin in memory [until the shell restarts](https://github.com/omacom/omarchy/issues/6981).

To remove the plugin:

```bash
omarchy plugin remove io.github.hexawulf.omaspicious
```

This command also removes the widget settings from your bar. If you enabled `observatory` or `reminders`, a small state folder stays behind at `~/.local/state/omaspicious`, and you can delete it.

### Requirements

Omarchy 4.6 with no extra packages. The plugin uses standard Omarchy tools: `wl-copy` to copy a date, `bash` and `xdg-user-dir` to save `.ics` files, and `curl` for the Observatory check. It also uses `xdg-open` for the repository link, `omarchy-notification-send` for reminders, and `mkdir` for its state folder. It needs no root rights and starts no background service outside the Omarchy shell.

## Keyboard

| Key | Action |
|---|---|
| `1` to `4` | Switch between Day, Month, Find a day, and New Year tabs |
| Arrow keys | Move by a day or a week, or step through rows in the day finder |
| `T` | Jump back to today |
| `/` | Search almanac activities |
| `Enter` | Copy the selected date |
| `E` | Save the date as an `.ics` calendar file in your Downloads folder (or home folder) |
| `Esc` | Close the panel |

Double-click any day in the lunar calendar month grid or day list to open it. Click **Save .ics** at the top right to export the date. The GitHub mark beside it opens this page in your browser.

You can also bind a key in Hyprland to toggle the panel:

```bash
omarchy-shell io.github.hexawulf.omaspicious toggle
```

## Settings

Change any option with `omarchy bar set`, for example:

```bash
omarchy bar set io.github.hexawulf.omaspicious region HK
omarchy bar set io.github.hexawulf.omaspicious reminders true --json
```

| Setting | Values | Default | What it does |
|---|---|---|---|
| `region` | `TW`, `HK`, `CN` | `TW` | Selects regional customs and public holidays |
| `dayStart` | `midnight`, `zi` | `midnight` | With `zi`, the almanac day starts at 23:00 (子時) |
| `yearStart` | `newYear`, `lichun` | `newYear` | With `lichun`, the zodiac year starts at 立春 (around 4 February) |
| `observatory` | `true`, `false` | `false` | Verifies today's lunar date with the Hong Kong Observatory |
| `reminders` | `true`, `false` | `false` | Sends one notification at 09:00 on festivals and New Year customs |

Omarchy saves the zodiac animal you choose under **Skip days that clash with** as `protect`.

## One almanac among many

Printed Chinese almanacs (黃曆 / 通書) disagree with each other. Omaspicious follows the rules of one published school as implemented by [lunar-javascript](https://github.com/6tail/lunar-javascript). Your family almanac or local temple may give a different reading.

This plugin presents folk custom only. It does not offer medical, legal, or financial advice.

## Lunar calendar accuracy (1901 to 2100)

Every **Chinese Lunar Calendar (農曆)** date and solar term matches the [Hong Kong Observatory conversion tables](https://www.hko.gov.hk/en/gts/time/conversion1_text.htm) from 1901 to 2100. An automated test checks all 73,049 days.

In seven historical or future edge cases, the calendar engine places a new moon or solar term across midnight. Omaspicious follows the Observatory on those dates: solar terms in 1912, 1913, 1917, 1927, 1928, and 1979, plus the ninth lunar month of 2057.

The Observatory [notes](https://www.hko.gov.hk/en/gts/time/conversion.htm) that three future new moons near midnight may still shift by one day: 28 September 2057, 4 September 2089, and 7 August 2097.

Built-in public holidays cover Taiwan in 2027, Hong Kong in 2026 and 2027, and mainland China through 2027. For other years the panel states that holiday data is unavailable.

## Calendar sources

| Part | Source |
|---|---|
| Chinese Lunar Calendar (農曆) dates and 24 solar terms | Computed by [lunar-javascript](https://github.com/6tail/lunar-javascript), then verified and corrected against the [Gregorian-Lunar conversion tables](https://www.hko.gov.hk/en/gts/time/conversion1_text.htm) of the Hong Kong Observatory |
| Optional daily lunar date check (`observatory`, off by default) | Lunar date service in the Observatory's [open data API](https://www.hko.gov.hk/en/weatherAPI/doc/files/HKO_Open_Data_API_Documentation.pdf) |
| Daily 宜 / 忌, lucky hours, clashes, and directions | lunar-javascript |
| The 72 micro-seasons (七十二候) | Chinese names from lunar-javascript, verified against [月令七十二候集解](https://ctext.org/wiki.pl?if=en&chapter=312762), with English and German translations written for this project |
| Public holidays in Taiwan | [TaiwanCalendar](https://github.com/ruyut/TaiwanCalendar), mirroring the government's [office calendar](https://data.gov.tw/dataset/14718) |
| Public holidays in Hong Kong | The [1823 calendar feed](https://www.1823.gov.hk/common/ical/en.json) from the Hong Kong government enquiry service |
| Public holidays in mainland China | lunar-javascript |

None of these sources reviewed or endorsed Omaspicious.

## Privacy

The lunar calendar and almanac run locally on your computer. With `observatory` off (the default), the plugin makes zero network requests. The GitHub link opens your browser only when you click it.

With `observatory` on, the plugin asks the Hong Kong Observatory for today's lunar date at most once per day. The request sends only the date. As with any website, the Observatory can see your IP address.

Your settings and chosen zodiac animal stay inside Omarchy's `shell.json` on your machine. The animal never leaves your computer and never appears in `.ics` exports. When enabled, `observatory` and `reminders` each keep one small state file in `~/.local/state/omaspicious/`.

## Credits

- [lunar-javascript](https://github.com/6tail/lunar-javascript) 1.8.2 by 6tail, [MIT](LICENSES/lunar-javascript-MIT.txt): Chinese Lunar Calendar and almanac engine.
- [Noto Serif CJK](https://github.com/notofonts/noto-cjk), [SIL Open Font License 1.1](LICENSES/Noto-CJK-OFL-1.1.txt): subset serif glyphs for the large Chinese characters.
- The Hong Kong Observatory and the data sources under [Calendar sources](#calendar-sources).
- Custom paper-cut illustrations for all twelve Chinese zodiac animals.
- Screenshots use the companion Omarchy dark theme [Cinnabar Court (丹墀孤盞)](https://github.com/hexawulf/omarchy-cinnabar-court-theme).

## Development

```bash
npm test                      # engine, glossary, languages, and rules (Node 22 or newer)
tools/qml-lint.sh             # QML lint against the installed Omarchy
node tools/panel-shot.mjs --date 2027-02-06T07:42 --tab month --lang de --out month.png
node tools/mouse-check.mjs    # clicks through the panel
node tools/service-check.mjs  # Observatory check and reminders against a local test server
node tools/speed-check.mjs    # no frame slower than one vblank
```

None of these scripts change your bar, your theme, or your settings.

Questions: dev@0xwulf.dev

## Licence

[MIT](LICENSE).
