import requests

url = 'http://localhost:8000/explain'
payload = {
    'image_url': 'https://res.cloudinary.com/dlqmb0jce/image/upload/v1783148424/secureplus/tou5jk3kqqdwhw5qnozo.png',
    'blur_options': ['email', 'name'],
    'target_name': 'Tanish Arora'
}

response = requests.post(url, json=payload)
print(response.json())
