import cv2
import urllib.request
import numpy as np
from index import process_image

url = "https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png"
req = urllib.request.urlopen(url)
arr = np.asarray(bytearray(req.read()), dtype=np.uint8)
img = cv2.imdecode(arr, -1)

# Options to test
blur_options = ["name", "email", "phone"]

print("Starting process_image...")
erased_img, detections, summary = process_image(img, blur_options=blur_options, target_name="Tanish")

print("--- SUMMARY ---")
print(summary)

print("--- DETECTIONS ---")
for d in detections:
    print(d)

print("Done testing.")
