import { User } from './types';
import { saveUser, getUsers } from './storage';
import { hashPassword, generateId } from './auth';

// Initialize app with SERMEC data on first run
export async function initializeAppData() {
  if (typeof window === 'undefined') return;

  const existingUsers = getUsers();
  if (existingUsers.length > 0) return; // Already initialized

  const defaultUsers: User[] = [
    {
      id: generateId(),
      name: 'Jorge Chero',
      email: 'jorge.SERMEC@gmail.com',
      role: 'ADMIN',
      hashedPassword: await hashPassword('SERMEC_26'),
      hasChangedPassword: true,
      createdAt: new Date(),
    },
    {
      id: generateId(),
      name: 'Junior Flores',
      email: 'junior.SERMEC@gmail.com',
      role: 'JF',
      hashedPassword: await hashPassword('SERMEC@26'),
      hasChangedPassword: true,
      createdAt: new Date(),
    },
    {
      id: generateId(),
      name: 'Yesenia Obando',
      email: 'yesenia.SERMEC@gmail.com',
      role: 'AS',
      hashedPassword: await hashPassword('SERMEC.26'),
      hasChangedPassword: true,
      createdAt: new Date(),
    },
    {
      id: generateId(),
      name: 'Patrick',
      email: 'patrick_sermec@gmail.com',
      role: 'TB',
      hashedPassword: await hashPassword('000000'),
      hasChangedPassword: false,
      createdAt: new Date(),
    },
    {
      id: generateId(),
      name: 'Miguel',
      email: 'miguel_sermec@gmail.com',
      role: 'TB',
      hashedPassword: await hashPassword('000000'),
      hasChangedPassword: false,
      createdAt: new Date(),
    },
    {
      id: generateId(),
      name: 'Montero',
      email: 'montero_sermec@gmail.com',
      role: 'TB',
      hashedPassword: await hashPassword('000000'),
      hasChangedPassword: false,
      createdAt: new Date(),
    },
    {
      id: generateId(),
      name: 'Farfan',
      email: 'farfan_sermec@gmail.com',
      role: 'TB',
      hashedPassword: await hashPassword('000000'),
      hasChangedPassword: false,
      createdAt: new Date(),
    },
  ];

  for (const user of defaultUsers) {
    saveUser(user);
  }
}
