# Suppression d'une réservation inexistante : 405 au lieu de 404

- **Date :** 31/12/2026
- **Application testée :** restful-booker (https://restful-booker.herokuapp.com)
- **Détecté par :** test automatisé « suppression d'un id inexistant : l'API renvoie 405 » (Playwright)
- **Gravité :** faible. La suppression ne semble pas aboutir, mais le code retourné ne permet pas d'identifier correctement la cause de l'échec.

## Étapes pour reproduire

1. Envoyer un POST sur https://restful-booker.herokuapp.com/auth avec des identifiants valides pour obtenir un token.
2. Envoyer une requête DELETE sur https://restful-booker.herokuapp.com/booking/999999 en ajoutant l'en-tête `Cookie: token=<token>`.
3. Vérifier le code HTTP retourné.

Exemple de requête :

```http
DELETE /booking/999999 HTTP/1.1
Cookie: token=<token>
```

## Résultat attendu

Si l'identifiant `999999` ne correspond à aucune réservation, l'API devrait retourner un code HTTP 404 (Not Found), indiquant que la ressource demandée est introuvable.

Ce comportement reste à confirmer dans les spécifications de l'API.

## Résultat obtenu

D'après le test automatisé, l'API retourne un code HTTP 405 (Method Not Allowed) pour la requête DELETE sur `/booking/999999`.

Le code 405 indique normalement que la méthode HTTP n'est pas autorisée pour la ressource ciblée, et non que la réservation est introuvable.

## Impact

Le client de l'API peut interpréter la réponse comme un problème de méthode HTTP, alors que le problème supposé est l'absence de la réservation.

Cette ambiguïté complique le diagnostic et la gestion des erreurs côté client.

## Preuve

Test automatisé « suppression d'un id inexistant : l'API renvoie 405 » avec Playwright.

Le test vérifie :
- L'obtention d'un token après authentification.
- L'envoi d'une requête DELETE sur `/booking/999999` avec ce token.
- Le retour du code HTTP 405.

Le test « reservation inexistante » confirme que `GET /booking/999999` renvoie HTTP 404 : la réservation n’existe pas. Pour le même identifiant, `DELETE /booking/999999` renvoie HTTP 405. Cette différence met en évidence une incohérence entre la lecture et la suppression d’une ressource inexistante.

## Statut

Anomalie à confirmer au regard des spécifications de l'API.