# CookNote

CookNote est une application mobile Android de recettes construite avec React Native CLI et TypeScript strict. Elle conserve localement les comptes, les recettes personnelles, les favoris, la liste de courses et le carnet de cuisine.

## Fonctionnalités

- Inscription, connexion et déconnexion locales; les mots de passe sont dérivés avec PBKDF2 et ne sont jamais enregistrés en clair.
- Catalogue embarqué de 20 recettes, recherche avec debounce, filtres par catégorie, difficulté et durée, et recette du jour.
- Détails des recettes, étapes, adaptation des quantités et ajout des ingrédients aux courses.
- Création, modification, suppression et sauvegarde des recettes personnelles.
- Liste de courses avec ajout manuel ou depuis une recette, modification, coche d’achat et suppression.
- Carnet avec date, note, commentaire et photo; les entrées sont modifiables et supprimables.
- Caméra VisionCamera, sélection depuis la galerie, stockage des photos dans les fichiers privés de l’application et scanner de QR Codes `cooknote://recipe/{id}`.
- Profil modifiable et thème clair, sombre ou système.

## Technologies et architecture

- React Native CLI 0.89, React 19 et TypeScript strict.
- React Navigation, Zustand et MMKV.
- VisionCamera 5 avec le module de scan de codes-barres; React Native Image Picker et React Native FS.
- Atomic Design pour les composants d’interface.

```text
assets/data/       Catalogue JSON local
assets/brand/      Source vectorielle de l’identité CookNote
src/components/    Atomes, molécules, organismes et templates
src/screens/       Écrans d’authentification, recettes, courses, carnet et profil
src/navigation/    Navigation typée et contrôle de session
src/repositories/  Accès au catalogue local
src/services/      Stockage des photos
src/store/         Authentification et états persistés MMKV
src/theme/         Thèmes clair et sombre
src/utils/         Validation, formatage et calcul des portions
__tests__/         Tests des utilitaires et des stores
android/           Configuration native, permissions, icône et splash
```

## Prérequis Android

- Windows 10/11, Node.js 22.11 ou supérieur et npm.
- JDK 17.
- Android Studio avec Android SDK, Android SDK Platform correspondant au `compileSdk` du projet, Android Build Tools, NDK indiqué dans `android/build.gradle` et Android Platform Tools.
- Un émulateur ou un téléphone Android avec le débogage USB activé.

Android Studio installe les composants SDK. Vérifie que `ANDROID_HOME` pointe vers le dossier du SDK et que `platform-tools` est dans le `PATH`; `adb devices` doit afficher l’appareil connecté. Dans cet environnement de développement, le SDK et `adb` n’étaient pas détectés, donc le build Android et le test sur appareil restent à confirmer.

## Installation

À la racine du dépôt, dans PowerShell :

```powershell
npm ci
```

## Vérifications

```powershell
npx tsc --noEmit
npm run lint
npm test -- --runInBand
```

Les tests utilisent des substituts en mémoire pour MMKV et le module cryptographique natif : ils vérifient les flux des stores et la sérialisation, mais ne remplacent pas un test sur téléphone des modules natifs.

## Démarrer l’application

Dans un premier terminal :

```powershell
npm start
```

Dans un second terminal, avec un émulateur ouvert ou un téléphone connecté :

```powershell
npm run android
```

## Générer l’APK de débogage

```powershell
cd android
.\gradlew.bat assembleDebug
```

L’APK est normalement créé dans `android/app/build/outputs/apk/debug/app-debug.apk`. Cette compilation n’a pas encore été confirmée dans l’environnement actuel, faute de SDK Android détecté.

## Permissions et fonctionnement hors ligne

- La permission caméra est déclarée dans le manifeste principal et demandée au moment d’utiliser la caméra ou le scanner.
- La galerie utilise le sélecteur système Android; aucune permission générale de lecture du stockage n’est ajoutée.
- La permission Internet est limitée au manifeste `android/app/src/debug/AndroidManifest.xml`, pour le serveur Metro en débogage. Le manifeste principal n’autorise pas l’accès Internet.
- Le catalogue est livré avec l’application; aucune API, aucun backend et aucun compte cloud ne sont requis.
- MMKV stocke les données locales. Les images choisies ou prises sont copiées dans le répertoire privé de l’application. La désinstallation de l’application supprime ces données.
- La désactivation de sauvegarde Android est conservée (`allowBackup=false`). Le stockage local n’est pas présenté comme un coffre chiffré : la protection cryptographique concerne les mots de passe.

## Limitations connues

- L’accès caméra, le scan QR, le stockage durable des photos et la compilation APK nécessitent une validation sur Android réel; ils n’ont pas été testés sur appareil dans cet environnement.
- Les QR Codes reconnus doivent contenir un identifiant local au format `cooknote://recipe/{id}`.
- Les mises à jour de dépendances disponibles ne sont pas appliquées automatiquement : certaines sont majeures et doivent être évaluées séparément pour compatibilité avec React Native.
- `npm audit --omit=dev` signale actuellement quatre vulnérabilités modérées transitives dans la chaîne d’outils du générateur Bootsplash. La correction automatique proposée impose un changement majeur de Bootsplash; elle n’a pas été appliquée sans validation de compatibilité.
- Le lint peut afficher des avertissements de style non bloquants.
