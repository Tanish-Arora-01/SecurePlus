"""Quick smoke test for the detection pipeline.

Usage:
    python test_detect.py <image_path> [field1,field2,...] [target_name]

Examples:
    python test_detect.py test_resume.png
    python test_detect.py test_resume.png name,email,phone "Tanish Arora"
    python test_detect.py aadhaar_card.png aadhaar,name,dob,address
"""
import sys
import cv2
from index import process_image

img_path = sys.argv[1]
img = cv2.imread(img_path)
if img is None:
    print(f"❌ Failed to load: {img_path}")
    sys.exit(1)

# Parse optional blur_options
if len(sys.argv) > 2:
    blur_options = [f.strip() for f in sys.argv[2].split(",")]
else:
    blur_options = ["name", "email", "phone", "aadhaar", "pan", "address", "face"]

# Parse optional target_name
target_name = sys.argv[3] if len(sys.argv) > 3 else None

print(f"📄 Image: {img_path} ({img.shape[1]}×{img.shape[0]})")
print(f"🔍 Fields: {blur_options}")
if target_name:
    print(f"👤 Target name: {target_name}")
print("=" * 60)

erased, detections, summary = process_image(
    img, blur_options, target_name=target_name, perform_erasure=False,
)

if not detections:
    print("⚠️  No detections found.")
else:
    for d in detections:
        print(
            f"  [{d.field_type.upper():10s}] "
            f"text='{d.matched_text}' "
            f"conf={d.confidence}% "
            f"method={d.detection_method} "
            f"box=({d.bounding_box.x},{d.bounding_box.y},{d.bounding_box.width},{d.bounding_box.height})"
        )

print("=" * 60)
print(f"Summary: {summary.model_dump()}")

# Optionally save erased image
if "--save" in sys.argv:
    erased_img, _, _ = process_image(
        cv2.imread(img_path), blur_options, target_name=target_name, perform_erasure=True,
    )
    out_path = img_path.rsplit(".", 1)[0] + "_erased.png"
    cv2.imwrite(out_path, erased_img)
    print(f"💾 Saved erased image to: {out_path}")
