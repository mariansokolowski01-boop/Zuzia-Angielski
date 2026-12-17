import asyncio
import os
import edge_tts

VOICE_PL = "pl-PL-ZofiaNeural"

QUIZ_PRAISES = [
    {"id": "quiz_praise_1", "text": "Brawo Zuziu! Prawidłowa odpowiedź!"},
    {"id": "quiz_praise_2", "text": "Świetnie posłuchałaś Zuziu!"},
    {"id": "quiz_praise_3", "text": "Doskonale Zuziu! Dokładnie to słówko!"},
    {"id": "quiz_praise_4", "text": "Super! Masz znakomity leśny słuch!"},
    {"id": "quiz_praise_5", "text": "Znakomicie Zuziu! Bezbłędny wybór!"},
    {"id": "quiz_praise_6", "text": "Idealnie! Złoty punkt dla Ciebie!"},
    {"id": "quiz_praise_7", "text": "Brawo Zuziu! Lisek cieszy się z Twojej odpowiedzi!"},
    {"id": "quiz_praise_8", "text": "Wspaniale! Prawdziwa z Ciebie leśna bystrzacha!"},
    {"id": "quiz_praise_9", "text": "Tak jest! Trafione w dziesiątkę!"},
    {"id": "quiz_praise_10", "text": "Ekstra, Zuziu! Bezbłędnie rozpoznany obrazek!"}
]

QUESTIONS = [
    # Etap 1
    {"word": "fox", "text": "Zuziu, jak powiesz po angielsku: lisek?"},
    {"word": "tree", "text": "Zuziu, powiedz po angielsku: drzewo."},
    {"word": "bird", "text": "Zuziu, jak jest po angielsku: ptaszek?"},
    {"word": "frog", "text": "Zuziu, powiedz po angielsku: żabka."},
    {"word": "bear", "text": "Zuziu, jak powiesz po angielsku: miś?"},
    # Etap 2
    {"word": "flower", "text": "Zuziu, powiedz po angielsku: kwiatek."},
    {"word": "sun", "text": "Zuziu, jak jest po angielsku: słońce?"},
    {"word": "grass", "text": "Zuziu, powiedz po angielsku: trawa."},
    {"word": "butterfly", "text": "Zuziu, jak powiesz po angielsku: motylek?"},
    {"word": "rock", "text": "Zuziu, powiedz po angielsku: kamień."},
    # Etap 3
    {"word": "water", "text": "Zuziu, powiedz po angielsku: woda."},
    {"word": "fish", "text": "Zuziu, jak jest po angielsku: rybka?"},
    {"word": "bridge", "text": "Zuziu, powiedz po angielsku: mostek."},
    {"word": "duck", "text": "Zuziu, jak powiesz po angielsku: kaczuszka?"},
    {"word": "boat", "text": "Zuziu, powiedz po angielsku: łódka."},
    # Etap 4
    {"word": "apple", "text": "Zuziu, jak jest po angielsku: jabłko?"},
    {"word": "bread", "text": "Zuziu, powiedz po angielsku: chleb."},
    {"word": "milk", "text": "Zuziu, jak powiesz po angielsku: mleko?"},
    {"word": "honey", "text": "Zuziu, powiedz po angielsku: miód."},
    {"word": "berry", "text": "Zuziu, jak jest po angielsku: jagoda?"},
    # Etap 5
    {"word": "owl", "text": "Zuziu, powiedz po angielsku: sowa."},
    {"word": "moon", "text": "Zuziu, jak jest po angielsku: księżyc?"},
    {"word": "star", "text": "Zuziu, powiedz po angielsku: gwiazdka."},
    {"word": "rabbit", "text": "Zuziu, jak powiesz po angielsku: króliczek?"},
    {"word": "squirrel", "text": "Zuziu, powiedz po angielsku: wiewiórka."},
    # Etap 6
    {"word": "sea", "text": "Zuziu, jak jest po angielsku: morze?"},
    {"word": "sand", "text": "Zuziu, powiedz po angielsku: piasek."},
    {"word": "crab", "text": "Zuziu, jak powiesz po angielsku: krab?"},
    {"word": "seal", "text": "Zuziu, powiedz po angielsku: foka."},
    {"word": "shell", "text": "Zuziu, jak jest po angielsku: muszelka?"},
    # Etap 7
    {"word": "house", "text": "Zuziu, powiedz po angielsku: domek."},
    {"word": "door", "text": "Zuziu, jak jest po angielsku: drzwi?"},
    {"word": "window", "text": "Zuziu, powiedz po angielsku: okno."},
    {"word": "bed", "text": "Zuziu, jak powiesz po angielsku: łóżeczko?"},
    {"word": "family", "text": "Zuziu, powiedz po angielsku: rodzina."}
]

async def generate(text, path):
    comm = edge_tts.Communicate(text, VOICE_PL, rate="+2%")
    await comm.save(path)
    print(f"[OK] {path}")

async def main():
    praises_dir = os.path.join("public", "audio", "praises_quiz")
    questions_dir = os.path.join("public", "audio", "questions")
    os.makedirs(praises_dir, exist_ok=True)
    os.makedirs(questions_dir, exist_ok=True)

    print("1. Generowanie pochwał quizowych (ze słuchu)...")
    for p in QUIZ_PRAISES:
        out = os.path.join(praises_dir, f"{p['id']}.mp3")
        await generate(p["text"], out)
        await asyncio.sleep(0.08)

    print("2. Generowanie pytań lektora do odpytywania mówionego...")
    for q in QUESTIONS:
        out = os.path.join(questions_dir, f"q_{q['word']}.mp3")
        await generate(q["text"], out)
        await asyncio.sleep(0.08)

    print("=== Sukces! Wszystkie nagrania gotowe! ===")

if __name__ == "__main__":
    asyncio.run(main())
