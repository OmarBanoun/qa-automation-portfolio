import { test, expect, APIRequestContext } from '@playwright/test';

async function creerReservation(request: APIRequestContext) {
    const createResponse = await request.post('https://restful-booker.herokuapp.com/booking', {
        data: {
            "firstname": "Marie",
            "lastname": "Dupont",
            "totalprice": 200,
            "depositpaid": true,
            "bookingdates": {
                "checkin": "2027-01-10",
                "checkout": "2027-01-15"
            },
            "additionalneeds": "Petit-déjeuner"
        },
    });
    expect(createResponse.status()).toBe(200);
    const bookingId = (await createResponse.json()).bookingid;
    return bookingId;
}

test('la liste des réservations est renvoyée', async ({ request }) => {
    const response = await request.get('https://restful-booker.herokuapp.com/booking/');

    expect(response.status()).toBe(200);

    const bookings = await response.json();
    expect(bookings.length).toBeGreaterThan(0);
});

test('une réservation est créee', async ({ request }) => {
    const response = await request.post('https://restful-booker.herokuapp.com/booking', {
        data: {
            "firstname": "Marie",
            "lastname": "Dupont",
            "totalprice": 200,
            "depositpaid": true,
            "bookingdates": {
                "checkin": "2027-01-10",
                "checkout": "2027-01-15"
            },
            "additionalneeds": "Petit-déjeuner"
        },
    });
    expect(response.status()).toBe(200);
    // Je veux vérifier que la réponse à un bookingid
    const bookingId = (await response.json()).bookingid;
    expect(bookingId).toBeDefined();

    const getResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(getResponse.status()).toBe(200);
    const booking = await getResponse.json();
    expect(booking.firstname).toBe('Marie');
    expect(booking.lastname).toBe('Dupont');
})

// Modifer un réservation necessite d'abord de s'authentifier pour obtenir un token. Ensuite, on peut modifier la réservation en utilisant ce token.
test('une réservation est modifiée', async ({ request }) => {
    // Authentification pour obtenir un token
    const authResponse = await request.post('https://restful-booker.herokuapp.com/auth', {
        data: {
            "username": "admin",
            "password": "password123"
        }
    });
    expect(authResponse.status()).toBe(200);
    const token = (await authResponse.json()).token;
    expect(token).toBeDefined();
    // Créer une réservation pour pouvoir la modifier
    const bookingId = await creerReservation(request);
    // Modifier la réservation en utilisant le token
    const updateResponse = await request.put(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        headers: {
            "Cookie": `token=${token}`
        },
        data: {
            "firstname": "Marie",
            "lastname": "Dupont",
            "totalprice": 250,
            "depositpaid": true,
            "bookingdates": {
                "checkin": "2027-01-10",
                "checkout": "2027-01-15"
            },
            "additionalneeds": "Petit-déjeuner"
        }
    });
    expect(updateResponse.status()).toBe(200);
    const getResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(getResponse.status()).toBe(200);
    const booking = await getResponse.json();
    expect(booking.totalprice).toBe(250);
});

test('une réservation est supprimée', async ({ request }) => {
    // Authentification pour obtenir un token
    const authResponse = await request.post('https://restful-booker.herokuapp.com/auth', {
        data: {
            "username": "admin",
            "password": "password123"
        }
    });
    expect(authResponse.status()).toBe(200);
    const token = (await authResponse.json()).token;
    expect(token).toBeDefined();
    // Créer une réservation
    const bookingId = await creerReservation(request);
    // Supprimer la réservation en utilisant le token
    const deleteResponse = await request.delete(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        headers: {
            "Cookie": `token=${token}`
        }
    });
    expect(deleteResponse.status()).toBe(201);
    // Vérifier que la réservation a été supprimée
    const getResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(getResponse.status()).toBe(404);
});

// Ajout du test API de lecture d'une réservation inexistante (404)
test('reservation inexistante', async ({ request }) => {
    const response = await request.get('https://restful-booker.herokuapp.com/booking/999999');

    expect(response.status()).toBe(404);
});

test('modifier une réservation sans token', async ({ request }) => {
    // Créer une réservation pour pouvoir la modifier
    const bookingId = await creerReservation(request);

    const updateResponse = await request.put(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        data: {
            "firstname": "Marie",
            "lastname": "Dupont",
            "totalprice": 250,
            "depositpaid": true,
            "bookingdates": {
                "checkin": "2027-01-10",
                "checkout": "2027-01-15"
            },
            "additionalneeds": "Petit-déjeuner"
        }
    });
    expect(updateResponse.status()).toBe(403);
});

test('Mauvais mot de passe', async({request}) => {
    const authResponse = await request.post('https://restful-booker.herokuapp.com/auth/',{
        data: {
            'username': 'admin',
            'password': 'toto'
        }
    });
    expect(authResponse.status()).toBe(200);
    const body = await authResponse.json();

    expect(body).not.toHaveProperty('token');
    expect(body.reason).toBe('Bad credentials');
});

