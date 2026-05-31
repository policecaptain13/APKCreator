# HTML → APK Service v2 (corrigé)

## Pourquoi tu avais des erreurs ?
Tu ouvrais `index.html` en double-cliquant → protocole `file://`
→ le navigateur bloque `fetch('/api/build')` (CORS)
→ et Tailwind CDN affiche un warning en prod

**Solution : il faut lancer le serveur.** Le frontend ne marche pas tout seul.

## Lancement local (2 commandes)
```bash
docker build -t html-to-apk .
docker run -p 3000:3000 html-to-apk
```
Puis ouvre http://localhost:3000

## Déploiement Render/Railway
Identique à v1, mais cette version n'utilise plus Tailwind CDN.

## Changements v2
- CSS intégré (plus de warning CDN)
- Détection `file://` avec message clair
- Gestion d'erreur fetch améliorée
- Barre de progression corrigée
