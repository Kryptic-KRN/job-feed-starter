# job-feed-starter (practice repo for a hiring task)

A small Python job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts) into a fresher-only feed.

Run tests: `python3 -m pip install pytest && python3 -m pytest -q`.

Run the API: `python3 server.py`

Endpoints:
- `GET http://localhost:8000/jobs`
- `GET http://localhost:8000/jobs?city=Pune&q=analyst`
