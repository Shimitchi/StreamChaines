# StreamChaines — Interface TNT hybride pour Samsung TizenBrew

Interface TV commune (navigation télécommande D-pad) permettant de regarder les chaînes de la TNT française (TF1, France 2, M6, Arte, BFM TV, etc.) sur une TV Samsung via **TizenBrew**.

## Fonctionnement hybride
- **Lecteur HLS intégré (`hls.js`)** : pour les chaînes ayant un flux `.m3u8` ouvert (ex : Arte, LCP, BFM TV, franceinfo) ainsi que vos propres flux locaux (NAS, Tvheadend, Jellyfin) via le bouton **+ Flux HLS**.
- **Mode Web + Overlay (`loader.js`)** : pour les chaînes protégées par DRM (TF1, M6, France.tv...), le module ouvre le lecteur officiel dans le webview et injecte automatiquement :
  - **Touche Retour** : ouvre un menu de zapping rapide pour changer de chaîne ou revenir à la grille (et quitte l'application depuis la grille).
  - **Touche Rouge** : active/désactive un curseur virtuel optimisé TV (`translate3d` + mise en veille CPU) pour accepter les cookies ou lancer la lecture sur les sites tiers.

## Déploiement sur GitHub Pages + TizenBrew

1. **Remplacez `VOTRE_PSEUDO`** par votre nom d'utilisateur GitHub dans :
   - `package.json` → champ `"websiteURL"` (`https://Shimitchi.github.io/StreamChaines/`)
   - `loader.js` → variable `PORTAL_URL` (`https://Shimitchi.github.io/StreamChaines/`)
2. **Créez un dépôt GitHub** (ex. `StreamChaines`) et poussez les fichiers sur la branche `main` ainsi que sur la branche `gh-pages` :
   ```bash
   git init
   git add .
   git commit -m "Initial StreamChaines TizenBrew module"
   git branch -M main
   git remote add origin https://github.com/Shimitchi/StreamChaines.git
   git push -u origin main
   git push origin main:gh-pages
   ```
3. **Activez GitHub Pages** dans les paramètres du dépôt (*Settings → Pages → Branch: `gh-pages`*).
4. **Ajoutez le module dans TizenBrew** sur votre TV Samsung :
   - Format : `Shimitchi/StreamChaines@main`
   - *(Astuce cache jsDelivr : si vous faites une mise à jour et voulez la tester immédiatement sur la TV sans attendre l'expiration du cache CDN, poussez sur une nouvelle branche courte comme `b` ou `c` et chargez `Shimitchi/StreamChaines@b`.)*
