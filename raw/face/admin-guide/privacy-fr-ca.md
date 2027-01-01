---
type: Policy
title: "Politique de confidentialité de l'application FACE (FR-CA)"
description: "Politique de confidentialité de l'application FACE pour Android : ce qui est recueilli, ce qui ne l'est pas, qui reçoit les données, la durée de conservation et la suppression de votre compte."
tags: [face, privacy, legal]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Privacy & Legal"
x-runink-order: 97
resource: "https://docs.runink.org/face/admin-guide/privacy-fr-ca/"
---

[English](/face/admin-guide/privacy-policy) · **Français** · [Español](/face/admin-guide/privacy-es) · [Português](/face/admin-guide/privacy-pt-br)

*Dernière mise à jour : 6 décembre 2026*

Cette politique couvre l'application Android **FACE** (qui sera distribuée sur Google Play; pas encore publiée) de
**Technologies Runink Inc.** (identifiant d'application `org.runink.face`) et le
déploiement FACE auquel elle se connecte, `face.runink.org`. FACE est une console
d'entreprise pour les équipes de logistique et d'exécution des commandes. La
[politique de confidentialité de Runink](https://runink.org/privacy) couvre le
compte de votre organisation, sa facturation et les données opérationnelles que
FACE traite pour elle. Cette page couvre ce que l'application ajoute.

## Qui peut utiliser FACE

FACE n'a pas d'inscription publique. Un administrateur de votre organisation
ajoute votre adresse courriel à son instance FACE. La connexion Google ne
fonctionne que pour les adresses de cette liste, et seulement si Google indique
que l'adresse est vérifiée. À votre première connexion, FACE vous crée un compte
avec le rôle choisi par l'administrateur.

## Ce que FACE recueille

### Votre compte

- **Votre adresse courriel.** Avec la connexion Google, l'application demande à
Google `openid`, `email` et `profile`, et n'envoie à FACE que le jeton
d'identité signé par Google. Nous ne voyons jamais votre mot de passe Google.
- **Votre dossier de compte** contient un identifiant interne, votre adresse
courriel, un hachage de mot de passe, votre secret à deux facteurs si vous en
avez configuré un, votre rôle et la date de création du compte. Il ne contient
**aucun nom**.
- **Votre session** dure 12 heures. La déconnexion la ferme d'abord sur le
serveur, puis retire le jeton du téléphone.
- **Les journaux du serveur** enregistrent les connexions, y compris l'adresse
courriel qui s'est connectée ou a été refusée.

### Questions et fichiers

- **Les questions** que vous tapez ou dictez dans Demander sont conservées avec
leur exécution, pour que l'historique puisse les afficher.
- **Les fichiers joints** sont envoyés tels quels, avec leurs métadonnées (par
exemple, les coordonnées GPS d'une photo prise par une autre application de
caméra). FACE lit chaque fichier en mémoire et conserve **le texte lu**,
jusqu'à 64 Ko par fichier, et non le fichier lui-même.
- **Les plans de site** font exception : un plan téléversé est conservé tel quel.

### Caméra

La caméra n'est utilisée que sur un seul écran, et seulement pendant qu'il est
ouvert.

- **Détection en direct.** Pendant que l'écran est ouvert, des images sont
envoyées à votre déploiement FACE pour qu'il dessine des cadres et des
étiquettes sur l'aperçu. Ces images ne sont pas conservées.
- **Évaluer.** Une photo n'est envoyée pour analyse que lorsque vous appuyez sur
Évaluer. FACE conserve le **résultat** (ce qui a été reconnu, son matériau et
son état), et non la photo.
- **Images de preuve.** L'opérateur d'une instance peut choisir de conserver une
copie annotée d'une photo évaluée. C'est **désactivé tant que l'opérateur ne
l'active pas**. Une fois activé, une copie n'est conservée que si l'évaluation
a trouvé un objet à inspecter, et elle est affichée 30 jours au plus. Le
stockage de FACE ne peut pas supprimer ce qu'il a écrit : le fichier chiffré
reste jusqu'à ce que l'opérateur le fasse expirer.
- **Les vidéos** sont écrites dans un fichier temporaire pour en extraire des
images, et ce fichier est supprimé à la fin. FACE conserve le texte lu dans la
vidéo.
- **Les personnes.** FACE n'identifie pas les personnes, ne les suit pas et
n'établit pas de profil. Aucune découpe d'une
personne n'est conservée. Quand vous appuyez sur Évaluer, toute la photo est
analysée : une personne qui y figure peut donc être vue par le modèle. Une image de preuve conservée n'est pas
floutée et peut montrer un passant.

### Microphone et voix

Le microphone n'est utilisé que lorsque vous touchez un bouton de microphone. Il
n'y a ni écoute en arrière-plan ni mot d'activation.

- **Barre de commande et Fetch Center.** Votre voix est envoyée à votre
déploiement FACE, où le modèle vocal de FACE la transcrit. L'audio n'est pas
conservé. Le journal vocal enregistre des tailles, jamais des mots. Le texte
devient votre question.
- **Panneau de l'assistant.** Ce microphone utilise le **propre système de
reconnaissance vocale de votre téléphone**. La barre de commande l'utilise
aussi quand le service vocal de FACE est injoignable. Votre voix va alors à ce
système (sur la plupart des téléphones Android, celui de Google, selon les
conditions de Google), et seul le texte parvient à FACE.
- **Les réponses parlées** sont produites par la voix de FACE et mises en cache
sur le déploiement, sans chiffrement et sans expiration. Quand la voix de FACE
est injoignable, le moteur de synthèse vocale du téléphone lit la réponse.

### Sur votre téléphone

- Votre **jeton de session** est conservé dans le stockage sécurisé d'Android
adossé au Keystore, et retiré à la déconnexion.
- Un **cache local** des exécutions récentes et des modifications en attente est
conservé dans le stockage privé de l'application, sans chiffrement. La
déconnexion l'efface (seul le réglage de langue est gardé). Il est exclu de la
sauvegarde Android et du transfert d'appareil.

## Ce que FACE ne recueille pas

- **Aucune position.** L'application ne demande pas l'autorisation de
localisation. La carte montre les actifs de votre organisation à partir de ses
propres données, et FACE fournit lui-même la carte.
- **Aucune trousse de publicité, d'analytique ou de rapport de plantage.**
- **Aucun contact, calendrier, SMS, journal d'appels ni photothèque.** Les
fichiers ne parviennent à FACE que lorsque vous les choisissez.
- **Aucun achat** dans l'application téléchargée de Google Play.

Les autorisations Android de l'application sont : caméra, microphone, réglages
audio et connexion Bluetooth (les deux seulement pour un casque Bluetooth), Internet et état du réseau.
L'accès Bluetooth n'est demandé que lorsque vous activez le mode mains libres, et FACE ne lit, ne conserve et n'envoie rien au sujet du casque.

## Qui reçoit vos données

L'application parle à un seul serveur : le déploiement FACE de votre
organisation, exploité par Runink. Les modèles de langage, de vision et de voix
de FACE tournent sur des machines exploitées par Runink, ou sur celles de votre
organisation lorsque son forfait le prévoit. **Aucun fournisseur d'IA externe ne
reçoit vos photos, votre voix ni vos questions.**

L'application contacte aussi :

- **Google**, pour la connexion par les services Google Play, seulement si vous
choisissez la connexion Google;
- **la reconnaissance vocale et la synthèse vocale de votre téléphone**, dans les
cas décrits ci-dessus;
- **une application de cartes de votre téléphone**, seulement quand vous
choisissez d'y ouvrir une destination.

Pour votre organisation, le déploiement peut aussi envoyer des requêtes à des
moteurs de recherche Web publics pendant une analyse, et envoyer un résultat que
vous choisissez de partager par SMS ou appel vocal par l'intermédiaire
du fournisseur de messagerie de votre organisation, après aperçu et
confirmation. Nous ne vendons pas vos données et ne les partageons pas à des fins
publicitaires.

## Sécurité

- **En transit :** l'application se connecte en TLS. Chaque requête après la
connexion porte votre jeton de session et est vérifiée par rapport à votre
organisation : les dossiers d'une organisation ne sont jamais servis à une
autre.
- **Au repos :** les comptes, sessions, identifiants de connexion et tables de
l'application FACE sont chiffrés (chiffrement par enveloppe AES-GCM). Deux
exceptions : le cache des réponses parlées n'est pas chiffré, et les noms de
fichiers du stockage ne le sont pas.

## Durée de conservation

- Sessions : 12 heures, ou jusqu'à la déconnexion.
- Images de caméra en direct et audio de la voix : non conservés.
- Résultats d'évaluation, questions et texte des pièces jointes : aucune
expiration automatique pour l'instant.
- Images de preuve : non conservées sauf si l'opérateur les active; elles sont
alors affichées 30 jours au plus.
- Votre dossier de compte : jusqu'à ce que vous le supprimiez dans
l'application ou que votre administrateur le retire.

## Supprimer votre compte

Dans l'application, ouvrez **Paramètres › Compte › Vos données › Supprimer mon compte**. La
boîte de dialogue indique ce qui est supprimé et ce que votre organisation
conserve ; saisissez l'adresse avec laquelle vous vous connectez, puis choisissez
**Supprimer mon compte définitivement**. Le serveur supprime votre dossier de
compte, ferme toutes vos sessions et supprime les suivis, les entrées du
générateur de scénarios et les connexions de messagerie inachevées qui vous
appartiennent ; ensuite seulement, l'application vous déconnecte et efface cet
appareil. Si vous êtes le seul administrateur de votre organisation, elle
refuse, et si le serveur est injoignable, votre compte n'est pas supprimé. Les
dossiers que votre organisation conserve affichent un code fixe
(`former-member-…`) à votre place. La
[page de suppression de compte](https://runink.org/account-deletion/) décrit le
même parcours et, si vous ne pouvez plus ouvrir l'application, la demande par
courriel à **contact@runink.org** avec l'objet « Delete my FACE account »,
envoyée depuis l'adresse avec laquelle vous vous connectez.

L'administrateur de votre organisation peut aussi vous retirer, ce qui supprime
votre dossier de compte et ferme vos sessions. Les données qui appartiennent à
votre organisation (exécutions, décisions, résultats d'évaluation) sont
supprimées à la demande de votre organisation.

Pour savoir ce qui est conservé à votre sujet, ou pour le faire corriger ou
exporter, écrivez à **contact@runink.org**.

## Enfants

FACE est une console d'entreprise. Elle ne s'adresse pas aux enfants.

## Ce site Web

Cette page se trouve sur docs.runink.org. Ce site n'utilise Google Analytics que
si vous acceptez sa bannière de témoins. L'application, non.

## Modifications

Quand le fonctionnement de FACE change, nous mettons cette page à jour, ainsi
que la date en haut.

## Nous joindre

Technologies Runink Inc., 4338, av. Papineau, bureau 4, Montréal (Québec)
H2H 1T4, Canada. Courriel : **contact@runink.org**.
