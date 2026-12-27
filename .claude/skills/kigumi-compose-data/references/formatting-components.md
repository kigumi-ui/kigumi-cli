# Formatting Components

Quick reference for data formatting with Kigumi.

## FormatNumber

**Install:** `npx kigumi add format-number`

| Format      | Code                                                              | Output    |
| ----------- | ----------------------------------------------------------------- | --------- |
| Currency    | `<FormatNumber value={1234.56} type="currency" currency="USD" />` | $1,234.56 |
| Percent     | `<FormatNumber value={0.85} type="percent" />`                    | 85%       |
| Decimal     | `<FormatNumber value={1234567} />`                                | 1,234,567 |
| No grouping | `<FormatNumber value={1234567} without-grouping />`               | 1234567   |

**Key Props:** `value` (number), `type` (currency|decimal|percent), `currency` (USD|EUR|...), `minimum-fraction-digits`, `maximum-fraction-digits`, `lang` (locale)

## FormatDate

**Install:** `npx kigumi add format-date`

| Format | Code                                                                                                                 | Output                          |
| ------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| Short  | `<FormatDate date="2024-03-15" month="short" day="numeric" year="numeric" />`                                        | Mar 15, 2024                    |
| Long   | `<FormatDate date="2024-03-15" weekday="long" month="long" day="numeric" />`                                         | Friday, March 15                |
| Time   | `<FormatDate date="2024-03-15T14:30:00" hour="numeric" minute="numeric" />`                                          | 2:30 PM                         |
| Full   | `<FormatDate date="..." weekday="long" month="long" day="numeric" year="numeric" hour="numeric" minute="numeric" />` | Friday, March 15, 2024, 2:30 PM |

**Key Props:** `date` (ISO string), `weekday` `era` `year` `month` `day` `hour` `minute` `second` (narrow|short|long|numeric|2-digit), `hour-format` (auto|12|24), `time-zone`, `lang`

## FormatBytes

**Install:** `npx kigumi add format-bytes`

| Format  | Code                                             | Output     |
| ------- | ------------------------------------------------ | ---------- |
| Default | `<FormatBytes value={1048576} />`                | 1 MB       |
| Long    | `<FormatBytes value={1048576} display="long" />` | 1 megabyte |
| Bits    | `<FormatBytes value={1048576} unit="bit" />`     | 8.39 Mb    |

**Key Props:** `value` (number in bytes), `unit` (byte|bit), `display` (long|short|narrow), `lang`

## RelativeTime

**Install:** `npx kigumi add relative-time`

| Format  | Code                                          | Output                |
| ------- | --------------------------------------------- | --------------------- |
| Default | `<RelativeTime date="2024-03-10T10:00:00" />` | 5 days ago            |
| Auto    | `<RelativeTime date="..." numeric="auto" />`  | yesterday             |
| Short   | `<RelativeTime date="..." format="short" />`  | 5 days ago            |
| Synced  | `<RelativeTime date="..." sync />`            | Updates automatically |

**Key Props:** `date` (ISO string), `format` (long|short|narrow), `numeric` (always|auto), `sync` (boolean, auto-updates), `lang`

## NumberTicker

**Install:** `npx kigumi add number-ticker`. Experimental: Web Awesome may still change it in a minor release.

Runs a number to its value once it scrolls into view. For a number that should just stand there, use FormatNumber.

| Format        | Code                                                                                        | Ends at |
| ------------- | ------------------------------------------------------------------------------------------- | ------- |
| Number        | `<NumberTicker value={12480} />`                                                            | 12,480  |
| Currency      | `<NumberTicker value={48250} type="currency" currency="EUR" maximum-fraction-digits={0} />` | €48,250 |
| Percent       | `<NumberTicker value={0.42} type="percent" />`                                              | 42%     |
| Your own text | `<NumberTicker value={128} valueFormatter={(n) => Math.round(n) + ' km'} />`                | 128 km  |

**Key Props:** `value`, `start-value`, `duration` and `delay` (milliseconds), `easing`, `eager` (runs while out of view), the number props of FormatNumber, `valueFormatter` (a function, JavaScript only; it gets the numbers in between too, so round)

- **Finished:** React `onFinish`, Vue `@wa-finish`, Angular `(finish)`.
- **Run again:** `restart()`. React `ref.current?.restart()`, Vue `ticker.value?.restart()`, Angular on the `NumberTickerComponent` from `viewChild()`.

## Counter

**Install:** `npx kigumi add counter`. Experimental: Web Awesome may still change it in a minor release.

| Use        | Code                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------- |
| To a date  | `<Counter label="Sale ends in" date={saleEnds} />`                                           |
| Since then | `<Counter label="Online for" direction="up" date={startedAt} />`                             |
| Fixed time | `<Counter label="Time left" duration={90000} largest-unit="minutes" />`                      |
| Clock      | `<Counter label="Time left" date={end} largest-unit="hours" without-labels delimiter=":" />` |

**Key Props:** `date` (a `Date` or ISO text with a time zone, such as `2030-01-01T00:00:00Z`), `duration` (milliseconds, without a date), `direction` (down|up), `largest-unit` / `smallest-unit` (years|months|days|hours|minutes|seconds), `format` (long|short|narrow), `paused`, `valueFormatter` (a function `(value, unit) => string`, JavaScript only)

- **At zero:** content in slot `finished` takes the place of the numbers. Your code hears of it through React `onFinish`, Vue `@wa-finish`, Angular `(finish)`, but only when it was counting before: a date already over when the counter appears, or set later to a past one, stays silent.
- **Your own unit names:** slots `years` to `seconds`, such as `<span slot="days">sleeps</span>`.

## CodeHighlighter

**Install:** `npx kigumi add code-highlighter`. Experimental: Web Awesome may still change it in a minor release.

```tsx
<CodeHighlighter language="ts" code={source} />
```

Pass the code in `code`, never between the tags: Vue and Angular fold line breaks in a template, and `<` and `{` would need escaping. Vue `:code="source"`, Angular `[code]="source"`.

**Key Props:** `code`, `language`, `label`, `wrap`, `without-copy`

**Languages:** `html`, `css`, `js`, `ts` and `json` work as they are. Register any other once, before or after the first use, with the function of the Web Awesome package (`@awesome.me/webawesome-pro/...` in a Pro project). Ready grammars come from `microlighter` (`npm install microlighter`):

```ts
import { registerCodeGrammar } from '@awesome.me/webawesome/dist/components/code-highlighter/grammars.js';
import python from 'microlighter/grammars/python.js';

registerCodeGrammar('python', python);
```

Your own TextMate grammar works the same way. An unknown language shows as plain text and fires React `onError`, Vue `@wa-error`, Angular `(error)`.

## Import Patterns

```tsx
// React
import {
  FormatNumber,
  FormatDate,
  FormatBytes,
  RelativeTime,
} from '@/components/ui';
```

```vue
<!-- Vue -->
import { FormatNumber, FormatDate, FormatBytes, RelativeTime } from
'@/components/ui';
```
