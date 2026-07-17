from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import cv2
import pytesseract
from pytesseract import Output
import mediapipe as mp
import numpy as np
import os
from dotenv import load_dotenv
import regex as re
import base64
from typing import Optional
import time
import json

# Minimum OCR confidence (0-100) to consider a box
# Tesseract provides reliable confidence scores for documents
MIN_CONFIDENCE = 40

# ============================================================
# 🔧 Environment & Initialization
# ============================================================
load_dotenv()



# Initialize MediaPipe
mp_face_detection = mp.solutions.face_detection
face_detection = mp_face_detection.FaceDetection(
    model_selection=1, min_detection_confidence=0.5
)

# ============================================================
# 🌍 FastAPI setup
# ============================================================
app = FastAPI(title="Polaris OCR Smart Erase API", version="9.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# 🧩 Models
# ============================================================
class BoundingBox(BaseModel):
    x: int
    y: int
    width: int
    height: int


class DetectionDetail(BaseModel):
    field_type: str
    matched_text: str
    matched_pattern: str
    confidence: int
    bounding_box: BoundingBox
    line_number: int
    detection_method: str


class DetectionSummary(BaseModel):
    total_detections: int
    total_regions_erased: int
    fields_by_type: dict[str, int]
    average_confidence: float
    processing_time_ms: Optional[float] = None


class BlurRequest(BaseModel):
    image_url: str
    blur_options: list[str] = [
        "name", "email", "phone", "aadhaar", "pan",
        "address", "password", "face",
    ]
    target_name: Optional[str] = None


class BlurResponse(BaseModel):
    blurred_image_base64: str
    detections: list[DetectionDetail]
    summary: DetectionSummary


class ExplainRequest(BaseModel):
    image_url: str
    blur_options: list[str] = [
        "name", "email", "phone", "aadhaar", "pan",
        "address", "password", "face",
    ]
    target_name: Optional[str] = None


class ExplainResponse(BaseModel):
    detections: list[DetectionDetail]
    summary: DetectionSummary


# ============================================================
# 📋 Groq LLM Helper
# ============================================================
def call_groq_llm_for_pii(ocr_texts_with_ids: str, blur_options: list[str], target_name: Optional[str]) -> list[dict]:
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key:
        print("⚠️ Warning: GROQ_API_KEY not found in environment. Skipping LLM detection.")
        return []

    # Filter out "face" as it's handled by MediaPipe
    options_to_detect = [opt for opt in blur_options if opt != "face"]
    if not options_to_detect and not target_name:
        return []

    target_name_instruction = ""
    if target_name:
        target_name_instruction = f"CRITICAL: The target person's name is '{target_name}'. ONLY flag this exact name (or parts of it) as 'name'."

    # Build per-category guidance only for the requested options
    CATEGORY_DEFINITIONS = {
        "name": "Personal human names (e.g. John Doe). MUST be a real human name. NEVER flag job roles like 'Developer' or 'Intern'. NEVER flag technical terms like 'AI' or 'Software'.",
        "email": "Email addresses (contains @ symbol).",
        "phone": "Phone or mobile numbers, including country codes. Do NOT flag years, ID numbers, or zip codes.",
        "address": "Physical street addresses, house numbers, locality/area names, city, state, pin/zip codes that form a mailing address.",
        "aadhaar": "12-digit Aadhaar UID numbers (e.g. 1234 5678 9012).",
        "pan": "Indian PAN card numbers (5 uppercase letters, 4 digits, 1 uppercase letter, e.g. ABCDE1234F).",
        "passport": "Passport numbers.",
        "voter": "Voter ID / EPIC numbers.",
        "dob": "Dates of birth specifically (not general dates like employment dates or graduation years).",
        "dl": "Driving licence numbers.",
        "credit": "Credit or debit card numbers (16-digit groups).",
        "account": "Bank account numbers.",
        "password": "Passwords or passcodes.",
    }
    active_definitions = "\n".join(
        f"- {cat}: {CATEGORY_DEFINITIONS.get(cat, cat)}"
        for cat in options_to_detect
        if cat in CATEGORY_DEFINITIONS
    )

    # We'll ask the LLM to think first to improve accuracy, then output a JSON object with a 'detections' array.
    system_prompt = f"""You are a highly accurate, conservative privacy redaction assistant.
You will be given OCR-extracted text items in the format [ID] Text.

Your ONLY job is to flag items that contain EXACTLY these requested PII categories and absolutely nothing else:
{active_definitions}
{target_name_instruction}

CRITICAL RULES:
1. Be accurate. Flag items you are confident match a requested category.
2. DO NOT flag job titles (e.g. Software Developer, Intern, Engineer).
3. DO NOT flag company/employer names (e.g. Sahii.in, HCLTech).
4. DO NOT flag university/school names.
5. DO NOT flag dates, years, or URLs (unless requested).
6. DO NOT invent categories. You may ONLY output the categories listed above.

Output format MUST be valid JSON containing a "detections" array. Do not include markdown formatting like ```json.
Example Output:
{{
  "detections": [
    {{"id": 2, "type": "email"}},
    {{"id": 5, "type": "phone"}},
    {{"id": 0, "type": "name"}}
  ]
}}"""

    try:
        print(f"🤖 Sending {len(options_to_detect)} options to Groq LLM...", flush=True)
        print(f"=== OCR TEXTS ===\n{ocr_texts_with_ids}\n=================", flush=True)
        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {groq_api_key}",
                "Content-Type": "application/json"
            },
            json={
                "model": "llama-3.3-70b-versatile",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": ocr_texts_with_ids}
                ],
                "temperature": 0.0,
            },
            timeout=30
        )
        response.raise_for_status()
        result_json = response.json()

        content = result_json["choices"][0]["message"]["content"].strip()
        print(f"🤖 Groq raw response: {content[:400]}")

        # Strip markdown code fences if present
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
            content = content.strip()

        parsed = json.loads(content)

        if isinstance(parsed, list):
            return parsed
        # Handle {items: [...]} wrapper
        if isinstance(parsed, dict):
            for val in parsed.values():
                if isinstance(val, list):
                    return val
        return []
    except Exception as e:
        print(f"❌ Groq API error: {e}")
        return []


