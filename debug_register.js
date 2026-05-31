const fetch = global.fetch || require('node-fetch');

const data = {
  name: 'ananya',
  email: 'ananya+test@example.com',
  password: 'Test1234',
};

fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})
  .then(async (res) => {
    const text = await res.text();
    console.log('STATUS', res.status);
    console.log('BODY', text);
  })
  .catch((err) => {
    console.error('ERROR', err);
  });
