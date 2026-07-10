import easyocr
import urllib.request
import cv2
import numpy as np

url = "https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png"
req = urllib.request.urlopen(url)
arr = np.asarray(bytearray(req.read()), dtype=np.uint8)
img = cv2.imdecode(arr, -1)

reader = easyocr.Reader(['en'], gpu=False)
results = reader.readtext(img, mag_ratio=2.0)
for bbox, text, conf in results:
    if "gmail" in text.lower() or "tanish" in text.lower() or "@" in text or "9461" in text:
        print(f"FOUND: '{text}', conf: {conf}")