# ============================================================
# 🧰 Utilities
# ============================================================
def download_image(url: str):
    """Download an image from a URL and return as a BGR numpy array."""
    response = requests.get(url, timeout=30)
    if response.status_code != 200:
        raise HTTPException(
            status_code=400,
            detail="Failed to download image from URL",
        )
    np_img = np.frombuffer(response.content, np.uint8)
    img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid image or failed to decode from URL",
        )
    return img


def _redact_display(text: str, field_type: str) -> str:
    """Create a redacted display version of detected text."""
    if field_type == "face":
        return "[FACE]"
    if field_type == "email":
        parts = text.split("@")
        if len(parts) == 2:
            local = parts[0]
            return f"{local[0]}{'*' * (len(local) - 1)}@{parts[1]}"
    if field_type == "phone":
        digits = re.sub(r"\D", "", text)
        if len(digits) >= 4:
            return digits[:2] + "*" * (len(digits) - 4) + digits[-2:]
    if field_type in ("pan", "aadhaar", "passport", "voter", "dl", "credit", "account"):
        clean = re.sub(r"\s", "", text)
        if len(clean) >= 4:
            return clean[:2] + "*" * (len(clean) - 4) + clean[-2:]
    if len(text) > 2:
        return text[0] + "*" * (len(text) - 2) + text[-1]
    return "*" * len(text)


