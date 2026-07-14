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

llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    temperature=0.7
)

# Store previously generated questions (server memory)
generated_questions_history = set()

# ---------------- HOME PAGE ----------------

HOME_PAGE = """
<!DOCTYPE html>
<html>
<head>
<title>AI Quiz Generator</title>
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
}
input, select, button {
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
    <h2>AI Quiz Generator</h2>
    <form method="POST" action="/generate">

        <label>Category</label>
        <select name="category">
            <option value="Science">Science</option>
            <option value="Programming">Programming</option>
            <option value="Mathematics">Mathematics</option>
            <option value="History">History</option>
        </select>

        <label>Sub Category</label>
        <input type="text" name="subcategory" placeholder="Example: Python, Physics, Algebra">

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
}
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
    <h1>{{ category }} - {{ subcategory }} Quiz</h1>
    <form method="POST" action="/submit">
    {% for q in questions %}
        {% set idx = loop.index0 %}
        <div class="question-card">
            <p><b>Q{{ loop.index }}. {{ q.question }}</b></p>
            {% for key, value in q.options.items() %}
                <label class="option">
                    <input type="checkbox" name="q{{ idx }}" value="{{ key }}">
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

# ---------------- RESULT PAGE (UNCHANGED) ----------------

RESULT_PAGE = """
<!DOCTYPE html>
<html>
<head>
<title>Quiz Result</title>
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
.score-card {
    background: rgba(255,255,255,0.12);
    padding: 20px;
    border-radius: 15px;
    margin-bottom: 30px;
    text-align: center;
    font-size: 22px;
}
.correct { color: #4CAF50; font-weight: bold; }
.wrong { color: #ff4d4d; font-weight: bold; }
.new-btn {
    width: 100%;
    padding: 12px;
    border-radius: 8px;
    border: none;
    background: linear-gradient(90deg, #6a5af9, #a4508b);
    color: white;
    text-decoration: none;
    display: inline-block;
    text-align: center;
}
</style>
</head>
<body>
<div class="quiz-container">

    <div class="score-card">
        <h2>Your Score: {{ score }}/{{ total }}</h2>
    </div>

    {% for item in results %}
        <div class="question-card">
            <p><b>Q{{ loop.index }}. {{ item.question }}</b></p>
            <p>Your Answer: {{ item.user_answer }}</p>
            <p>Correct Answer: {{ item.correct_answer }}</p>

            {% if item.is_correct %}
                <p class="correct">Correct ✅</p>
            {% else %}
                <p class="wrong">Wrong ❌</p>
            {% endif %}
        </div>
    {% endfor %}

    <a href="/" class="new-btn">Generate New Quiz</a>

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
    global generated_questions_history

    category = request.form.get("category")
    subcategory = request.form.get("subcategory")
    num_questions = int(request.form.get("num_questions", 5))
    num_questions = max(1, min(10, num_questions))

    prompt = f"""
    Generate exactly {num_questions} UNIQUE MCQs from category '{category}'
    and subcategory '{subcategory}'.

    Some questions can have multiple correct answers.

    All questions must be different from each other.
    Avoid repeating previously asked questions.

    Each must have 4 options (a,b,c,d).

    Return ONLY valid JSON array:
    [
      {{
        "question": "text",
        "options": {{"a":"A","b":"B","c":"C","d":"D"}},
        "answer": ["a","c"]
      }}
    ]
    """

    unique_questions = []
    current_quiz_set = set()
    attempts = 0
    max_attempts = 5

    while len(unique_questions) < num_questions and attempts < max_attempts:
        attempts += 1

        response = llm.invoke([HumanMessage(content=prompt)])
        content = re.sub(r"```json|```", "", response.content).strip()

        try:
            questions = json.loads(content)
        except:
            continue

        for q in questions:
            q_text = q["question"].strip().lower()

            if (
                q_text not in generated_questions_history and
                q_text not in current_quiz_set
            ):
                unique_questions.append(q)
                generated_questions_history.add(q_text)
                current_quiz_set.add(q_text)

            if len(unique_questions) >= num_questions:
                break

    unique_questions = unique_questions[:num_questions]

    session["questions"] = unique_questions
    session["category"] = category
    session["subcategory"] = subcategory

    return render_template_string(
        QUIZ_PAGE,
        questions=unique_questions,
        category=category,
        subcategory=subcategory
    )


@app.route("/submit", methods=["POST"])
def submit():
    questions = session.get("questions", [])
    results = []
    score = 0

    for i, q in enumerate(questions):

        user_keys = request.form.getlist(f"q{i}")
        correct_keys = q["answer"]

        if isinstance(correct_keys, str):
            correct_keys = [correct_keys]

        if user_keys:
            user_answer = ", ".join(
                [f"{key} - {q['options'][key]}" for key in user_keys if key in q["options"]]
            )
        else:
            user_answer = "Not Answered"

        correct_answer = ", ".join(
            [f"{key} - {q['options'][key]}" for key in correct_keys]
        )

        is_correct = set(user_keys) == set(correct_keys)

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