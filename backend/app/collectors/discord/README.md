# TRAJECT Discord Collector

Official Discord ingestion package (`app.collectors.discord`) transforming raw Discord messages into TRAJECT's unified [`CanonicalMessage`](../../schemas/canonical_message.py) contract.

## 1. Environment Configuration

Add your Discord Bot token in the repository root `.env`:
```env
DISCORD_BOT_TOKEN=your_discord_bot_token_here
```

## 2. Batch Collection CLI

Run from `backend/` (mutually exclusive target mode: `--channel`, `--guild`, or `--all`):
```powershell
# Single Discord channel by snowflake ID:
python -m app.collectors.discord.collector --channel <channel_id> --limit 50

# All accessible text channels inside a server/guild:
python -m app.collectors.discord.collector --guild <guild_id> --limit 50

# All accessible channels across all joined servers:
python -m app.collectors.discord.collector --all --limit 50
```

Additional CLI flag:
- `--raw-dir <path>`: Custom raw JSONL directory (defaults to configured `DATA_RAW_DIR/discord`).

Raw payloads append safely to `data/raw/discord/{channel_name}_{timestamp}.jsonl`.

## 3. Canonical Normalization & Offline Replay

`DiscordNormalizer.normalize()` (`backend/app/normalizers/discord.py`) builds canonical IDs formatted as `discord:{native_id}` (`Platform.DISCORD`), preserving attachments, reactions, reply references, mentions (`<@id>` / `@username`), hashtags, and URLs.

Replay raw JSONL logs 100% offline with zero network calls:
```powershell
python -m app.replay.discord_jsonl --input ../data/raw/discord
python -m app.replay.discord_jsonl --input ../data/raw/discord --output ../data/processed/discord/replayed.jsonl
```

## 4. Automated Offline Tests

```powershell
pytest tests/test_discord_collector.py tests/test_discord_normalizer.py tests/test_discord_replay.py -q
```

For end-to-end architecture and ML pipeline details, see [`docs/COMPLETE_TECHNICAL_GUIDE.md`](../../../../docs/COMPLETE_TECHNICAL_GUIDE.md).
