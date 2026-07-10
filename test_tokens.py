import cv2, numpy as np, requests, pytesseract
url = 'https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png'
resp = requests.get(url)
np_img = np.frombuffer(resp.content, np.uint8)
img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
ocr_image = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
data = pytesseract.image_to_data(ocr_image, output_type=pytesseract.Output.DICT)
for i, t in enumerate(data['text']):
    if 'gmail' in t.lower():
        print(f"Token {i}: '{t}', conf: {data['conf'][i]}")
