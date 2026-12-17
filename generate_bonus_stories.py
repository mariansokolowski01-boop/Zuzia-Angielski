import asyncio
import os
import edge_tts

VOICE_PL = "pl-PL-ZofiaNeural"

STORIES = [
    {
        "id": "story_skakanka",
        "text": "Pewnego popołudnia Lisek znalazł na łące długą, żółtą skakankę. Postanowił nauczyć skakać wielkiego, puszystego Misia! Miś wziął głęboki oddech, podskoczył z całej siły, a wtedy... cała polana zatrzęsła się jak galaretka! Z drzew posypały się dojrzałe żołędzie prosto na nos Liska. Lisek zaczął się tak głośno śmiać, że Miś z wrażenia usiadł na miękkim mchu i obaj pękali ze śmiechu aż do wieczora!"
    },
    {
        "id": "story_nalesnik",
        "text": "Zuzia i Lisek postanowili usmażyć na leśnej polanie pyszne, słodkie naleśniki z jagodami. Lisek chciał zaimponować Zuzi i podrzucił naleśnik wysoko w powietrze na patelni. Nagle... mocny podmuch wiatru porwał naleśnik wprost w koronę drzewa! Wtedy z gałęzi wyjrzała mała wiewiórka, założyła naleśnik na głowę jak ciepły beret i pisnęła: Dziękuję za nową czapkę! Lisek i Zuzia tak się zaśmiali, że ze śmiechu turlali się po trawie!"
    }
]

async def main():
    out_dir = os.path.join("public", "audio")
    for s in STORIES:
        out_path = os.path.join(out_dir, f"{s['id']}.mp3")
        comm = edge_tts.Communicate(s["text"], VOICE_PL, rate="-2%")
        await comm.save(out_path)
        print(f"[OK] Zapisano {out_path}")

if __name__ == "__main__":
    asyncio.run(main())
