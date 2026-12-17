/**
 * 35 unikalnych, radosnych pochwał nagranych polskim głosem ZofiaNeural
 * dla dziewczynki Zuzi. Używane w ćwiczeniu wymowy i sprawdzianie.
 */

export const PRAISES_DATA = [
  { id: "praise_1", text: "Brawo Zuziu! Piękna wymowa! 🌟", audio: "/audio/praises/praise_1.mp3" },
  { id: "praise_2", text: "Wspaniale Zuziu! Lisek skacze z radości! 🦊", audio: "/audio/praises/praise_2.mp3" },
  { id: "praise_3", text: "Świetnie! Jesteś prawdziwą mistrzynią! 👑", audio: "/audio/praises/praise_3.mp3" },
  { id: "praise_4", text: "Doskonale Zuziu! Idzie Ci wspaniale! 🌿", audio: "/audio/praises/praise_4.mp3" },
  { id: "praise_5", text: "Super! Ale pięknie to powiedziałaś! ✨", audio: "/audio/praises/praise_5.mp3" },
  { id: "praise_6", text: "Cudownie Zuziu! Magiczne słówko opanowane! 💫", audio: "/audio/praises/praise_6.mp3" },
  { id: "praise_7", text: "Ekstra! Lisek bije Ci brawo łapkami! 👏", audio: "/audio/praises/praise_7.mp3" },
  { id: "praise_8", text: "Brawo Zuziu! Masz wspaniały leśny akcent! 🌲", audio: "/audio/praises/praise_8.mp3" },
  { id: "praise_9", text: "Idealnie! Złota gwiazdka dla Ciebie! ⭐", audio: "/audio/praises/praise_9.mp3" },
  { id: "praise_10", text: "Fantastycznie Zuziu! Pędzimy dalej przez las! 🚀", audio: "/audio/praises/praise_10.mp3" },
  { id: "praise_11", text: "Brawo, mała odkrywczyni! Cudowna wymowa! 🌸", audio: "/audio/praises/praise_11.mp3" },
  { id: "praise_12", text: "Ojej, jak pięknie! Zuzia radzi sobie znakomicie! 💖", audio: "/audio/praises/praise_12.mp3" },
  { id: "praise_13", text: "Brawo Zuziu! Leśne zwierzątka Cię usłyszały! 🐾", audio: "/audio/praises/praise_13.mp3" },
  { id: "praise_14", text: "Wspaniała robota Zuziu! Duma i radość! 🎈", audio: "/audio/praises/praise_14.mp3" },
  { id: "praise_15", text: "Super wymowa! Lisek uśmiecha się od ucha do ucha! 😊", audio: "/audio/praises/praise_15.mp3" },
  { id: "praise_16", text: "Znakomicie Zuziu! Dokładnie tak, jak trzeba! 🎯", audio: "/audio/praises/praise_16.mp3" },
  { id: "praise_17", text: "Brawo! Twoje angielskie słówka brzmią czarodziejsko! 🪄", audio: "/audio/praises/praise_17.mp3" },
  { id: "praise_18", text: "Pięknie Zuziu! Z każdym krokiem jesteś coraz lepsza! 🏆", audio: "/audio/praises/praise_18.mp3" },
  { id: "praise_19", text: "Hurra! Zuzia zdobywa kolejny punkt dla Liska! 🥳", audio: "/audio/praises/praise_19.mp3" },
  { id: "praise_20", text: "Mistrzowsko Zuziu! Prawdziwa z Ciebie poliglotka! 🥇", audio: "/audio/praises/praise_20.mp3" },
  { id: "praise_21", text: "Brawo! Ptaszek w koronie drzewa aż zatańczył z radości! 🐦", audio: "/audio/praises/praise_21.mp3" },
  { id: "praise_22", text: "Cudna wymowa Zuziu! Słuchanie Ciebie to czysta przyjemność! 🎶", audio: "/audio/praises/praise_22.mp3" },
  { id: "praise_23", text: "Wspaniale! Lisek macha puszystym ogonkiem z zachwytu! 🦊", audio: "/audio/praises/praise_23.mp3" },
  { id: "praise_24", text: "Świetna robota Zuziu! Las jest pełen Twojej magii! 🍀", audio: "/audio/praises/praise_24.mp3" },
  { id: "praise_25", text: "Brawo Zuziu! Piękne, czyste angielskie słówko! 💎", audio: "/audio/praises/praise_25.mp3" },
  { id: "praise_26", text: "Super Zuziu! Zasłużyłaś na wielkie brawa! 👏", audio: "/audio/praises/praise_26.mp3" },
  { id: "praise_27", text: "Cudownie! Idziesz przez leśny szlak jak burza! ⚡", audio: "/audio/praises/praise_27.mp3" },
  { id: "praise_28", text: "Ekstraklasa Zuziu! Wymowa na szóstkę z plusem! 💯", audio: "/audio/praises/praise_28.mp3" },
  { id: "praise_29", text: "Brawo Zuziu! Twój zielony lisek jest zachwycony! 💚", audio: "/audio/praises/praise_29.mp3" },
  { id: "praise_30", text: "Fantastycznie! Tak czysto i wyraźnie powiedziane! 🔔", audio: "/audio/praises/praise_30.mp3" },
  { id: "praise_31", text: "Wspaniale Zuziu! Słonko zaświeciło jeszcze mocniej! ☀️", audio: "/audio/praises/praise_31.mp3" },
  { id: "praise_32", text: "Brawo! Niesamowita pamięć i piękny głosik! 🎤", audio: "/audio/praises/praise_32.mp3" },
  { id: "praise_33", text: "Super! Kolejne angielskie słówko w Twojej kieszeni! 🎒", audio: "/audio/praises/praise_33.mp3" },
  { id: "praise_34", text: "Ale jesteś zdolna Zuziu! Brawo, brawo, brawo! 🎊", audio: "/audio/praises/praise_34.mp3" },
  { id: "praise_35", text: "Czysta perfekcja Zuziu! Lisek dziękuje Ci z całego serca! ❤️", audio: "/audio/praises/praise_35.mp3" }
];

