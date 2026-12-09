# Quizfika

Svensk workplace-quizplattform baserad på [ClassQuiz](https://github.com/mawoka-myblock/ClassQuiz) (MPL-2.0).

## Vecka 1 – Genomfört

- **Branding**: Quizfika (navbar, login, newsletter, testimonials, quiztivity)
- **Svenska**: Komplett översättning i `frontend/src/lib/i18n/locales/sv.json` + svenska som default-språk
- **Max 10 deltagare**: Gratisrum är begränsade till 10 spelare (backend + frontend)
- **Veckans quiz**: Enkel sida på `/veckans-quiz`

## Kom igång lokalt

```bash
git clone https://github.com/Substranet/quizfika.git
cd quizfika

# Generera ny secret
sed -i "s/TOP_SECRET/$(openssl rand -hex 32)/g" docker-compose.yml

docker compose up -d --build
```

Öppna sedan: http://localhost:8000

## Deploya live

Det enklaste sättet att få den live är att koppla detta repo till:

- **Render** (gratis tier)
- **Railway**
- **Fly.io**

Eller kör `docker compose` på en VPS.

## Viktiga ändringar

- `frontend/src/lib/i18n/locales/sv.json` – svensk översättning
- `frontend/src/lib/i18n/i18n-service.ts` – svenska som fallback
- `classquiz/socket_server/__init__.py` – max 10 deltagare
- `frontend/src/lib/play/join.svelte` – alert vid fullt rum
- `frontend/src/routes/veckans-quiz/+page.svelte` – Veckans quiz

---

Baserad på ClassQuiz. Licens: MPL-2.0.
