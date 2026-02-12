import requests
import random
import time

API_BASE_URL = "http://localhost:8000/api/leaderboard"

def submit_score(user_id):
    score = random.randint(100, 10000)
    try:
        requests.post(f"{API_BASE_URL}/submit", json={"user_id": user_id, "score": score}, timeout=5)
    except Exception as e:
        print('submit error', e)

def get_top_players():
    try:
        r = requests.get(f"{API_BASE_URL}/top", timeout=5)
        return r.json()
    except Exception as e:
        print('top error', e)
        return None

def get_user_rank(user_id):
    try:
        r = requests.get(f"{API_BASE_URL}/rank/{user_id}", timeout=5)
        return r.json()
    except Exception as e:
        print('rank error', e)
        return None

if __name__ == "__main__":
    while True:
        user_id = random.randint(1, 1000)
        submit_score(user_id)
        print(get_top_players())
        print(get_user_rank(user_id))
        time.sleep(random.uniform(0.5, 2))
