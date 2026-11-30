"""Shared CV/JD parse workflows used by HTTP routes and the RabbitMQ worker."""

from __future__ import annotations

import asyncio
import logging
import re

import httpx

from app.services.embedder import embed
from app.services.parser import parse_cv as parse_cv_text
from app.services.parser import parse_jd as parse_jd_text
from app.services.pdf_extractor import extract_text


async def parse_jd_content(jd_text: str) -> dict:
    parsed = await parse_jd_text(jd_text)
    jd_embedding = None
    error = None
    try:
        jd_embedding = await embed(parsed.build_embed_text())
    except Exception as exc:
        error = f"Embed failed: {exc}"
        logging.exception("Error embedding JD")
    return {"parsed_jd": parsed, "jd_embedding": jd_embedding, "error": error}


async def _fetch_file(url: str, client: httpx.AsyncClient) -> tuple[bytes, str]:
    """Download a CV and infer its filename from response headers or URL."""
    last_exc: Exception | None = None
    for attempt in range(3):
        try:
            response = await client.get(url, follow_redirects=True, timeout=30.0)
            response.raise_for_status()
            break
        except (httpx.TransportError, httpx.ConnectError) as exc:
            last_exc = exc
            await asyncio.sleep(1.5 * (attempt + 1))
    else:
        assert last_exc is not None
        raise last_exc

    filename = ""
    content_disposition = response.headers.get("content-disposition", "")
    if content_disposition:
        match = re.search(
            r"filename\*?=(?:UTF-8'')?[\"']?([^\"';\r\n]+)",
            content_disposition,
            re.IGNORECASE,
        )
        if match:
            filename = match.group(1).strip().strip("\"'")

    if not filename:
        filename = url.split("?")[0].rstrip("/").split("/")[-1]
    if "." not in filename.rsplit("/", 1)[-1]:
        content_type = response.headers.get("content-type", "")
        extension = ".docx" if "wordprocessingml" in content_type or "docx" in content_type else ".pdf"
        filename += extension
    return response.content, filename


async def _parse_one_cv(url: str, client: httpx.AsyncClient) -> dict:
    try:
        file_bytes, filename = await _fetch_file(url, client)
    except httpx.HTTPStatusError as exc:
        return {"url": url, "error": f"HTTP {exc.response.status_code} when downloading file"}
    except httpx.RequestError as exc:
        return {"url": url, "error": f"Network error: {exc}"}

    try:
        raw_text = extract_text(file_bytes, filename)
    except ValueError as exc:
        return {"url": url, "error": str(exc)}
    if not raw_text.strip():
        return {"url": url, "error": "No text could be extracted from file"}

    try:
        parsed = await parse_cv_text(raw_text)
    except Exception as exc:
        logging.exception("CV parse failed for %s", url)
        return {"url": url, "error": f"Parse/embed failed: {exc}"}

    if not parsed.is_resume:
        return {
            "url": url,
            "cv_raw_text": raw_text,
            "parsed_cv": parsed,
            "error": "Tài liệu tải lên không phải là CV/hồ sơ ứng viên hợp lệ",
        }

    try:
        cv_embedding = await embed(parsed.build_embed_text())
    except Exception as exc:
        logging.exception("CV embedding failed for %s", url)
        return {
            "url": url,
            "cv_raw_text": raw_text,
            "parsed_cv": parsed,
            "error": f"Parse/embed failed: {exc}",
        }

    return {
        "url": url,
        "cv_raw_text": raw_text,
        "parsed_cv": parsed,
        "cv_embedding": cv_embedding,
        "error": None,
    }


async def parse_cv_urls(urls: list[str]) -> list[dict]:
    async with httpx.AsyncClient() as client:
        return await asyncio.gather(*[_parse_one_cv(url, client) for url in urls])
