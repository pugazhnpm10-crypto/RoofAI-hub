"""
Smart file recognition — maps filenames to roofing job categories.
Uses keyword matching with priority ordering.
"""
import re
from pathlib import Path

from app.models.file import FileCategory
from app.models.job import JobType

# ─── Keyword maps (order matters — first match wins) ───────────────────────────

CATEGORY_KEYWORDS: list[tuple[FileCategory, list[str]]] = [
    (FileCategory.OVERHEAD, ["overhead", "top", "aerial", "bird", "satellite", "ortho"]),
    (FileCategory.NORTH,    ["north", "_n_", "_n.", "-n-", "facing_n", "north_"]),
    (FileCategory.EAST,     ["east", "_e_", "_e.", "-e-", "facing_e", "east_"]),
    (FileCategory.WEST,     ["west", "_w_", "_w.", "-w-", "facing_w", "west_"]),
    (FileCategory.SOUTH,    ["south", "_s_", "_s.", "-s-", "facing_s", "south_"]),
    (FileCategory.STREET_VIEW,     ["street", "road", "curb", "front_view"]),
    (FileCategory.GROUND_ALTITUDE, ["ground", "altitude", "elevation", "gnd", "alt_"]),
    (FileCategory.BEFORE,   ["before", "pre_", "pre-", "existing", "prior"]),
    (FileCategory.AFTER,    ["after", "post_", "post-", "completion", "completed", "final"]),
    (FileCategory.ROOF_UNDER,      ["under", "soffit", "interior_roof", "roof_under"]),
    (FileCategory.PITCH,    ["pitch", "slope", "angle", "rake"]),
    (FileCategory.HEIGHT,   ["height", "measure", "measurement", "tall"]),
    (FileCategory.QA,       ["qa", "quality", "inspect", "check"]),
]

VIDEO_EXTENSIONS = {".mp4", ".mov", ".avi", ".mkv", ".webm", ".m4v"}
DOCUMENT_EXTENSIONS = {".pdf", ".txt", ".docx", ".doc", ".csv", ".xlsx"}
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".tiff", ".tif", ".heic", ".bmp"}


def detect_category(filename: str) -> FileCategory:
    """Return the best-matching FileCategory for a given filename."""
    stem = Path(filename).stem.lower()
    ext = Path(filename).suffix.lower()

    # Video check first
    if ext in VIDEO_EXTENSIONS:
        # If it has 3d-ish naming, classify as 3d viewer, else generic video
        if any(kw in stem for kw in ["3d", "three", "tour", "view360"]):
            return FileCategory.VIEWER_3D
        return FileCategory.VIDEO

    if ext in DOCUMENT_EXTENSIONS:
        return FileCategory.DOCUMENT

    if ext not in IMAGE_EXTENSIONS:
        return FileCategory.OTHER

    # Image — keyword scan
    for category, keywords in CATEGORY_KEYWORDS:
        for kw in keywords:
            if kw in stem:
                return category

    return FileCategory.OTHER


def detect_job_type(files: list[str]) -> JobType:
    """
    Classify job as 3D if any directional (N/E/W/S) images exist.
    Falls back to 2D if only overhead is present.
    """
    categories = {detect_category(f) for f in files}
    directional = {FileCategory.NORTH, FileCategory.EAST, FileCategory.WEST, FileCategory.SOUTH}
    if categories & directional:
        return JobType.JOB_3D
    return JobType.JOB_2D


REQUIRED_CATEGORIES = [
    FileCategory.OVERHEAD,
    FileCategory.NORTH,
    FileCategory.EAST,
    FileCategory.WEST,
    FileCategory.SOUTH,
    FileCategory.GROUND_ALTITUDE,
    FileCategory.BEFORE,
    FileCategory.AFTER,
    FileCategory.STREET_VIEW,
    FileCategory.VIEWER_3D,
    FileCategory.PITCH,
    FileCategory.HEIGHT,
    FileCategory.QA,
]

CATEGORY_DISPLAY_NAMES = {
    FileCategory.OVERHEAD:        "Overhead Image",
    FileCategory.NORTH:           "North Image",
    FileCategory.EAST:            "East Image",
    FileCategory.WEST:            "West Image",
    FileCategory.SOUTH:           "South Image",
    FileCategory.STREET_VIEW:     "Street View",
    FileCategory.GROUND_ALTITUDE: "Ground Altitude",
    FileCategory.BEFORE:          "Before Image",
    FileCategory.AFTER:           "After Image",
    FileCategory.ROOF_UNDER:      "Roof Under",
    FileCategory.VIEWER_3D:       "3D Viewer",
    FileCategory.PITCH:           "Pitch Images",
    FileCategory.HEIGHT:          "Height Images",
    FileCategory.QA:              "QA Images",
}


def validate_folder(filenames: list[str]) -> dict:
    """
    Returns a validation report dict for a list of filenames.
    Used before committing an upload.
    """
    detected: dict[FileCategory, str] = {}
    for fn in filenames:
        cat = detect_category(fn)
        if cat not in detected:
            detected[cat] = fn  # store first match per category

    items = []
    for cat in REQUIRED_CATEGORIES:
        items.append({
            "name": CATEGORY_DISPLAY_NAMES[cat],
            "category": cat.value,
            "found": cat in detected,
            "filename": detected.get(cat),
        })

    missing = [CATEGORY_DISPLAY_NAMES[cat] for cat in REQUIRED_CATEGORIES if cat not in detected]
    img_exts = IMAGE_EXTENSIONS
    vid_exts = VIDEO_EXTENSIONS
    doc_exts = DOCUMENT_EXTENSIONS

    return {
        "items": items,
        "missing_required": missing,
        "image_count": sum(1 for f in filenames if Path(f).suffix.lower() in img_exts),
        "video_count": sum(1 for f in filenames if Path(f).suffix.lower() in vid_exts),
        "document_count": sum(1 for f in filenames if Path(f).suffix.lower() in doc_exts),
        "detected_job_type": detect_job_type(filenames).value,
        "can_proceed": True,  # missing files = warning, not block
    }
