import type { Person } from '@/types/family';

export function getSimulationAvatarUrl(personId: string, gender: Person['gender']) {
  const avatarIndex = [...personId].reduce((total, character) => total + character.charCodeAt(0), 0) % 96;
  const avatarGender = gender === 'Perempuan' ? 'women' : 'men';
  return `/assets/profile/${avatarGender}-${String(avatarIndex).padStart(2, '0')}.jpg`;
}

export function getPersonAvatarUrl(person?: Pick<Person, 'id' | 'gender' | 'simulation' | 'avatarUrl'>) {
  if (!person) return undefined;
  if (person.simulation) return getSimulationAvatarUrl(person.id, person.gender);
  return person.avatarUrl;
}
