# Authentification sans mot de passe : 200 au lieu de 400

- **Date :** 31/12/2026
- **Application testée :** restful-booker (https://restful-booker.herokuapp.com)
- **Détecté par :** test automatisé « connexion sans MDP » (Playwright)
- **Gravité :** faible. L'échec reste détectable dans le corps de la réponse et aucun token d'authentification n'est délivré.

## Étapes pour reproduire

1. Envoyer un POST sur https://restful-booker.herokuapp.com/auth.
2. Dans le corps JSON, renseigner uniquement `username`, sans envoyer le champ `password`.
3. Vérifier le code HTTP et le contenu de la réponse.

Exemple de corps :

```json
{
  "username": "admin"
}
```

## Résultat attendu

Un refus de la requête avec un code HTTP 400 (requête invalide), idéalement accompagné d'un message indiquant que le champ `password` est obligatoire.

Ce comportement reste à confirmer dans la documentation de l'API.

Aucun token d'authentification ne doit être généré.

## Résultat obtenu

Un code HTTP 200 (OK) est retourné alors que l'authentification échoue.

Le corps de la réponse contient :

```json
{
  "reason": "Bad credentials"
}
```

Aucun token d'authentification n'est généré.

## Impact

Le code HTTP 200 peut laisser penser au client de l'API que l'authentification a réussi, alors que le mot de passe est absent.

Le client doit analyser le corps de la réponse pour détecter l'échec de l'authentification. Cette incohérence peut compliquer la gestion des erreurs dans les applications qui utilisent cette API.

## Preuve

Test automatisé « connexion sans MDP » avec Playwright.

Le test vérifie :
- Le code HTTP 200 retourné malgré l'absence du mot de passe.
- L'absence de token d'authentification.
- La présence du message « Bad credentials ».

## Cas similaire

Le test « Mauvais mot de passe » met également en évidence un code HTTP 200 lors d'un échec d'authentification.

Dans ce cas, un code HTTP 401 (Unauthorized) serait attendu selon les conventions HTTP, sous réserve de confirmation dans les spécifications de l'API.

Ce second cas suggère que le comportement ne concerne pas uniquement l'absence du champ `password`.

## Statut

Anomalie à confirmer après vérification des spécifications de l'API.
