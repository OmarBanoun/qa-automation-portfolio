import { test, expect } from '@playwright/test';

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
    expect(bookingId).toBeDefined();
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
    expect(bookingId).toBeDefined();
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
    expect(bookingId).toBeDefined();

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
    expect(bookingId).toBeDefined();
    const deleteResponse = await request.delete(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(deleteResponse.status()).toBe(403);
    const getResponse = await request.get(`https://restful-booker.herokuapp.com/booking/${bookingId}`);
    expect(getResponse.status()).toBe(200);

    const booking = await getResponse.json();
    // expect(booking.length).toBeGreaterThan(0);
    expect(booking.firstname).toBe('Marie');
    expect(booking.lastname).toBe('Dupont');
});