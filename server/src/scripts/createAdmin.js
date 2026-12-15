import readline from 'readline';
import { Writable } from 'stream';
import {
  disconnectDatabase,
  getDatabaseName,
  isMongoConnected,
} from '../config/database.js';
import { loadEnvironment } from '../config/env.js';
import { AdminModel } from '../models/mongooseSchemas.js';
import { hashPassword } from '../services/authService.js';
import { portfolioStore } from '../services/store.js';
import { sanitizePlainText, validatePasswordStrength } from '../validators/validation.js';

loadEnvironment();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function promptQuestion(question, { masked = false } = {}) {
  return new Promise((resolve) => {
    let muted = false;
    const mutableStdout = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) {
          process.stdout.write(chunk, encoding);
        }
        callback();
      },
    });

    const rl = readline.createInterface({
      input: process.stdin,
      output: mutableStdout,
      terminal: Boolean(process.stdin.isTTY),
    });

    rl.question(question, (answer) => {
      if (masked && process.stdin.isTTY) {
        process.stdout.write('\n');
      }
      rl.close();
      resolve(answer);
    });

    if (masked && process.stdin.isTTY) {
      muted = true;
    }
  });
}

async function createAdmin() {
  await portfolioStore.init();
  const s = portfolioStore.getState();

  const defaultEmail = (process.env.ADMIN_EMAIL || s.admin.email || 'onkarbirangal564@gmail.com')
    .trim()
    .toLowerCase();

  let email = defaultEmail;
  let password = process.env.ADMIN_PASSWORD?.trim() || '';

  if (!password) {
    const enteredEmail = await promptQuestion(`Admin email [${defaultEmail}]: `);
    if (enteredEmail.trim()) {
      email = sanitizePlainText(enteredEmail, 160).toLowerCase();
    }
    const enteredPassword = await promptQuestion('New admin password (hidden, min 8 chars): ', {
      masked: true,
    });
    const confirmPassword = await promptQuestion('Confirm admin password (hidden): ', {
      masked: true,
    });
    if (enteredPassword !== confirmPassword) {
      console.error('[Create Admin] Passwords do not match. Aborting.');
      await disconnectDatabase();
      process.exit(1);
    }
    password = enteredPassword.trim();
  }

  if (!EMAIL_REGEX.test(email)) {
    console.error('[Create Admin] Please enter a valid administrator email address.');
    await disconnectDatabase();
    process.exit(1);
  }

  const check = validatePasswordStrength(password);
  if (!check.valid) {
    console.error(`[Create Admin] ${check.error}`);
    await disconnectDatabase();
    process.exit(1);
  }

  const passwordHash = hashPassword(password);
  const nowIso = new Date().toISOString();

  s.admin.email = email;
  s.admin.passwordHash = passwordHash;
  s.admin.updatedAt = nowIso;
  portfolioStore.logActivity('Configured', 'Admin CLI', `Admin credentials updated via CLI for ${email}`);

  if (isMongoConnected()) {
    await AdminModel.findOneAndUpdate(
      { email },
      { email, passwordHash, role: 'admin' },
      { upsert: true, new: true }
    );
  }
  await portfolioStore.save();

  console.log(
    `[Create Admin] Administrator account saved securely for ${email} (storage: ${portfolioStore.getStorageMode()}, database: ${getDatabaseName()}).`
  );
  await disconnectDatabase();
}

createAdmin().catch(async (err) => {
  console.error('[Create Admin] Failed:', err instanceof Error ? err.message : String(err));
  try {
    await disconnectDatabase();
  } catch {
    // Ignore
  }
  process.exit(1);
});
