import requests
import json

# Test quiz generation
url = "http://localhost:8000/api/quiz/generate"
payload = {
    "category": "Science",
    "subcategory": "Physics",
    "num_questions": 3,
    "difficulty": "medium",
    "collaboration_mode": "individual"
}

print("Testing Quiz Generation API...")
print(f"URL: {url}")
print(f"Payload: {json.dumps(payload, indent=2)}")
print("\nSending request...")

try:
    response = requests.post(url, json=payload, timeout=30)
    print(f"Status Code: {response.status_code}")
    print(f"\nResponse:")
    result = response.json()
    print(json.dumps(result, indent=2))
    
    # Check if questions are sample or real
    if result.get("questions"):
        first_question = result["questions"][0]["question"]
        if "[Sample Question" in first_question:
            print("\n❌ ISSUE: Still showing sample questions!")
            print("This means OpenAI API is not being called.")
        else:
            print("\n✅ SUCCESS: Real questions from OpenAI!")
except Exception as e:
    print(f"Error: {e}")
