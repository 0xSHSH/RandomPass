<img src="key.svg" width="60" alt="">

# RandomPass

**Offline password and PIN generator by Shanmukh Sharma**

[Download the app](https://github.com/0xSHSH/RandomPass/releases/download/v2.0.0/RandomPass.zip) · [Checks](https://github.com/0xSHSH/RandomPass/actions) · [Release notes and checksum](https://github.com/0xSHSH/RandomPass/releases/tag/v2.0.0)

Extract the ZIP and open **index.html** in a modern browser. Keep the four files together. No installation, account or internet connection is required. Use a fresh value for each account and save it in a password manager. Never reuse values shown in screenshots.

<p><img width="77%" src="screens/1440.png" alt="Dark desktop password generator"> <img width="19%" src="screens/360.png" alt="Light mobile generator"></p>

## Pick a starting point

| Mode | Default | Best for |
| --- | --- | --- |
| Password | 20 characters with all four groups | A new login |
| Readable | 20 letters and digits with lookalikes removed | Typing across devices |
| PIN | 6 digits, including possible leading zeros | Devices that require a numeric code |

Changing settings generates a new value immediately. Select **Generate** to reroll. Each checked group contributes at least one character, so the slider minimum follows your selection. Passwords support up to 128 characters and PINs up to 12 digits. Short codes are easy to guess. Use them only where required and prefer systems with attempt limits.

## Privacy and randomness

- The browser supplies random bytes through Web Crypto. The generator rejects incomplete byte ranges to avoid modulo bias and retries candidates missing a selected group. Generation stops if secure randomness is unavailable.
- The meter displays the whole bits of randomness for the permitted output space, accounting for required groups. It assumes a fresh, unedited result. It cannot predict how a site stores passwords or whether a password has leaked.
- No analytics, remote assets, saved history or app storage. A content security policy blocks outbound connections from the page. **Hide** masks the display. **Clear** removes the current result from the interface but cannot erase clipboard history or guarantee memory wiping.
- If the browser blocks clipboard access, reveal the result and press **Copy** to select it for manual copying. Browser extensions and clipboard sync can access sensitive information. Use a trusted device.

## Run the checks

The app has no build step. Only development tests need Node.js 24, Python and Playwright.

~~~sh
node --test test.cjs
python -m pip install playwright
python -m playwright install chromium
python browser.py
~~~

The Node suite covers all 15 nonempty character selections, length boundaries, invalid settings, output counts and digit 9. Chromium checks both layouts, PIN and readable presets, hiding, clipboard failure and clearing. Screenshots are generated in screens/ using disposable test values.


---

If you found this repository useful, you can support [Shanmukh Sharma’s open-source work](https://buymeacoffee.com/shanmukhsharma).

[![Buy me a coffee](https://img.shields.io/badge/Buy_me_a_coffee-FFDD00?style=flat-square&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/shanmukhsharma)
