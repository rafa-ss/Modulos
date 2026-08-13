const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ROLES = ['admin', 'tecnico', 'atendente'];
const PLATFORM_ROLES = ['super_admin', 'user'];
const MODULE_ROLES = ['coordenador', 'tecnico', 'atendente'];

const moduleAccessSchema = new mongoose.Schema(
  {
    moduleKey: { type: String, required: true, index: true },
    role: { type: String, enum: MODULE_ROLES, required: true },
    permissions: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    // Mantido para preservar 100% o RBAC legado do TI.OS.
    role: { type: String, enum: ROLES, default: 'atendente', index: true },
    permissions: { type: [String], default: [] },

    // Nova camada central: não interfere no campo role usado pelo TI.OS.
    platformRole: { type: String, enum: PLATFORM_ROLES, default: 'user', index: true },
    moduleAccess: { type: [moduleAccessSchema], default: [] },

    active: { type: Boolean, default: true, index: true },
    phone: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    avatarMeta: { type: mongoose.Schema.Types.Mixed, default: null }, // metadados pra deletar do storage
    lastLoginAt: { type: Date },
    lastSeenAt: { type: Date }, // ping de presença para status online/offline
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

userSchema.statics.ROLES = ROLES;
userSchema.statics.PLATFORM_ROLES = PLATFORM_ROLES;
userSchema.statics.MODULE_ROLES = MODULE_ROLES;

module.exports = mongoose.model('User', userSchema);
