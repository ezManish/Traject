# TRAJECT Meta Threads Collector

Official Meta Threads ingestion package (`app.collectors.threads`) transforming Threads Graph API posts into TRAJECT's unified [`CanonicalMessage`](../../schemas/canonical_message.py) contract.

## 1. Environment Configuration

Add your Meta Threads access token in the repository root `.env`:
```env
THREADS_ACCESS_TOKEN=your_threads_access_token_here
```

## 2. Batch Collection CLI

Run from `backend/` (`--user` and `--query` are mutually exclusive; defaults to `--user me`):
```powershell
# Collect posts for an authenticated user/handle:
python -m app.collectors.threads.collector --user me --limit 50

# Search public Threads posts by keyword or hashtag:
python -m app.collectors.threads.collector --query "cybersecurity" --limit 50
```

Additional CLI flag:
- `--raw-dir <path>`: Custom raw JSONL directory (defaults to configured `DATA_RAW_DIR/threads`).

Raw payloads append safely to `data/raw/threads/{username}_{timestamp}.jsonl`.

## 3. Canonical Normalization & Offline Replay

`ThreadsNormalizer.normalize()` (`backend/app/normalizers/threads.py`) builds canonical IDs formatted as `threads:{native_id}` (`Platform.THREADS`), preserving `@mentions`, `#hashtags`, URLs, engagement metadata, and `raw_reference` provenance.

Replay raw JSONL logs 100% offline with zero network calls:
```powershell
python -m app.replay.threads_jsonl --input ../data/raw/threads
python -m app.replay.threads_jsonl --input ../data/raw/threads --output ../data/processed/threads/replayed.jsonl
```

## 4. Automated Offline Tests

```powershell
pytest tests/test_threads_collector.py tests/test_threads_normalizer.py tests/test_threads_replay.py -q
```

For end-to-end architecture and ML pipeline details, see [`docs/COMPLETE_TECHNICAL_GUIDE.md`](../../../../docs/COMPLETE_TECHNICAL_GUIDE.md).
