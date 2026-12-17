import asyncio
import os
import edge_tts

VOICE_PL = "pl-PL-ZofiaNeural"

PRAISES = [
    {"id": "praise_1", "text": "Brawo Zuziu! Piękna wymowa!"},
    {"id": "praise_2", "text": "Wspaniale Zuziu! Lisek skacze z radości!"},
    {"id": "praise_3", "text": "Świetnie! Jesteś prawdziwą mistrzynią!"},
    {"id": "praise_4", "text": "Doskonale Zuziu! Idzie Ci wspaniale!"},
    {"id": "praise_5", "text": "Super! Ale pięknie to powiedziałaś!"},
    {"id": "praise_6", "text": "Cudownie Zuziu! Magiczne słówko opanowane!"},
    {"id": "praise_7", "text": "Ekstra! Lisek bije Ci brawo łapkami!"},
    {"id": "praise_8", "text": "Brawo Zuziu! Masz wspaniały leśny akcent!"},
    {"id": "praise_9", "text": "Idealnie! Złota gwiazdka dla Ciebie!"},
    {"id": "praise_10", "text": "Fantastycznie Zuziu! Pędzimy dalej przez las!"},
    {"id": "praise_11", "text": "Brawo, mała odkrywczyni! Cudowna wymowa!"},
    {"id": "praise_12", "text": "Ojej, jak pięknie! Zuzia radzi sobie znakomicie!"},
    {"id": "praise_13", "text": "Brawo Zuziu! Leśne zwierzątka Cię usłyszały!"},
    {"id": "praise_14", "text": "Wspaniała robota Zuziu! Duma i radość!"},
    {"id": "praise_15", "text": "Super wymowa! Lisek uśmiecha się od ucha do ucha!"},
    {"id": "praise_16", "text": "Znakomicie Zuziu! Dokładnie tak, jak trzeba!"},
    {"id": "praise_17", "text": "Brawo! Twoje angielskie słówka brzmią czarodziejsko!"},
    {"id": "praise_18", "text": "Pięknie Zuziu! Z każdym krokiem jesteś coraz lepsza!"},
    {"id": "praise_19", "text": "Hurra! Zuzia zdobywa kolejny punkt dla Liska!"},
    {"id": "praise_20", "text": "Mistrzowsko Zuziu! Prawdziwa z Ciebie poliglotka!"},
    {"id": "praise_21", "text": "Brawo! Ptaszek w koronie drzewa aż zatańczył z radości!"},
    {"id": "praise_22", "text": "Cudna wymowa Zuziu! Słuchanie Ciebie to czysta przyjemność!"},
    {"id": "praise_23", "text": "Wspaniale! Lisek macha puszystym ogonkiem z zachwytu!"},
    {"id": "praise_24", "text": "Świetna robota Zuziu! Las jest pełen Twojej magii!"},
    {"id": "praise_25", "text": "Brawo Zuziu! Piękne, czyste angielskie słówko!"},
    {"id": "praise_26", "text": "Super Zuziu! Zasłużyłaś na wielkie brawa!"},
    {"id": "praise_27", "text": "Cudownie! Idziesz przez leśny szlak jak burza!"},
    {"id": "praise_28", "text": "Ekstraklasa Zuziu! Wymowa na szóstkę z plusem!"},
    {"id": "praise_29", "text": "Brawo Zuziu! Twój zielony lisek jest zachwycony!"},
    {"id": "praise_30", "text": "Fantastycznie! Tak czysto i wyraźnie powiedziane!"},
    {"id": "praise_31", "text": "Wspaniale Zuziu! Słonko zaświeciło jeszcze mocniej!"},
    {"id": "praise_32", "text": "Brawo! Niesamowita pamięć i piękny głosik!"},
    {"id": "praise_33", "text": "Super! Kolejne angielskie słówko w Twojej kieszeni!"},
    {"id": "praise_34", "text": "Ale jesteś zdolna Zuziu! Brawo, brawo, brawo!"},
    {"id": "praise_35", "text": "Czysta perfekcja Zuziu! Lisek dziękuje Ci z całego serca!"}
]

async def generate_praise(praise, out_dir):
    filename = f"{praise['id']}.mp3"
    filepath = os.path.join(out_dir, filename)
    comm = edge_tts.Communicate(praise["text"], VOICE_PL, rate="+2%")
    await comm.save(filepath)
    print(f"[OK] {filename}: {praise['text']}")

async def main():
    out_dir = os.path.join("public", "audio", "praises")
    os.makedirs(out_dir, exist_ok=True)
    print(f"=== Generowanie {len(PRAISES)} unikalnych pochwał dla Zuzi ===")
    for p in PRAISES:
        await generate_praise(p, out_dir)
        await asyncio.sleep(0.1)
    print("=== Sukces! Wszystkie pochwały wygenerowane ===")

if __name__ == "__main__":
    asyncio.run(main())