let lastPraiseIndex = -1;

export const getRandomPraise = () => {
  let idx;
  if (PRAISES_DATA.length === 1) return PRAISES_DATA[0];
  do {
    idx = Math.floor(Math.random() * PRAISES_DATA.length);
  } while (idx === lastPraiseIndex);
  lastPraiseIndex = idx;
  return PRAISES_DATA[idx];
};

/**
 * 10 dedykowanych pochwał za poprawne wybranie kafelka ze słuchu (dla Sprawdzianu słuchowego).
 * Odnoszą się wyłącznie do słuchania i trafnego wyboru, a nie do mówienia!
 */
export const QUIZ_LISTENING_PRAISES = [
  { id: "quiz_praise_1", text: "Brawo Zuziu! Prawidłowa odpowiedź! 🎯", audio: "/audio/praises_quiz/quiz_praise_1.mp3" },
  { id: "quiz_praise_2", text: "Świetnie powiedziałaś Zuziu! 🌟", audio: "/audio/praises_quiz/quiz_praise_2.mp3" },
  { id: "quiz_praise_3", text: "Doskonale Zuziu! Dokładnie to słówko! 🌿", audio: "/audio/praises_quiz/quiz_praise_3.mp3" },
  { id: "quiz_praise_4", text: "Super! Masz znakomity leśny słuch! 🌲", audio: "/audio/praises_quiz/quiz_praise_4.mp3" },
  { id: "quiz_praise_5", text: "Znakomicie Zuziu! Bezbłędny wybór! 🌟", audio: "/audio/praises_quiz/quiz_praise_5.mp3" },
  { id: "quiz_praise_6", text: "Idealnie! Złoty punkt dla Ciebie! ⭐", audio: "/audio/praises_quiz/quiz_praise_6.mp3" },
  { id: "quiz_praise_7", text: "Brawo Zuziu! Lisek cieszy się z Twojej odpowiedzi! 🦊", audio: "/audio/praises_quiz/quiz_praise_7.mp3" },
  { id: "quiz_praise_8", text: "Wspaniale! Prawdziwa z Ciebie leśna bystrzacha! 🦉", audio: "/audio/praises_quiz/quiz_praise_8.mp3" },
  { id: "quiz_praise_9", text: "Tak jest! Trafione w dziesiątkę! 🎯", audio: "/audio/praises_quiz/quiz_praise_9.mp3" },
  { id: "quiz_praise_10", text: "Ekstra, Zuziu! Bezbłędnie rozpoznany obrazek! 🎨", audio: "/audio/praises_quiz/quiz_praise_10.mp3" }
];

let lastQuizPraiseIndex = -1;

export const getRandomQuizListeningPraise = () => {
  let idx;
  if (QUIZ_LISTENING_PRAISES.length === 1) return QUIZ_LISTENING_PRAISES[0];
  do {
    idx = Math.floor(Math.random() * QUIZ_LISTENING_PRAISES.length);
  } while (idx === lastQuizPraiseIndex);
  lastQuizPraiseIndex = idx;
  return QUIZ_LISTENING_PRAISES[idx];
};

