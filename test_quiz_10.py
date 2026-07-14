import requests
import json

# Test quiz generation with 10 questions
url = "http://localhost:8000/api/quiz/generate"
payload = {
    "category": "History",
    "subcategory": "World War II",
    "num_questions": 10,
    "difficulty": "medium",
    "collaboration_mode": "individual"
}

print("Testing Quiz Generation API with 10 questions...")
print(f"Payload: {json.dumps(payload, indent=2)}")

try:
    response = requests.post(url, json=payload, timeout=30)
    result = response.json()
    
    print(f"\n✅ Status: {response.status_code}")
    print(f"Requested: {payload['num_questions']} questions")
    print(f"Received: {result['num_questions']} questions")
    print(f"\nQuestions:")
    for q in result['questions']:
        print(f"  {q['id']}. {q['question']}")
    
    if result['num_questions'] == payload['num_questions']:
        print(f"\n✅ SUCCESS: Got exactly {payload['num_questions']} questions!")
    else:
        print(f"\n❌ ERROR: Expected {payload['num_questions']} but got {result['num_questions']}")
except Exception as e:
    print(f"Error: {e}")
