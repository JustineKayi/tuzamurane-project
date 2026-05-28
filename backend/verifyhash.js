const bcrypt = require('bcryptjs');

const password = 'admin123';

bcrypt.hash(password, 10).then(hash => {
  console.log('HASH:', hash);
  // Verify it works
  bcrypt.compare(password, hash).then(result => {
    console.log('VERIFY:', result); // must be true
  });
});
