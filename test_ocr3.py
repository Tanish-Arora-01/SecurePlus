import cv2, numpy as np, requests, pytesseract
url = 'https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png'
resp = requests.get(url)
np_img = np.frombuffer(resp.content, np.uint8)
img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)

# Upscale by 3x and Grayscale
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
gray = cv2.resize(gray, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)

# Let's run with standard PSM and print everything
data = pytesseract.image_to_data(gray, output_type=pytesseract.Output.DICT)
for i in range(len(data['text'])):
    t = data['text'][i].strip()
    if len(t) > 3:
        print(t)
