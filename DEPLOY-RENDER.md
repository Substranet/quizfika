# Deploya Quizfika till Render (gratis)

## Förkrav
- GitHub-repo: https://github.com/Substranet/quizfika
- Ett gratis konto på https://render.com

## Steg-för-steg

1. Gå till [render.com](https://render.com) och logga in med GitHub.
2. Klicka på **New +** → **Web Service**.
3. Välj repot `Substranet/quizfika`.
4. Inställningar:
   - **Name**: quizfika
   - **Region**: Frankfurt (närmast Sverige)
   - **Branch**: main
   - **Runtime**: Docker
   - **Instance Type**: Free
5. Under **Environment** lägg till:
   - `SECRET_KEY` = (generera en lång slumpmässig sträng, t.ex. 32+ tecken)
   - `ROOT_ADDRESS` = `https://quizfika.onrender.com` (eller din egen domän senare)
6. Klicka på **Create Web Service**.

Render bygger och startar automatiskt. Det tar 5–15 minuter första gången.

## Efter deploy
- Du får en länk som `https://quizfika.onrender.com`.
- För att använda quizfika.se: gå till Strato → Domänhantering → DNS och lägg till en CNAME-post som pekar på Render-adressen.

## Tips
- Free tier sover efter inaktivitet (startar upp igen på ca 30 sek).
- När du vill ha permanent uptime: uppgradera till betald plan eller flytta till VPS.
