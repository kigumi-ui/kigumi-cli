---
'kigumi': minor
---

### Added

- **Code Highlighter**: Shows code in color, with a copy button. HTML, CSS, JavaScript, TypeScript and JSON work as they are; register any other language with `registerCodeGrammar()` from the Web Awesome package. Run `kigumi add code-highlighter`. Experimental in Web Awesome: a minor release may still change it.
- **Counter**: Shows the time left until a date, or the time since one, and tells your code when a countdown is over. `date` takes a `Date` or text, and `valueFormatter` a function for your own numbers. Run `kigumi add counter`. Experimental in Web Awesome: a minor release may still change it.
- **Number Ticker**: Runs a number to its value once it scrolls into view, as a plain number, money or a percentage, or through your own `valueFormatter`. `restart()` plays it again. Run `kigumi add number-ticker`. Experimental in Web Awesome: a minor release may still change it.
- **Ambiance**: Reads the colors of an image, so everything around the image can match it through CSS custom properties. Run `kigumi add ambiance`. Experimental in Web Awesome: a minor release may still change it.
