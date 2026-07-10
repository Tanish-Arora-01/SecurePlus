import requests

url = "http://localhost:8000/blur"
payload = {
    "image_url": "https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png",
    "blur_options": ["name", "email", "phone"]
}
try:
    print("Calling API...")
    res = requests.post(url, json=payload, timeout=30)
    print("Status:", res.status_code)
    if res.status_code == 200:
        data = res.json()
        print("Summary:", data.get("summary"))
    else:
        print("Response:", res.text)
except Exception as e:
    print("Exception:", e)
