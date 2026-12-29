# Omaspicious 吉日

A Chinese almanac (黃曆) for the [Omarchy](https://omarchy.org) bar. It shows what each day is good and bad for (宜 / 忌), in Chinese with a plain translation.

**Status: in development.** There is nothing to install yet. This page is a draft for 1.0.0 and describes the plan. Install steps will be added after they have been tested on Omarchy.

## What it will do

- **Day.** The lunar date, what the day is good for and what to avoid, the twelve double hours with the lucky ones filled in, the animal the day clashes with, and the directions of joy, wealth and fortune.
- **Month.** A calendar with lunar dates, solar terms, festivals and public holidays. It marks the lucky days for one activity.
- **Find a day.** Pick an activity, such as opening a business or moving house. The list shows every day that fits, and which of those clash with your animal.
- **New Year.** Days left until Lunar New Year, the customs from the year-end banquet to the Lantern Festival, and the animals in conflict with the year (犯太歲).

Text comes in Traditional Chinese (Taiwan), Simplified Chinese, English and German. The panel uses the colours of your Omarchy theme.

## Keyboard

| Key | Action |
|---|---|
| `1` to `4` | Open a tab |
| Arrow keys | Move by a day or a week |
| `T` | Back to today |
| `/` | Search activities |
| `Enter` | Copy the date |
| `E` | Save the date as an `.ics` file |
| `Esc` | Close |

## One almanac among many

Printed almanacs disagree with each other. Omaspicious shows the rules of one published school, as worked out by [lunar-javascript](https://github.com/6tail/lunar-javascript). Your family almanac or temple may say something else.

This is folk custom. It is not medical, legal or financial advice.

## How accurate are the dates?

The lunar dates and solar terms are compared with the Hong Kong Observatory's tables for every day from 1901 to 2100. In that range:

- Every day from 1980 to 2056 matches.
- 30 lunar dates differ, all from 28 September to 27 October 2057. The new moon falls very close to midnight, and the Observatory itself calls that date uncertain.
- 6 solar terms are one day off: in 1912, 1913, 1917, 1927, 1928 and 1979.

Public holidays for Taiwan in 2027 have not been checked against the official calendar yet.

## Privacy

The almanac is worked out on your computer. An optional check, off by default, will ask the Hong Kong Observatory for the lunar date of the current day, at most once a day. The request contains only that date. As with any website, the Observatory can see your internet address.

## Credits

- [lunar-javascript](https://github.com/6tail/lunar-javascript) by 6tail, MIT: the calendar engine.
- [Hong Kong Observatory](https://www.hko.gov.hk/en/gts/time/conversion.htm): the tables used to test it.
- [Noto Serif CJK](https://github.com/notofonts/noto-cjk), SIL Open Font License 1.1: the large characters.
- The twelve paper-cut animals were drawn for this project.

Questions: dev@0xwulf.dev

## Licence

[MIT](LICENSE).
