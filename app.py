from flask import Flask, render_template, request, jsonify, session
import random

app = Flask(__name__)
app.secret_key = "hangman-secret-key-change-me"

# ---------------------------------------------------------
# TASK 1: HANGMAN GAME (Web Version - Flask Backend)
# ---------------------------------------------------------

WORDS = ["python", "hangman", "computer", "keyboard", "internet"]
MAX_WRONG_GUESSES = 6


def new_game_state():
    word = random.choice(WORDS)
    return {
        "word": word,
        "guessed_letters": [],
        "wrong_guesses": 0,
    }


@app.route("/")
def home():
    session["game"] = new_game_state()
    return render_template("index.html", max_wrong=MAX_WRONG_GUESSES)


@app.route("/new-game", methods=["POST"])
def new_game():
    session["game"] = new_game_state()
    game = session["game"]
    return jsonify({
        "display_word": get_display_word(game),
        "wrong_guesses": game["wrong_guesses"],
        "max_wrong": MAX_WRONG_GUESSES,
        "guessed_letters": game["guessed_letters"],
        "status": "playing",
    })


def get_display_word(game):
    return " ".join(
        letter if letter in game["guessed_letters"] else "_"
        for letter in game["word"]
    )


@app.route("/guess", methods=["POST"])
def guess():
    game = session.get("game")
    if not game:
        game = new_game_state()
        session["game"] = game

    data = request.get_json(silent=True) or {}
    letter = data.get("letter", "").lower().strip()

    message = ""
    status = "playing"

    if not letter or len(letter) != 1 or not letter.isalpha():
        message = "Please enter a single valid letter."
    elif letter in game["guessed_letters"]:
        message = f"You already guessed '{letter}'."
    else:
        game["guessed_letters"].append(letter)
        if letter in game["word"]:
            message = f"Good guess! '{letter}' is in the word."
        else:
            game["wrong_guesses"] += 1
            message = f"Wrong guess! '{letter}' is not in the word."

    session["game"] = game

    word = game["word"]
    won = all(l in game["guessed_letters"] for l in word)
    lost = game["wrong_guesses"] >= MAX_WRONG_GUESSES

    if won:
        status = "won"
        message = f"🎉 You guessed it! The word was '{word}'."
    elif lost:
        status = "lost"
        message = f"💀 Game over! The word was '{word}'."

    return jsonify({
        "display_word": get_display_word(game) if not lost else " ".join(word),
        "wrong_guesses": game["wrong_guesses"],
        "max_wrong": MAX_WRONG_GUESSES,
        "guessed_letters": game["guessed_letters"],
        "message": message,
        "status": status,
        "letter": letter,
        "correct": letter in word,
    })


if __name__ == "__main__":
    app.run(debug=True)
