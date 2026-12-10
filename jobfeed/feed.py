"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json
import re

CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}


def load(path="data/jobs.json"):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def normalize_city(city):
    if city is None:
        return ""
    c = str(city).strip()
    if not c:
        return ""
    key = c.casefold()
    return CITY_ALIASES.get(key, c.title())


def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = str(experience).lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = re.findall(r"\d+", e)
    return int(nums[0]) if nums else None


def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job.get("experience", ""))
    return y is not None and y <= 1


def dedupe(jobs):
    """Remove duplicates ignoring company/title/city casing and whitespace."""
    seen, out = set(), []
    for job in jobs:
        key = (
            str(job.get("company", "")).strip().casefold(),
            str(job.get("title", "")).strip().casefold(),
            normalize_city(job.get("city", "")).casefold(),
        )
        if key not in seen:
            seen.add(key)
            out.append(job)
    return out


def fresher_feed(jobs):
    cleaned = []
    for job in dedupe(jobs):
        if is_fresher(job):
            cleaned.append(dict(job, city=normalize_city(job["city"])))
    return cleaned


def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Filter jobs by city and role, optionally keeping fresher roles only."""
    city_key = normalize_city(city).casefold() if city else None
    role_key = str(role_contains).strip().casefold() if role_contains else None

    results = []
    for job in dedupe(jobs):
        if fresher_only and not is_fresher(job):
            continue
        if city_key and normalize_city(job.get("city", "")).casefold() != city_key:
            continue

        title = str(job.get("title", ""))
        if role_key and role_key not in title.casefold():
            continue

        results.append(dict(job, city=normalize_city(job["city"])))

    return sorted(results, key=lambda job: str(job.get("posted_on", "")), reverse=True)
