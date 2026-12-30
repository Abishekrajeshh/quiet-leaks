# Quiet Leaks

Find the small overspends that come back every month and never reach your report limit.

![Screenshot of the app](docs/screenshot.png)

**Sample data for demonstration.** The agency and its numbers are made up. No employer data is used anywhere.

## Problem

Most variance reports have a limit. Anything smaller doesn't get explained. That works for one month at a time, but a line can miss by a little every month and never show up.

## Why I built it

My first tool, [Mute the Noise](https://github.com/Abishekrajeshh/mute-the-noise-finance), hides small variances. It looks at one month at a time, so it can't see a small miss that keeps coming back. This one checks for that.

## Live demo

[Open the app](https://abishekrajeshh.github.io/quiet-leaks/)

## What it does

- Finds cost lines that went over budget several months in a row without ever reaching your limit.
- Shows every line and month on one grid, with the months that reached the limit outlined.
- Compares each line's biggest month with its total for the whole period.
- Shows what waiting longer costs, and how many lines you might flag by luck if you wait less.
- Points out lines that are under budget every time.
- Takes your own rows, pasted from a spreadsheet, and downloads the results.

## How to run

Download the folder and open `index.html` in a browser. There is nothing to install. The page loads its font from Google Fonts. What you type stays in the browser tab and is gone when you close it.

## How the calculations work

- **Miss** = actual cost − budget. A miss smaller than the "close enough" percent counts as on budget and ends a run.
- **Repeating** = the latest months all missed the same way, for at least as many months as you asked for.
- **By luck** = number of lines ÷ 2 to the power of the months in a row. It treats each line as a coin flip, which real budgets aren't, so it's a rough guide.

If you have Node, `node --test tests/` checks the rules, including the luck figure against every possible 12-month coin-flip year.

## Limits

- It uses one budget for every month. A seasonal cost with a flat budget can look like a leak.
- It can't tell you why a line keeps missing.
- The starting limits are examples. Use your own team's policy.
