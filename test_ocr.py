import cv2, numpy as np, requests, pytesseract
import regex as re
url = 'https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png'
resp = requests.get(url)
np_img = np.frombuffer(resp.content, np.uint8)
img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)
data = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT)
for i in range(len(data['text'])):
    t = data['text'][i].strip()
    conf = data['conf'][i]
    if t and int(conf) >= 40:
        print(f'\"{t}\" (conf: {conf})')
        if re.search(r'[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}', t, re.IGNORECASE):
            print('--- EMAIL MATCH ---')
