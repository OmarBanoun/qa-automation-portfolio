# Création d'une réservation sans prénom : 500 au lieu de 400

- **Date :** 30/12/2026
- **Application testée :** restful-booker (https://restful-booker.herokuapp.com)
- **Détecté par :** test automatisé « Champ absent » (tests/api/booking.spec.ts)
- **Gravité :** moyenne

## Étapes pour reproduire

1. Envoyer un POST sur https://restful-booker.herokuapp.com/booking
2. Dans le corps JSON, renseigner lastname, totalprice, depositpaid, bookingdates et additionalneeds, mais ne pas envoyer firstname.

Exemple de corps :

```json
{
  "lastname": "Dupont",
  "totalprice": 200,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2027-01-10",
    "checkout": "2027-01-15"
  },
  "additionalneeds": "Petit-déjeuner"
}
```

## Résultat attendu

Un refus de la requête avec un code 400 (requête invalide), idéalement avec un message indiquant que le champ firstname est manquant. Le code 400 est celui prévu par la convention HTTP pour une entrée invalide. À confirmer dans la documentation de l'API.

## Résultat obtenu

Un code 500 (erreur interne du serveur).

## Impact

Le client de l'API ne peut pas savoir qu'il a oublié un champ : la réponse laisse penser à une panne du serveur, pas à une erreur de sa demande.

## Preuve

Test automatisé « Champ absent » dans tests/api/booking.spec.ts. Il vérifie le code 500 actuel et documente l'anomalie.


# Création d'une réservation avec prénom vide : 200 au lieu de 400

- **Date :** 31/12/2026
- **Application testée :** restful-booker (https://restful-booker.herokuapp.com)
- **Détecté par :** test automatisé « création avec un prénom vide » (tests/api/booking.spec.ts)
- **Gravité :** faible

## Étapes pour reproduire

1. Envoyer un POST sur https://restful-booker.herokuapp.com/booking
2. Dans le corps JSON, renseigner lastname, totalprice, depositpaid, bookingdates et additionalneeds, mais pour firstname laisser champ vide "".

Exemple de corps :

```json
{
  "firstname": "",
  "lastname": "Dupont",
  "totalprice": 200,
  "depositpaid": true,
  "bookingdates": {
    "checkin": "2027-01-10",
    "checkout": "2027-01-15"
  },
  "additionalneeds": "Petit-déjeuner"
}
```

## Résultat attendu

Un refus de la requête avec un code 400 (requête invalide), idéalement avec un message indiquant que le champ firstname ne peut pas être vide. Le code 400 est celui prévu par la convention HTTP pour une entrée invalide. À confirmer dans la documentation de l'API.

## Résultat obtenu

Un code 200.

## Impact

Le client de l'API ne peut pas savoir qu'un champ required est vide : la réponse laisse penser que tous les champs ont bien été renseignés et valident. 

## Preuve

Test automatisé « création avec un prénom vide » dans tests/api/booking.spec.ts. Il vérifie le code 200 actuel et documente l'anomalie.


# Authentification sans mot de passe : 200 au lieu de 400

- **Date :** 31/12/2026
- **Application testée :** restful-booker (https://restful-booker.herokuapp.com)
- **Détecté par :** test automatisé « connexion sans MDP »
- **Gravité :** faible

## Étapes pour reproduire

1. Envoyer un POST sur https://restful-booker.herokuapp.com/auth
2. Dans le corps JSON, renseigner uniquement username, sans envoyer le champ password.

Exemple de corps :

```json
{
  "username": "admin"
}
```

## Résultat attendu

Un refus de la requête avec un code 400 (requête invalide), idéalement accompagné d'un message indiquant que le champ password est obligatoire. À confirmer dans la documentation de l'API.

Aucun token d'authentification ne doit être généré.

## Résultat obtenu

Un code 200 (OK) est retourné alors que l'authentification échoue.

Le corps de la réponse contient :

```json
{
  "reason": "Bad credentials"
}
```

Aucun token n'est généré.

## Impact

Le code HTTP 200 peut laisser penser au client de l'API que l'authentification a réussi, alors que les identifiants sont incomplets.

Le client doit analyser le corps de la réponse pour détecter l'échec de l'authentification.

## Preuve

Test automatisé « connexion sans MDP » avec Playwright.

Il vérifie l'absence de token et la présence du message « Bad credentials ».

Le code HTTP 200 est observé, mais n'est pas vérifié explicitement par une assertion dans le test actuel.