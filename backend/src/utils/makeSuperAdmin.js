const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const User = require('../models/User');

async function main() {
  const email = (process.argv[2] || process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();

  if (!email) {
    console.error('Uso: npm run make-super-admin -- usuario@email.com');
    process.exit(1);
  }

  await connectDatabase();

  if (mongoose.connection.readyState !== 1) {
    console.error('Não foi possível conectar ao MongoDB. Verifique MONGODB_URI no .env.');
    process.exit(1);
  }

  const user = await User.findOne({ email });

  if (!user) {
    console.error(`Usuário não encontrado: ${email}`);
    process.exit(1);
  }

  user.platformRole = 'super_admin';
  user.active = true;

  await user.save();

  console.log(`OK: ${user.name} <${user.email}> agora é SUPER ADMINISTRADOR da plataforma.`);

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  try {
    await mongoose.disconnect();
  } catch (_) {}
  process.exit(1);
});