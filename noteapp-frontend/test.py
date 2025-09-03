import requests
import json

# API地址
url = "https://ark.cn-beijing.volces.com/api/v3/chat/completions"

# 替换成你的API Key
api_key = "c74f3534-1082-4067-a71f-12d812972bd0"

# 请求头
headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {api_key}"
}

# 请求体
payload = {
    "model": "doubao-seed-1-6-250615",
    "messages": [
        {
            "role": "user",
            "content": [
                {
                    "type": "image_url",
                    "image_url": {
                        "url": "https://ark-project.tos-cn-beijing.ivolces.com/images/view.jpeg"
                    }
                },
                {
                    "type": "text",
                    "text": "图片主要讲了什么?"
                }
            ]
        }
    ]
}

# 发送请求
response = requests.post(url, headers=headers, data=json.dumps(payload))

# 打印结果
print(response.status_code)
print(response.json())