def _sample_background_color(image, x, y, w, h):
    """Sample background color from 8 points around a bounding box, return median."""
    h_img, w_img = image.shape[:2]
    pad = 10  # sampling distance outside the box

    candidates = [
        (x - pad, y - pad),             # top-left
        (x + w + pad, y - pad),         # top-right
        (x - pad, y + h + pad),         # bottom-left
        (x + w + pad, y + h + pad),     # bottom-right
        (x - pad, y + h // 2),          # left mid
        (x + w + pad, y + h // 2),      # right mid
        (x + w // 2, y - pad),          # top mid
        (x + w // 2, y + h + pad),      # bottom mid
    ]

    samples = []
    for px, py in candidates:
        px = max(0, min(w_img - 1, px))
        py = max(0, min(h_img - 1, py))
        samples.append(image[py, px].tolist())

    if not samples:
        return (255, 255, 255)  # fallback: white

    return tuple(int(c) for c in np.median(samples, axis=0))


def _iou(box1, box2):
    """Intersection-over-Union for two (x, y, w, h) rectangles."""
    x1, y1, w1, h1 = box1
    x2, y2, w2, h2 = box2

    xi1 = max(x1, x2)
    yi1 = max(y1, y2)
    xi2 = min(x1 + w1, x2 + w2)
    yi2 = min(y1 + h1, y2 + h2)

    inter = max(0, xi2 - xi1) * max(0, yi2 - yi1)
    union = w1 * h1 + w2 * h2 - inter
    return inter / union if union > 0 else 0


def _deduplicate_regions(regions, detections):
    """Remove overlapping duplicate regions using IoU > 0.5 threshold."""
    if not regions:
        return regions, detections

    keep = []
    for i in range(len(regions)):
        x1, y1, w1, h1, _ = regions[i]
        is_dup = False
        for j in keep:
            x2, y2, w2, h2, _ = regions[j]
            if _iou((x1, y1, w1, h1), (x2, y2, w2, h2)) > 0.5:
                is_dup = True
                break
        if not is_dup:
            keep.append(i)

    return [regions[i] for i in keep], [detections[i] for i in keep]


# ============================================================
# 🖼 Image Preprocessing (OCR fallback only)
# ============================================================
def preprocess_for_ocr(image):
    """Denoise and enhance contrast for OCR fallback.

    Deskewing is intentionally omitted — rotating the image shifts bounding-box
    coordinates, causing erasure to land on the wrong regions of the original.
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    denoised = cv2.fastNlMeansDenoising(gray, h=30)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(denoised)
    return enhanced


# ============================================================
# 🧠 Core Detection + Erasure Pipeline
# ============================================================
def _get_value_boxes(keyword_box, all_boxes, multiline=False):
    """Find OCR boxes that likely contain the *value* for a keyword label.

    Searches ALL boxes for entries on the same line to the right of the
    keyword, or below it when *multiline* is True (e.g. multi-line addresses).
    """
    kb = keyword_box
    related = []

    for box in all_boxes:
        if box["id"] == kb["id"]:
            continue

        # --- Same line: similar vertical centre AND to the right ---
        y_tol = max(15, kb["h"] * 0.8)
        on_same_line = (
            abs(box["center_y"] - kb["center_y"]) < y_tol
            and box["x"] > kb["x"] + kb["w"] * 0.3
        )
        # Don't search too far right (10× keyword width max)
        too_far_right = box["x"] - (kb["x"] + kb["w"]) > kb["w"] * 10

        if on_same_line and not too_far_right:
            related.append(box)
        elif multiline:
            # Below keyword, within 6 line-heights, roughly aligned
            below = box["y"] > kb["y"] and box["y"] < kb["y"] + max(20, kb["h"]) * 6
            aligned = abs(box["x"] - kb["x"]) < max(40, kb["w"] * 3)
            if below and aligned:
                related.append(box)

    # Sort top-to-bottom, left-to-right
    related.sort(key=lambda b: (b["y"], b["x"]))
    return related


def process_image(image, blur_options, target_name=None, perform_erasure=True):
    """Run the full PII detection and optional erasure pipeline.

    Steps:
      A. Face detection  (MediaPipe)
      B. OCR             (EasyOCR, dual-pass with fallback)
      C. Target-name matching
      D. Pattern-based detection (direct regex + keyword proximity)
      E. NER for addresses
      F. Deduplication
      G. Smart erase
    """
    start_time = time.time()

    h_orig, w_orig = image.shape[:2]
    detections: list[DetectionDetail] = []
    regions_to_erase = []       # (x, y, w, h, blur_type)
    erased_box_ids: set = set() # prevent double-flagging the same OCR box

    # ----------------------------------------------------------------
    # A. Face Detection (MediaPipe)
    # ----------------------------------------------------------------
    if "face" in blur_options:
        img_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        results = face_detection.process(img_rgb)
        if results and results.detections:
            for d in results.detections:
                bboxC = d.location_data.relative_bounding_box
                x = int(bboxC.xmin * w_orig)
                y = int(bboxC.ymin * h_orig)
                w = int(bboxC.width * w_orig)
                h = int(bboxC.height * h_orig)
                conf = int(d.score[0] * 100)

                # Expand slightly for complete face coverage
                x = max(0, x - int(w * 0.1))
                y = max(0, y - int(h * 0.2))
                w = min(w_orig - x, int(w * 1.2))
                h = min(h_orig - y, int(h * 1.4))

                regions_to_erase.append((x, y, w, h, "face"))
                detections.append(DetectionDetail(
                    field_type="face",
                    matched_text="[FACE]",
                    matched_pattern="mediapipe_face",
                    confidence=conf,
                    bounding_box=BoundingBox(x=x, y=y, width=w, height=h),
                    line_number=-1,
                    detection_method="mediapipe",
                ))

    # ----------------------------------------------------------------
    # B. OCR — Tesseract
    # ----------------------------------------------------------------
    # Upscale the image by 3x to improve Tesseract accuracy on small fonts.
    # Coordinates must be scaled back down.
    scale_factor = 3.0
    h_orig, w_orig = image.shape[:2]
    upscaled = cv2.resize(image, (int(w_orig * scale_factor), int(h_orig * scale_factor)), interpolation=cv2.INTER_CUBIC)
    # Convert image to RGB for standard Tesseract pass
    rgb_image = cv2.cvtColor(upscaled, cv2.COLOR_BGR2RGB)
    
    # Create adaptive thresholded version for white-on-black text (documents/terminals)
    gray = cv2.cvtColor(upscaled, cv2.COLOR_BGR2GRAY)
    adaptive = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 15, 4)
    adaptive_rgb = cv2.cvtColor(adaptive, cv2.COLOR_GRAY2RGB)

    # Create white-text isolation version (for video calls / subtitles / complex overlays)
    # Extracts only near-white pixels and puts them on a white background (as black text)
    mask = cv2.inRange(upscaled, np.array([200, 200, 200]), np.array([255, 255, 255]))
    white_isolated = cv2.bitwise_not(mask)
    white_isolated_rgb = cv2.cvtColor(white_isolated, cv2.COLOR_GRAY2RGB)

    ocr_boxes: list[dict] = []
    full_text_parts: list[str] = []
    
    box_id_counter = 0

    # Run Tesseract three times: Standard, Adaptive Threshold, and White-Text Isolation
    for img_pass in [rgb_image, adaptive_rgb, white_isolated_rgb]:
        # PSM 11 (Sparse text) prevents Tesseract from merging icons into text on resumes
        ocr_data = pytesseract.image_to_data(img_pass, output_type=Output.DICT, config='--psm 11')

        for i in range(len(ocr_data['text'])):
            text = str(ocr_data['text'][i]).strip()
            conf = int(ocr_data['conf'][i])
            
            # Filter out empty text and low confidence predictions
            if not text or conf < MIN_CONFIDENCE:
                continue
                
            # Scale bounding box coordinates back to the original image size
            x_min = int(ocr_data['left'][i] / scale_factor)
            y_min = int(ocr_data['top'][i] / scale_factor)
            w = int(ocr_data['width'][i] / scale_factor)
            h = int(ocr_data['height'][i] / scale_factor)

            ocr_boxes.append({
                "id": box_id_counter,
                "text": text,
                "clean_text": re.sub(r"[^a-z0-9]", "", text.strip().lower()),
                "conf": conf,
                "x": x_min, "y": y_min, "w": w, "h": h,
                "center_y": y_min + h / 2,
                "center_x": x_min + w / 2,
            })
            full_text_parts.append(text)
            box_id_counter += 1

    print(f"📝 OCR found {len(ocr_boxes)} text boxes")

    # ----------------------------------------------------------------
    # C. LLM Processing (Groq API)
    # ----------------------------------------------------------------
    # Format OCR boxes for the LLM
    ocr_texts = []
    for box in ocr_boxes:
        if box["conf"] >= MIN_CONFIDENCE:
            ocr_texts.append(f"[{box['id']}] {box['text']}")
    
    ocr_texts_with_ids = "\n".join(ocr_texts)

    if ocr_texts_with_ids and (set(blur_options) - {"face"} or target_name):
        print(f"🤖 Sending {len(ocr_texts)} text items to Groq LLM...")
        llm_start = time.time()
        pii_detections = call_groq_llm_for_pii(ocr_texts_with_ids, blur_options, target_name)
        print(f"✅ Groq LLM returned {len(pii_detections)} findings in {(time.time() - llm_start):.2f}s")
        
        # Match LLM findings back to OCR boxes
        for item in pii_detections:
            box_id = item.get("id")
            pii_type = item.get("type", "unknown")
            
            # Find the corresponding box
            matched_box = next((b for b in ocr_boxes if b["id"] == box_id), None)
            
            if matched_box and matched_box["id"] not in erased_box_ids:
                erased_box_ids.add(matched_box["id"])
                regions_to_erase.append(
                    (matched_box["x"], matched_box["y"], matched_box["w"], matched_box["h"], "color")
                )
                detections.append(DetectionDetail(
                    field_type=pii_type,
                    matched_text=_redact_display(matched_box["text"], pii_type),
                    matched_pattern="llm_detected",
                    confidence=matched_box["conf"],
                    bounding_box=BoundingBox(
                        x=matched_box["x"], y=matched_box["y"],
                        width=matched_box["w"], height=matched_box["h"],
                    ),
                    line_number=-1,
                    detection_method="groq_llm",
                ))

    # ----------------------------------------------------------------
    # F. Deduplication (IoU > 0.5 → merge)
    # ----------------------------------------------------------------
    regions_to_erase, detections = _deduplicate_regions(
        regions_to_erase, detections
    )

    # ----------------------------------------------------------------
    # G. Smart Erase (Rendering)
    # ----------------------------------------------------------------
    if perform_erasure:
        for (x, y, w, h, b_type) in regions_to_erase:
            # Clamp to image bounds
            x = max(0, min(w_orig - 1, x))
            y = max(0, min(h_orig - 1, y))
            w = max(1, min(w_orig - x, w))
            h = max(1, min(h_orig - y, h))

            if b_type == "face":
                roi = image[y : y + h, x : x + w]
                blurred = cv2.GaussianBlur(roi, (99, 99), 30)
                image[y : y + h, x : x + w] = blurred
            else:
                # Sample background colour from around the box (median of 8 pts)
                color = _sample_background_color(image, x, y, w, h)
                # Slight padding for cleaner edges
                pad = 2
                ex = max(0, x - pad)
                ey = max(0, y - pad)
                ew = min(w_orig - ex, w + 2 * pad)
                eh = min(h_orig - ey, h + 2 * pad)
                cv2.rectangle(image, (ex, ey), (ex + ew, ey + eh), color, -1)

    # ----------------------------------------------------------------
    # H. Build Summary
    # ----------------------------------------------------------------
    elapsed_ms = (time.time() - start_time) * 1000
    fields_by_type: dict[str, int] = {}
    total_conf = 0
    for d in detections:
        fields_by_type[d.field_type] = fields_by_type.get(d.field_type, 0) + 1
        total_conf += d.confidence

    summary = DetectionSummary(
        total_detections=len(detections),
        total_regions_erased=len(regions_to_erase),
        fields_by_type=fields_by_type,
        average_confidence=(
            round(total_conf / len(detections), 1) if detections else 0.0
        ),
        processing_time_ms=round(elapsed_ms, 2),
    )

    print(
        f"✅ Detected {len(detections)} fields, "
        f"erased {len(regions_to_erase)} regions in {elapsed_ms:.0f}ms"
    )
    return image, detections, summary


# ============================================================
# 🌍 Endpoints
# ============================================================
@app.post("/blur", response_model=BlurResponse)
def blur_image(req: BlurRequest):
    try:
        print(f"🟢 [REQUEST] url={req.image_url}, fields={req.blur_options}")
        img = download_image(req.image_url)
        erased, detections, summary = process_image(
            img, req.blur_options, req.target_name, perform_erasure=True,
        )
        _, buf = cv2.imencode(".png", erased)
        img_b64 = base64.b64encode(buf.tobytes()).decode("utf-8")

        return JSONResponse(content={
            "blurred_image_base64": img_b64,
            "detections": [d.model_dump() for d in detections],
            "summary": summary.model_dump(),
        })
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(
            status_code=500, detail=f"Error processing image: {e}",
        )


@app.post("/explain", response_model=ExplainResponse)
def explain_detections(req: ExplainRequest):
    try:
        print(f"🔍 [EXPLAIN] url={req.image_url}, fields={req.blur_options}")
        img = download_image(req.image_url)
        _, detections, summary = process_image(
            img, req.blur_options, req.target_name, perform_erasure=False,
        )

        return JSONResponse(content={
            "detections": [d.model_dump() for d in detections],
            "summary": summary.model_dump(),
        })
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(
            status_code=500, detail=f"Error explaining detections: {e}",
        )


@app.get("/health")
def health_check():
    return {"status": "ok", "version": "9.0"}
