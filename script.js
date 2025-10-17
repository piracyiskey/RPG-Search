const creatureID = document.getElementById('creature-id');
const creatureName = document.getElementById('creature-name');
const specialName = document.getElementById('special-name');
const specialDescription = document.getElementById('special-description');
const types = document.getElementById('types');
const height = document.getElementById('height');
const weight = document.getElementById('weight');
const hp = document.getElementById('hp');
const attack = document.getElementById('attack');
const defense = document.getElementById('defense');
const specialAttack = document.getElementById('special-attack');
const specialDefense = document.getElementById('special-defense');
const speed = document.getElementById('speed');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');

const setLoading = (isLoading) => {
  if (!searchButton) return;
  searchButton.disabled = isLoading;
  searchButton.setAttribute('aria-busy', String(isLoading));
  searchForm?.setAttribute('aria-busy', String(isLoading));
  searchButton.classList.toggle('is-loading', isLoading);
  if (isLoading) {
    searchButton.dataset.prevText = searchButton.textContent || '';
    searchButton.textContent = 'Searching…';
  } else {
    if (searchButton.dataset.prevText) {
      searchButton.textContent = searchButton.dataset.prevText;
      delete searchButton.dataset.prevText;
    }
  }
};

const getStatValue = (statsArr, name, fallbackIndex) => {
  if (!Array.isArray(statsArr)) return '';
  // Try by name first (more robust if API provides names)
  const found = statsArr.find(
    (s) => s?.stat?.name?.toLowerCase?.() === name.toLowerCase()
  );
  if (found && typeof found.base_stat !== 'undefined') return found.base_stat;
  // Fallback to positional index if structure differs
  if (
    typeof fallbackIndex === 'number' &&
    statsArr[fallbackIndex] &&
    typeof statsArr[fallbackIndex].base_stat !== 'undefined'
  )
    return statsArr[fallbackIndex].base_stat;
  return '';
};

const renderTypes = (typesArr) => {
  types.innerHTML = '';
  if (!Array.isArray(typesArr)) return;
  typesArr.forEach((t) => {
    const typeName = (t?.name || t?.type?.name || '').toString().toLowerCase();
    if (!typeName) return;
    const span = document.createElement('span');
    span.className = `type ${typeName}`;
    span.textContent = typeName;
    types.appendChild(span);
  });
};

const renderCreature = (data) => {
  // Basic info
  creatureName.textContent = `${(data?.name || '').toString().toUpperCase()}`;
  creatureID.textContent = data?.id ? `#${data.id}` : '';
  weight.textContent = data?.weight ? `Weight: ${data.weight}` : '';
  height.textContent = data?.height ? `Height: ${data.height}` : '';
  specialName.textContent = data?.special?.name || '';
  specialDescription.textContent = data?.special?.description || '';

  // Stats (try by name first, fallback to index order)
  const stats = Array.isArray(data?.stats) ? data.stats : [];
  hp.textContent = getStatValue(stats, 'hp', 0);
  attack.textContent = getStatValue(stats, 'attack', 1);
  defense.textContent = getStatValue(stats, 'defense', 2);
  specialAttack.textContent = getStatValue(stats, 'special-attack', 3);
  specialDefense.textContent = getStatValue(stats, 'special-defense', 4);
  speed.textContent = getStatValue(stats, 'speed', 5);

  // Types
  renderTypes(data?.types);
};

const getCreature = async () => {
  try {
    const creatureNameOrId = (searchInput.value || '').trim().toLowerCase();
    if (!creatureNameOrId) {
      resetDisplay();
      return;
    }
    setLoading(true);
    const response = await fetch(
      `https://rpg-creature-api.freecodecamp.rocks/api/creature/${encodeURIComponent(
        creatureNameOrId
      )}`
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();

    renderCreature(data);
  } catch (err) {
    resetDisplay();
    alert('Creature not found');
    console.error('Creature not found:', err);
  } finally {
    setLoading(false);
  }
};

const resetDisplay = () => {
  // reset stats
  creatureName.textContent = '';
  creatureID.textContent = '';
  height.textContent = '';
  weight.textContent = '';
  types.innerHTML = '';
  specialName.innerHTML = '';
  specialDescription.innerHTML = '';
  hp.textContent = '';
  attack.textContent = '';
  defense.textContent = '';
  specialAttack.textContent = '';
  specialDefense.textContent = '';
  speed.textContent = '';
};

searchForm.addEventListener('submit', e => {
  e.preventDefault();
  getCreature();
});