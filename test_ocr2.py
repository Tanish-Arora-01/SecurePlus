import cv2, numpy as np, requests, pytesseract
import regex as re
url = 'https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png'
resp = requests.get(url)
np_img = np.frombuffer(resp.content, np.uint8)
img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
_, thresh = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)

data = pytesseract.image_to_data(thresh, output_type=pytesseract.Output.DICT)
for i in range(len(data['text'])):
    t = data['text'][i].strip()
    if '1105' in t or 'gmail' in t.lower() or '@' in t:
        print(f'"{t}" (conf: {data["conf"][i]})')
