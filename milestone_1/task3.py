from flask import Flask, render_template_string, request, session
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage
import os
import json
import re

load_dotenv()

app = Flask(__name__)
app.secret_key = "quiz_secret_key"

# Use a model you have access to
llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    temperature=0.7
)

# ---------------- HOME PAGE ----------------

HOME_PAGE = """
<!DOCTYPE html>
<html>
<head>
<title>Quiz Generator</title>
<style>
body {
    font-family: Arial;
    background: linear-gradient(135deg, #2c2f6e, #3c1361);
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    color: white;
}
.card {
    background: rgba(255,255,255,0.08);
    padding: 40px;
    border-radius: 15px;
    width: 400px;
    backdrop-filter: blur(10px);
}
input, button {
    width: 100%;
    padding: 12px;
    border-radius: 8px;
    border: none;
    margin-top: 10px;
}
button {
    background: linear-gradient(90deg, #6a5af9, #a4508b);
    color: white;
    cursor: pointer;
}
</style>
</head>
<body>
<div class="card">
    <h2>Quiz Generator</h2>
    <form method="POST" action="/generate">
        <label>Number of Questions</label>
        <input type="number" name="num_questions" min="1" max="10" value="5">
        <button type="submit">Generate Quiz</button>
    </form>
</div>
</body>
</html>
"""

# ---------------- QUIZ PAGE ----------------

QUIZ_PAGE = """
<!DOCTYPE html>
<html>
<head>
<title>Your Quiz</title>
<style>
body {
    font-family: Arial;
    background: linear-gradient(135deg, #2c2f6e, #3c1361);
    padding: 40px;
    color: white;
}
.quiz-container { max-width: 700px; margin: auto; }
.question-card {
    background: rgba(255,255,255,0.08);
    padding: 20px;
    border-radius: 15px;
    margin-bottom: 20px;
}
.option {
    display: block;
    padding: 10px;
    margin: 5px 0;
    border-radius: 8px;
    background: rgba(255,255,255,0.05);
    cursor: pointer;
}
.option:hover { background: rgba(255,255,255,0.15); }
.submit-btn {
    width: 100%;
    padding: 12px;
    border-radius: 8px;
    border: none;
    background: linear-gradient(90deg, #6a5af9, #a4508b);
    color: white;
}
</style>
</head>
<body>
<div class="quiz-container">
    <h1>Your Quiz</h1>
    <form method="POST" action="/submit">
    {% for q in questions %}
        {% set idx = loop.index0 %}
        <div class="question-card">
            <p><b>Q{{ loop.index }}. {{ q.question }}</b></p>
            {% for key, value in q.options.items() %}
                <label class="option">
                    <input type="radio" name="q{{ idx }}" value="{{ key }}">
                    <b>{{ key.upper() }}.</b> {{ value }}
                </label>
            {% endfor %}
        </div>
    {% endfor %}
    <button class="submit-btn" type="submit">Submit Quiz</button>
    </form>
</div>
</body>
</html>
"""

# ---------------- RESULT PAGE ----------------

RESULT_PAGE = """
<!DOCTYPE html>
<html>
<head>
<title>Result</title>
<style>
body {
    font-family: Arial;
    background: linear-gradient(135deg, #2c2f6e, #3c1361);
    padding: 40px;
    color: white;
}
.container { max-width: 700px; margin: auto; }
.card {
    background: rgba(255,255,255,0.08);
    padding: 20px;
    border-radius: 15px;
    margin-bottom: 20px;
}
.correct { color: #4CAF50; }
.wrong { color: #ff4d4d; }
a { color: white; }
</style>
</head>
<body>
<div class="container">
<h2>Your Score: {{ score }}/{{ total }}</h2>
<hr>
{% for item in results %}
    <div class="card">
        <p><b>Q{{ loop.index }}. {{ item.question }}</b></p>
        <p>Your Answer: {{ item.user_answer }}</p>
        <p>Correct Answer: {{ item.correct_answer }}</p>
        {% if item.is_correct %}
            <p class="correct"><b>Correct ✅</b></p>
        {% else %}
            <p class="wrong"><b>Wrong ❌</b></p>
        {% endif %}
    </div>
{% endfor %}
<a href="/">Generate New Quiz</a>
</div>
</body>
</html>
"""

# ---------------- ROUTES ----------------

@app.route("/")
def home():
    return render_template_string(HOME_PAGE)


@app.route("/generate", methods=["POST"])
def generate():
    num_questions = int(request.form.get("num_questions", 5))
    num_questions = max(1, min(10, num_questions))

    prompt = f"""
    Generate exactly {num_questions} MCQs.
    Each must have 4 options (a,b,c,d).
    Return ONLY valid JSON array:
    [
      {{
        "question": "text",
        "options": {{"a":"A","b":"B","c":"C","d":"D"}},
        "answer": "a"
      }}
    ]
    """

    response = llm.invoke([HumanMessage(content=prompt)])
    content = re.sub(r"```json|```", "", response.content).strip()
    questions = json.loads(content)

    session["questions"] = questions
    return render_template_string(QUIZ_PAGE, questions=questions)


@app.route("/submit", methods=["POST"])
def submit():
    questions = session.get("questions", [])
    results = []
    score = 0

    for i, q in enumerate(questions):
        user_key = request.form.get(f"q{i}")
        correct_key = q["answer"]

        if user_key and user_key in q["options"]:
            user_answer = f"{user_key} - {q['options'][user_key]}"
        else:
            user_answer = "Not Answered"

        correct_answer = f"{correct_key} - {q['options'][correct_key]}"

        is_correct = user_key == correct_key
        if is_correct:
            score += 1

        results.append({
            "question": q["question"],
            "user_answer": user_answer,
            "correct_answer": correct_answer,
            "is_correct": is_correct
        })

    return render_template_string(
        RESULT_PAGE,
        score=score,
        total=len(questions),
        results=results
    )


if __name__ == "__main__":
    app.run(debug=True)