# Omaspicious 吉日

**Find an auspicious day to move house, marry or open a business.**

Omaspicious is a Chinese almanac (黃曆) for the [Omarchy](https://omarchy.org) bar. Pick an activity, and it lists the days the almanac recommends and marks those that clash with your zodiac animal. For every day it shows what to do and what to avoid (宜 / 忌), in Chinese with a plain translation.

![The Day tab on Lunar New Year 2027, in a light theme](preview.webp)

**Version 1.0.0.** Built for Omarchy 4.6.

## What it does

The bar shows the animal of the year and today's lunar date. Click it to open the panel.

- **Day.** The lunar date, what the day is good for and what to avoid, the twelve double hours with the lucky ones filled in, the animal the day clashes with, and the directions of joy, wealth and fortune.
- **Month.** A calendar with lunar dates, solar terms, festivals and public holidays. It marks the lucky days for one activity.
- **Find a day.** Pick an activity, such as opening a business or moving house. The list shows every day that fits in the next 29, 90 or 365 days, and which of those clash with your animal.
- **New Year.** Days left until Lunar New Year, the customs from the year-end banquet to the Lantern Festival, and the animals in conflict with the year (犯太歲).

Text comes in Traditional Chinese (Taiwan), Simplified Chinese, English and German, and follows the language of Omarchy. Other languages see English. The panel uses the colours of your Omarchy theme.

![The Day tab and the New Year tab in a dark theme](docs/dark.webp)

## Install

```bash
omarchy plugin add https://github.com/hexawulf/omaspicious.git --enable
```

Omarchy shows a warning and asks you to confirm. In a terminal it also asks where in the bar the widget goes.

The suggested place, `centerEnd`, is to the right of the clock. You can move the widget later, for example with `omarchy bar move io.github.hexawulf.omaspicious --section right`.

A plugin runs inside the Omarchy shell with your rights. Read the code before you enable it.

To update it, and to start the new version:

```bash
omarchy plugin update io.github.hexawulf.omaspicious
omarchy restart shell
```

Omarchy 4.6 keeps running the old version of a plugin [until the shell restarts](https://github.com/omacom/omarchy/issues/6981).

To take it off again:

```bash
omarchy plugin remove io.github.hexawulf.omaspicious
```

This also removes its settings from the bar. If you had switched on `observatory` or `reminders`, a small folder stays behind: `~/.local/state/omaspicious`. You can delete it.

### What it needs

Omarchy 4.6. There is nothing else to install. The plugin calls a few programs that come with Omarchy: `wl-copy` to copy a date, `bash` and `xdg-user-dir` to save an `.ics` file, `curl` for the Observatory check, `xdg-open` for the link to this page, `omarchy-notification-send` for reminders and `mkdir` for its state folder. It needs no administrator rights and starts no background service of its own outside the Omarchy shell.

## Keyboard

| Key | Action |
|---|---|
| `1` to `4` | Open a tab |
| Arrow keys | Move by a day or a week. In the list of days, move by a row |
| `T` | Back to today |
| `/` | Search activities |
| `Enter` | Copy the date |
| `E` | Save the date as an `.ics` file in your download folder, or in your home folder if you have none |
| `Esc` | Close |

Double-click a day in the month or in the list to open it. "Save .ics" at the top right does the same as `E`. The GitHub mark next to it opens this page in your browser.

You can also open the panel with a key of your own. This command opens and closes it:

```bash
omarchy-shell io.github.hexawulf.omaspicious toggle
```

## Settings

Change a setting with `omarchy bar set`, for example:

```bash
omarchy bar set io.github.hexawulf.omaspicious region HK
omarchy bar set io.github.hexawulf.omaspicious reminders true --json
```

| Setting | Values | Default | What it does |
|---|---|---|---|
| `region` | `TW`, `HK`, `CN` | `TW` | Whose customs and public holidays are shown |
| `dayStart` | `midnight`, `zi` | `midnight` | With `zi` the almanac day begins at 23:00 |
| `yearStart` | `newYear`, `lichun` | `newYear` | With `lichun` the year of the animal begins at 立春, around 4 February |
| `observatory` | `true`, `false` | `false` | Check dates with the Hong Kong Observatory |
| `reminders` | `true`, `false` | `false` | One notification at 09:00 on festivals and New Year customs |

The animal you choose under "Skip days that clash with" is saved as `protect`.

## One almanac among many

Printed almanacs disagree with each other. Omaspicious shows the rules of one published school, as worked out by [lunar-javascript](https://github.com/6tail/lunar-javascript). Your family almanac or temple may say something else.

This is folk custom. It is not medical, legal or financial advice.

## How accurate are the dates?

The lunar dates and solar terms match the [Hong Kong Observatory's tables](https://www.hko.gov.hk/en/gts/time/conversion1_text.htm) on every day from 1901 to 2100. A test checks all 73,049 of them.

In seven places the calendar engine puts a new moon or a solar term on the other side of midnight. There Omaspicious follows the Observatory: solar terms in 1912, 1913, 1917, 1927, 1928 and 1979, and the ninth lunar month of 2057.

The Observatory itself [says](https://www.hko.gov.hk/en/gts/time/conversion.htm) that some future dates near midnight may be off by one day. For new moons these are 28 September 2057, 4 September 2089 and 7 August 2097.

Public holidays cover Taiwan in 2027, Hong Kong in 2026 and 2027, and mainland China up to 2027. For other years the panel says that it has no holiday data.

## Calendar sources

| Part | Source |
|---|---|
| Lunar dates and solar terms | Worked out by [lunar-javascript](https://github.com/6tail/lunar-javascript), then corrected and tested with the [Gregorian-Lunar conversion tables](https://www.hko.gov.hk/en/gts/time/conversion1_text.htm) of the Hong Kong Observatory |
| Daily check of the lunar date (`observatory`, off by default) | The lunar date service in the Observatory's [open data](https://www.hko.gov.hk/en/weatherAPI/doc/files/HKO_Open_Data_API_Documentation.pdf) |
| 宜 / 忌, lucky hours, clashes and directions | lunar-javascript |
| The 72 micro-seasons (七十二候) | Chinese names from lunar-javascript. Unclear names were checked with [月令七十二候集解](https://ctext.org/wiki.pl?if=en&chapter=312762). The translations were made for this project |
| Public holidays in Taiwan | [TaiwanCalendar](https://github.com/ruyut/TaiwanCalendar), a copy of the government's [office calendar](https://data.gov.tw/dataset/14718) |
| Public holidays in Hong Kong | The [calendar file](https://www.1823.gov.hk/common/ical/en.json) of 1823, the Hong Kong government's enquiry service |
| Public holidays in mainland China | lunar-javascript |

None of these sources has reviewed or approved Omaspicious.

## Privacy

The almanac is worked out on your computer. With `observatory` off, which is the default, the plugin makes no network requests. The GitHub mark opens your browser, and only when you click it.

With `observatory` on, it asks the Hong Kong Observatory for the lunar date of the current day, at most once a day. The request contains only that date. As with any website, the Observatory can see your internet address.

Your settings, with the animal you chose, stay in Omarchy's `shell.json` on your computer. The animal is not part of any request or `.ics` file. The Observatory check and the reminders each keep one small file in `~/.local/state/omaspicious/`: the result of the last check and the date of the last reminder.

## Credits

- [lunar-javascript](https://github.com/6tail/lunar-javascript) 1.8.2 by 6tail, [MIT](LICENSES/lunar-javascript-MIT.txt): the calendar engine.
- [Noto Serif CJK](https://github.com/notofonts/noto-cjk), [SIL Open Font License 1.1](LICENSES/Noto-CJK-OFL-1.1.txt): the large characters. Two reduced fonts are included.
- The Hong Kong Observatory and the others under [Calendar sources](#calendar-sources).
- The twelve paper-cut animals were drawn for this project.
- The pictures use the author's Omarchy themes [Mumen](https://github.com/hexawulf/omarchy-mumen-theme) and [Solitary Vigil](https://github.com/hexawulf/omarchy-solitary-vigil-theme).

## Development

```bash
npm test                      # engine, glossary, languages and rules (Node 22 or newer)
tools/qml-lint.sh             # QML, against the installed Omarchy
node tools/panel-shot.mjs --date 2027-02-06T07:42 --tab month --lang de --out month.png
node tools/mouse-check.mjs    # clicks through the panel
node tools/service-check.mjs  # Observatory check and reminders, against a local test server
node tools/speed-check.mjs    # no step longer than one frame
```

None of these change your bar, your theme or your settings.

Questions: dev@0xwulf.dev

## Licence

[MIT](LICENSE).
