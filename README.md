# YouTube Algo Fixer

A simple tool to help train your YouTube algorithm by automatically watching videos from channels you actually want to see more of.

## What it does

- Opens a browser and watches videos from your chosen channels
- Watches 70-95% of each video (like a real viewer)
- Randomly likes some videos
- Occasionally scrolls through comments
- Shuffles channels and videos for natural behavior
- Runs in the background while you do other things

## Requirements

- Windows 10/11
- [Bun](https://bun.sh) runtime
- Google Chrome installed

## Setup

1. Install Bun if you haven't already:
   ```
   powershell -c "irm bun.sh/install.ps1 | iex"
   ```

2. Clone or download this repository

3. Install dependencies:
   ```
   bun install
   ```

4. Edit `channels.ts` and add the YouTube channels you want to watch

5. Log in to YouTube (only needed once):
   ```
   bun run login
   ```
   This opens Chrome - sign into your Google account, then press Enter in the terminal.

## Usage

Run the watcher:
```
bun run start
```

The tool will cycle through your channels, watching 2 random videos from each. You'll see a progress bar showing watch time remaining.

## Configuration

Edit `config.ts` to customize:

| Setting | Default | Description |
|---------|---------|-------------|
| `headless` | `true` | Run in background (no visible window) |
| `maxVideosPerChannel` | `2` | Videos to watch per channel |
| `minWatchRatio` | `0.7` | Minimum watch percentage (70%) |
| `maxWatchRatio` | `0.95` | Maximum watch percentage (95%) |
| `likeChance` | `0.4` | Chance to like a video (40%) |
| `viewCommentsChance` | `0.3` | Chance to view comments (30%) |

## Tips

- Run it once a day or a few times a week for gradual algorithm training
- Add channels you're already subscribed to but don't see in your feed
- Set `headless: false` if you want to watch what it's doing
- Your login stays saved, so you only need to run `bun run login` once

## How it works

YouTube's algorithm prioritizes content based on watch time and engagement. By consistently watching videos from specific channels, the algorithm learns to recommend more of that content. This tool automates that process so you don't have to manually train your feed.

## License

MIT