test('DELETE sans cookie', async({request}) => {
    const bookingId = await creerReservation(request);
    const deleteResponse = await request.delete(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(deleteResponse.status()).toBe(403);
    const getResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(getResponse.status()).toBe(200);

    const booking = await getResponse.json();
    expect(booking.firstname).toBe('Marie');
    expect(booking.lastname).toBe('Dupont');
});

test("création sans prénom : l'API renvoie 500 (anomalie)", async({request}) => {
    const createResponse = await request.post('https://restful-booker.herokuapp.com/booking', {
        data: {
            "lastname": "Dupont",
            "totalprice": 200,
            "depositpaid": true,
            "bookingdates": {
                "checkin": "2027-01-10",
                "checkout": "2027-01-15"
            },
            "additionalneeds": "Petit-déjeuner"
        },
    });
    // L'API accepte un prénom vide (règle non précisée dans la doc, à confirmer)
    // console.log(createResponse.status());
    // console.log(await createResponse.json());
    // l'API renvoie 500 au lieu de 400 pour un champ obligatoire manquant (anomalie à signaler)
    expect(createResponse.status()).toBe(500);
})

test("création avec un prénom vide : l'API accepte et crée la réservation", async({request}) => {
    const createResponse = await request.post('https://restful-booker.herokuapp.com/booking', {
        data: {
            "firstname": "",
            "lastname": "Dupont",
            "totalprice": 200,
            "depositpaid": true,
            "bookingdates": {
                "checkin": "2027-01-10",
                "checkout": "2027-01-15"
            },
            "additionalneeds": "Petit-déjeuner"
        },
    });
    // L'API accepte un prénom vide (règle non précisée dans la doc, à confirmer)
    // console.log(createResponse.status());
    // console.log(await createResponse.json());
    // l'API renvoie 200 au lieu de 400 pour un champ obligatoire manquant (anomalie à signaler)
    expect(createResponse.status()).toBe(200);
})

test('filtrer par prénom', async({request}) => {
    const bookingId = await creerReservation(request);
    const getResponse = await request.get('https://restful-booker.herokuapp.com/booking?firstname=Marie');
    expect(getResponse.status()).toBe(200);
    // console.log(await getResponse.json());
    const liste = await getResponse.json();
    expect(liste).toContainEqual({ bookingid: bookingId });
})

test('ping', async({request}) => {
    const response = await request.get('https://restful-booker.herokuapp.com/ping');
    // /ping renvoie 201 (et non 200) : comportement atypique de l'API
    expect(response.status()).toBe(201);
})

test('modification partielle : seul le prénom change', async({request}) => {
    const authResponse = await request.post('https://restful-booker.herokuapp.com/auth', {
        data: {
            "username": "admin",
            "password": "password123"
        }
    });
    expect(authResponse.status()).toBe(200);
    const token = (await authResponse.json()).token;
    expect(token).toBeDefined();
    const bookingId = await creerReservation(request);
    const patchResponse = await request.patch(`https://restful-booker.herokuapp.com/booking/${bookingId}`, {
        headers: {
            "Cookie": `token=${token}`
        },
        data: {
            "firstname": "Julie",
        }
    });
    expect(patchResponse.status()).toBe(200);
    const getResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(getResponse.status()).toBe(200);
    const booking = await getResponse.json();
    expect(booking.firstname).toBe('Julie');
    expect(booking.lastname).toBe('Dupont');
    expect(booking.totalprice).toBe(200);
});

test('connexion sans MDP', async ({ request }) => {
    // Authentification pour obtenir un token
    const authResponse = await request.post('https://restful-booker.herokuapp.com/auth', {
        data: {
            "username": "admin",
        }
    });
    // Comportement atypique : l'API retourne 200 malgré l'absence du mot de passe.
    expect(authResponse.status()).toBe(200);
    // console.log(await authResponse.json());
    const body = await authResponse.json();
    expect(body).not.toHaveProperty('token');
    expect(body.reason).toBe('Bad credentials');
});

test("suppression d'un id inexistant : l'API renvoie 405", async ({ request }) => {
    // Authentification pour obtenir un token
    const authResponse = await request.post('https://restful-booker.herokuapp.com/auth', {
        data: {
            "username": "admin",
            "password": "password123"
        }
    });
    expect(authResponse.status()).toBe(200);
    const token = (await authResponse.json()).token;
    expect(token).toBeDefined();

    const deleteResponse = await request.delete(`https://restful-booker.herokuapp.com/booking/999999`, {
        headers: {
            "Cookie": `token=${token}`
        }
    });
    // console.log(deleteResponse.status());
    expect(deleteResponse.status()).toBe(405);
});